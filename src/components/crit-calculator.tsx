import { useEffect, useId, useState } from "react";
import {
  calculateCrits,
  MAX_ECHO_CAP_LEVEL,
  MAX_ECHO_CHANCE_LEVEL,
  MAX_MULTI_CRIT_LEVEL,
  rankCritUpgrades,
} from "../crit-calculations";
import { Card, CardHeader } from "./ui/card";
import { Checkbox } from "./ui/checkbox";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

const fields = [
  { name: "chance", label: "Crit Chance level" },
  { name: "amount", label: "Crit Amount level" },
  { name: "multiCrit", label: "Multi Crit level", max: MAX_MULTI_CRIT_LEVEL },
  { name: "swing", label: "Normal swing time (seconds)", decimal: true },
  {
    name: "echoChance",
    label: "Echo Strike Chance level",
    max: MAX_ECHO_CHANCE_LEVEL,
  },
  { name: "echoAmount", label: "Echo Strike Amount level" },
  { name: "echoCap", label: "Echo Strike Cap level", max: MAX_ECHO_CAP_LEVEL },
] as const;

const storageKey = "droidtycoon-helper:crit-calculator";
const defaultInputs = {
  chance: "0",
  amount: "0",
  multiCrit: "0",
  swing: "10",
  echoChance: "0",
  echoAmount: "0",
  echoCap: "0",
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
const panelClass = "min-w-0 gap-4 border-border p-6 mobile:p-4";
const mutedClass = "text-sm text-muted-foreground";

function invalidLevel(input: string, max = Number.MAX_SAFE_INTEGER) {
  const level = Number(input);
  return !input || !Number.isSafeInteger(level) || level < 0 || level > max;
}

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
    echoChance: Number(inputs.echoChance),
    echoAmount: Number(inputs.echoAmount),
    echoCap: Number(inputs.echoCap),
  };
  const invalid = {
    chance: invalidLevel(inputs.chance),
    amount: invalidLevel(inputs.amount),
    multiCrit: invalidLevel(inputs.multiCrit, MAX_MULTI_CRIT_LEVEL),
    swing: !Number.isFinite(values.swing) || values.swing <= 0,
    echoChance: invalidLevel(inputs.echoChance, MAX_ECHO_CHANCE_LEVEL),
    echoAmount: invalidLevel(inputs.echoAmount),
    echoCap: invalidLevel(inputs.echoCap, MAX_ECHO_CAP_LEVEL),
  };
  const build = {
    chanceLevel: values.chance,
    amountLevel: values.amount,
    multiCritLevel: values.multiCrit,
    echoChanceLevel: values.echoChance,
    echoAmountLevel: values.echoAmount,
    echoCapLevel: values.echoCap,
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
        Get a recommendation for which Nova Shop upgrade to buy next.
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
        {(!result || !Number.isFinite(result.average)) && (
          <p role="status" className={mutedClass}>
            {result
              ? "Enter a smaller normal swing time."
              : `Enter whole upgrade levels of 0 or more and a positive normal swing time. Maximum levels are ${MAX_MULTI_CRIT_LEVEL} for Multi Crit, ${MAX_ECHO_CHANCE_LEVEL} for Echo Strike Chance, and ${MAX_ECHO_CAP_LEVEL} for Echo Strike Cap.`}
          </p>
        )}
      </div>
    </section>
  );
}
