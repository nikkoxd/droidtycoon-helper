import { useEffect, useId, useState } from "react";
import {
  calculateCrits,
  MAX_MULTI_CRIT_LEVEL,
  rankCritUpgrades,
} from "../crit-calculations";
import { Card, CardHeader } from "./ui/card";
import { Checkbox } from "./ui/checkbox";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";

const fields = [
  { name: "chance", label: "Crit Chance level" },
  { name: "amount", label: "Crit Amount level" },
  { name: "multiCrit", label: "Multi Crit level", max: MAX_MULTI_CRIT_LEVEL },
  { name: "swing", label: "Normal swing time (seconds)", decimal: true },
] as const;

const storageKey = "droidtycoon-helper:crit-calculator";
const defaultInputs = {
  chance: "0",
  amount: "0",
  multiCrit: "0",
  swing: "10",
  chopper: false,
  critExpert: false,
};

function loadInputs(): typeof defaultInputs {
  try {
    const saved: unknown = JSON.parse(
      window.localStorage.getItem(storageKey) ?? "null",
    );
    if (!saved || typeof saved !== "object") return defaultInputs;

    const values = saved as Partial<
      Record<keyof typeof defaultInputs, unknown>
    >;
    const inputs = { ...defaultInputs };
    for (const { name } of fields) {
      const value = values[name];
      if (typeof value === "string") inputs[name] = value;
    }
    if (typeof values.chopper === "boolean") inputs.chopper = values.chopper;
    if (typeof values.critExpert === "boolean")
      inputs.critExpert = values.critExpert;
    return inputs;
  } catch {
    return defaultInputs;
  }
}

const numberFormat = new Intl.NumberFormat(undefined, {
  maximumFractionDigits: 3,
});
const efficiencyFormat = new Intl.NumberFormat(undefined, {
  maximumSignificantDigits: 4,
});
const percentFormat = new Intl.NumberFormat(undefined, {
  style: "percent",
  maximumFractionDigits: 4,
});
const panelClass = "min-w-0 gap-4 border-border p-6 mobile:p-4";
const mutedClass = "text-sm text-muted-foreground";

export function CritCalculator() {
  const id = useId();
  const chopperId = `${id}-chopper`;
  const critExpertId = `${id}-crit-expert`;
  const critExpertDescriptionId = `${critExpertId}-description`;
  const [inputs, setInputs] = useState(loadInputs);
  const { chopper, critExpert } = inputs;

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(inputs));
    } catch {
      // The calculator still works when browser storage is unavailable.
    }
  }, [inputs]);

  function updateInput<K extends keyof typeof defaultInputs>(
    name: K,
    value: (typeof defaultInputs)[K],
  ) {
    setInputs((current) => ({ ...current, [name]: value }));
  }

  const values = {
    chance: Number(inputs.chance),
    amount: Number(inputs.amount),
    multiCrit: Number(inputs.multiCrit),
    swing: Number(inputs.swing),
  };
  const invalid = {
    chance:
      !inputs.chance ||
      !Number.isSafeInteger(values.chance) ||
      values.chance < 0,
    amount:
      !inputs.amount ||
      !Number.isSafeInteger(values.amount) ||
      values.amount < 0,
    multiCrit:
      !inputs.multiCrit ||
      !Number.isInteger(values.multiCrit) ||
      values.multiCrit < 0 ||
      values.multiCrit > MAX_MULTI_CRIT_LEVEL,
    swing: !Number.isFinite(values.swing) || values.swing <= 0,
  };
  const build = {
    chanceLevel: values.chance,
    amountLevel: values.amount,
    multiCritLevel: values.multiCrit,
    normalSwing: values.swing,
    chopper,
    critExpert,
  };
  const result = Object.values(invalid).some(Boolean)
    ? null
    : calculateCrits(build);
  const upgrades =
    result && Number.isFinite(result.average) ? rankCritUpgrades(build) : [];
  const bestUpgrade = upgrades[0];

  return (
    <section className="my-10 mobile:my-6">
      <h1 className="text-3xl font-bold tracking-tight">Crit calculator</h1>
      <p className={`mt-2 ${mutedClass}`}>
        See how your Nova Shop upgrades affect pickaxe swings during crafting.
      </p>

      <div className="mt-5 grid items-start gap-4 min-[721px]:grid-cols-2">
        <Card className={panelClass}>
          <CardHeader className="block px-0">
            <h2 className="text-lg font-bold">Your build</h2>
          </CardHeader>
          <div className="grid grid-cols-2 gap-4 max-[420px]:grid-cols-1">
            {fields.map(({ name, label, ...limits }) => (
              <div key={name} className="grid content-start gap-1.5">
                <Label htmlFor={`${id}-${name}`} className="leading-5">
                  {label}
                </Label>
                <Input
                  id={`${id}-${name}`}
                  aria-invalid={invalid[name]}
                  className="h-auto bg-background py-2 text-sm tabular-nums dark:bg-background"
                  type="number"
                  min={0}
                  max={"max" in limits ? limits.max : undefined}
                  step={"decimal" in limits ? "any" : 1}
                  value={inputs[name]}
                  onChange={(event) =>
                    updateInput(name, event.currentTarget.value)
                  }
                />
              </div>
            ))}
          </div>
          <div className="flex w-fit items-center gap-2.5">
            <Checkbox
              id={chopperId}
              className="cursor-pointer"
              checked={chopper}
              onCheckedChange={(checked) =>
                updateInput("chopper", checked === true)
              }
            />
            <Label htmlFor={chopperId} className="cursor-pointer leading-5">
              Chopper companion
            </Label>
          </div>
          <p className={mutedClass}>
            Chopper adds 50 percentage points to chance and 0.5× to amount.
          </p>
          <div className="flex w-fit items-center gap-2.5">
            <Checkbox
              id={critExpertId}
              aria-describedby={critExpertDescriptionId}
              className="cursor-pointer"
              checked={chopper && critExpert}
              disabled={!chopper}
              onCheckedChange={(checked) =>
                updateInput("critExpert", checked === true)
              }
            />
            <Label htmlFor={critExpertId} className="cursor-pointer leading-5">
              Crit Expert
            </Label>
          </div>
          <p id={critExpertDescriptionId} className={mutedClass}>
            With Chopper equipped, this trait guarantees a second crit whenever
            the first lands, even at Multi Crit level 0.
          </p>
        </Card>

        <div className="grid min-w-0 gap-4">
          {bestUpgrade && (
            <Card className={`@container ${panelClass}`}>
              <CardHeader className="block px-0">
                <h2 className="text-lg font-bold">What to upgrade</h2>
              </CardHeader>
              <div className="block rounded-lg bg-accent px-4 py-3">
                <h2 className={mutedClass}>Next upgrade</h2>
                {bestUpgrade.improvesSwing ? (
                  <p className="text-3xl font-bold wrap-break-word text-accent-foreground tabular-nums">
                    {bestUpgrade.name} {numberFormat.format(bestUpgrade.level)}
                  </p>
                ) : (
                  <p className="font-semibold text-accent-foreground">
                    The available upgrades save no extra time per swing.
                  </p>
                )}
              </div>
              <ul
                aria-label="Available upgrades ranked by time saved per Nova Crystal"
                className="divide-y divide-border"
              >
                {upgrades.map(
                  ({ name, level, price, extraTime, timePerCrystal }) => (
                    <li
                      key={name}
                      className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 @md:grid-cols-[1fr_auto]"
                    >
                      <div>
                        <p className="text-sm font-medium">
                          {name} {numberFormat.format(level)}
                        </p>
                        <p className={mutedClass}>
                          {numberFormat.format(price)} Nova Crystals · +
                          {efficiencyFormat.format(extraTime)} s per swing
                        </p>
                      </div>
                      <p className="text-sm font-semibold tabular-nums">
                        {efficiencyFormat.format(timePerCrystal)} s per swing
                        per Nova Crystal
                      </p>
                    </li>
                  ),
                )}
              </ul>
            </Card>
          )}

          <Card className={panelClass}>
            <CardHeader className="block px-0">
              <h2 className="text-lg font-bold">Swing results</h2>
            </CardHeader>
            {result && Number.isFinite(result.average) ? (
              <>
                <div className="rounded-lg bg-accent px-4 py-3">
                  <p className={mutedClass}>Average time removed per swing</p>
                  <output className="text-3xl font-bold text-accent-foreground tabular-nums">
                    {numberFormat.format(result.average)} s
                  </output>
                </div>
                <p className={mutedClass}>
                  {percentFormat.format(result.chance)} total Crit Chance ·{" "}
                  {numberFormat.format(result.amount)}× Crit Amount
                </p>
                <Table
                  className="tabular-nums"
                  aria-label="Exact crit outcomes"
                >
                  <TableHeader>
                    <TableRow className="border-border hover:bg-transparent">
                      <TableHead
                        scope="col"
                        className="h-auto px-0 pb-2 text-muted-foreground"
                      >
                        Outcome
                      </TableHead>
                      <TableHead
                        scope="col"
                        className="h-auto px-0 pb-2 text-right text-muted-foreground"
                      >
                        Odds
                      </TableHead>
                      <TableHead
                        scope="col"
                        className="h-auto px-0 pb-2 text-right text-muted-foreground"
                      >
                        Time removed
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {result.outcomes.map(
                      ({ crits, probability, timeRemoved }) => (
                        <TableRow key={crits} className="border-border">
                          <TableHead scope="row" className="h-auto px-0 py-2">
                            {crits === 0 ? "No crit" : `Crit ×${crits}`}
                          </TableHead>
                          <TableCell className="px-0 text-right">
                            {probability > 0 && probability < 0.000001
                              ? `<${percentFormat.format(0.000001)}`
                              : percentFormat.format(probability)}
                          </TableCell>
                          <TableCell className="px-0 text-right">
                            {numberFormat.format(timeRemoved)} s
                          </TableCell>
                        </TableRow>
                      ),
                    )}
                  </TableBody>
                </Table>
              </>
            ) : (
              <p role="status" className={mutedClass}>
                {result
                  ? "Enter a smaller normal swing time."
                  : `Enter whole upgrade levels of 0 or more, Multi Crit from 0 to ${MAX_MULTI_CRIT_LEVEL}, and a positive normal swing time.`}
              </p>
            )}
          </Card>
        </div>
      </div>
    </section>
  );
}
