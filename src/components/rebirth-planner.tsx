import { Check, ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import { getDroidPrice } from "../droid-prices";
import { getUpgradeChipCost } from "../upgrade-costs";
import {
  droidVariants,
  kyberRequirementsSource,
  ownedDroidVariants,
  rebirthPaths,
  rebirthRequirementsSource,
  type DroidVariant,
} from "../rebirth-requirements";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Checkbox } from "./ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";

const legacyStorageKey = "droidtycoon-helper:rebirth-planner";
const ownedDroidsStorageKey = "droidtycoon-helper:rebirth-planner:owned-droids";
const pathStorageKey = "droidtycoon-helper:rebirth-planner:path";
const currentRebirthStorageKey = "droidtycoon-helper:rebirth-planner:current-rebirth";
const progressStorageKey = "droidtycoon-helper:rebirth-planner:progress";
const defaultPlannedRebirth = 50;
const numberFormat = new Intl.NumberFormat("en-US");
const notOwnedValue = "not-owned";
const requiredDroidNames = [...new Set(rebirthPaths.flat(2).map(([name]) => name))]
  .sort((first, second) => first.localeCompare(second));
const selectClassName =
  "max-w-full rounded-md border border-input bg-card px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-ring";
type OwnedDroids = Map<string, DroidVariant>;
type PlannerProgress = {
  pathIndex: number;
  currentRebirth: number;
  plannedRebirth: number;
  ownedDroids: OwnedDroids;
};

function variantRank(variant: DroidVariant | undefined) {
  return variant === undefined ? -1 : ownedDroidVariants.indexOf(variant);
}

function isDroidVariant(value: unknown): value is DroidVariant {
  return ownedDroidVariants.some((variant) => variant === value);
}

function parseOwnedVariant(value: unknown): DroidVariant | undefined {
  if (value === "kyber") return "kyber-inactive";
  if (isDroidVariant(value)) return value;
}

function baseVariant(variant: DroidVariant) {
  return droidVariants.find((base) => base === variant) ?? "kyber";
}

function variantLabel(variant: DroidVariant) {
  if (variant === "droid-default") return "Default";
  const [tier, color] = variant.split("-");
  return color
    ? color[0].toUpperCase() + color.slice(1) + " Kyber"
    : tier[0].toUpperCase() + tier.slice(1);
}

function requiredVariantLabel(variant: DroidVariant) {
  return variant === "kyber-inactive" ? "Kyber" : variantLabel(variant);
}

function parseOwnedDroids(saved: unknown): OwnedDroids {
  const droids: OwnedDroids = new Map();

  if (Array.isArray(saved)) {
    for (const key of saved) {
      if (typeof key !== "string") continue;
      const [savedVariant, name] = key.split(":");
      const variant = parseOwnedVariant(savedVariant);
      if (
        name &&
        variant &&
        variantRank(variant) > variantRank(droids.get(name))
      ) {
        droids.set(name, variant);
      }
    }
  } else if (saved && typeof saved === "object") {
    for (const [name, savedVariant] of Object.entries(saved)) {
      const variant = parseOwnedVariant(savedVariant);
      if (variant) droids.set(name, variant);
    }
  }

  return droids;
}

function loadPreviousOwnedDroids(storage: Storage) {
  try {
    return parseOwnedDroids(
      JSON.parse(storage.getItem(ownedDroidsStorageKey) ?? storage.getItem(legacyStorageKey) ?? "{}"),
    );
  } catch {
    return new Map<string, DroidVariant>();
  }
}

function loadProgress(
  fallback: PlannerProgress = {
    pathIndex: 0,
    currentRebirth: 0,
    plannedRebirth: defaultPlannedRebirth,
    ownedDroids: new Map(),
  },
): PlannerProgress {
  try {
    const storage = window.localStorage;
    const saved = JSON.parse(storage.getItem(progressStorageKey) ?? "null");
    const savedPath = saved?.pathIndex ?? storage.getItem(pathStorageKey);
    const pathIndex = Math.max(0, rebirthPaths.findIndex((_, index) => String(index) === String(savedPath)));
    const level = Number(saved?.currentRebirth ?? storage.getItem(currentRebirthStorageKey));
    const plannedLevel = saved?.plannedRebirth;
    return {
      pathIndex,
      currentRebirth:
        Number.isInteger(level) && level >= 0 && level <= rebirthPaths[pathIndex].length ? level : 0,
      plannedRebirth:
        Number.isSafeInteger(plannedLevel) && plannedLevel >= 1 ? plannedLevel : defaultPlannedRebirth,
      ownedDroids: saved ? parseOwnedDroids(saved.ownedDroids) : loadPreviousOwnedDroids(storage),
    };
  } catch {
    return fallback;
  }
}

function saveProgress(progress: PlannerProgress) {
  window.localStorage.setItem(progressStorageKey, JSON.stringify({
    ...progress,
    ownedDroids: Object.fromEntries(progress.ownedDroids),
  }));
}

function RequiredDroidCard({
  name,
  requiredVariant,
  ownedVariant,
  onVariantChange,
}: {
  name: string;
  requiredVariant: DroidVariant;
  ownedVariant: DroidVariant | undefined;
  onVariantChange: (name: string, variant: string) => void;
}) {
  const needsUpgrade = ownedVariant !== undefined && variantRank(ownedVariant) < variantRank(requiredVariant);
  const status = ownedVariant === undefined ? "Unobtained" : needsUpgrade ? "Needs upgrade" : "Obtained";
  const requiredBase = baseVariant(requiredVariant);
  const ownedBase = ownedVariant && baseVariant(ownedVariant);
  const price = getDroidPrice(name, requiredBase);
  const priceLabel = price?.acquisition === "fusion" ? "Listed value" : "Price";
  const upgradeCost = needsUpgrade && price && ownedBase && ownedBase !== requiredBase
    ? getUpgradeChipCost(price.rarity, ownedBase, requiredBase)
    : undefined;

  return (
    <Card className={`h-full gap-3 border-border p-4 ${status === "Obtained" ? "opacity-65" : ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="min-w-0 wrap-break-word font-semibold">{name}</h3>
        <Badge
          variant={ownedVariant === undefined ? "outline" : needsUpgrade ? "gold" : "common"}
          aria-live="polite"
        >
          {status}
        </Badge>
      </div>
      <dl className="space-y-1.5 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <dt className="text-muted-foreground">Required variant</dt>
          <dd><Badge variant={requiredVariant}>{requiredVariantLabel(requiredVariant)}</Badge></dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-2 gap-y-1">
          <dt className="text-muted-foreground">
            {requiredBase === "kyber" ? `Base Kyber ${priceLabel.toLowerCase()}` : priceLabel}
          </dt>
          <dd className="tabular-nums">{price ? `${price.credits} credits` : "Unavailable"}</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-2 gap-y-1">
          <dt className="text-muted-foreground">Upgrade cost</dt>
          <dd className="tabular-nums">
            {upgradeCost === undefined ? "-" : `${numberFormat.format(upgradeCost)} Upgrade Chips`}
          </dd>
        </div>
      </dl>
      <fieldset className="mt-auto min-w-0">
        <legend className="mb-1.5 text-xs font-medium text-muted-foreground">Owned variant</legend>
        <ul aria-label={`${name} variants`} className="flex flex-wrap gap-1">
          {([notOwnedValue, ...ownedDroidVariants] as const).map((variant) => {
            const isOwned = variant === (ownedVariant ?? notOwnedValue);
            const isRequired = variant === requiredVariant;

            return (
              <li key={variant}>
                <Badge
                  asChild
                  variant={isOwned && variant !== notOwnedValue ? variant : "outline"}
                  className={`h-8 cursor-pointer rounded-md px-3 text-sm hover:brightness-125 ${isRequired ? "outline-2 -outline-offset-2 outline-current" : ""}`}
                >
                  <button
                    type="button"
                    aria-pressed={isOwned}
                    aria-description={isRequired ? "Required for this rebirth" : undefined}
                    onClick={() => onVariantChange(name, variant)}
                  >
                    {isOwned && <Check aria-hidden="true" />}
                    {variant === notOwnedValue ? "None" : variantLabel(variant)}
                  </button>
                </Badge>
              </li>
            );
          })}
        </ul>
      </fieldset>
    </Card>
  );
}

function DroidVariantMenu({
  label,
  variant,
  onValueChange,
  allowRemoval = false,
}: {
  label: string;
  variant: DroidVariant;
  onValueChange: (value: string) => void;
  allowRemoval?: boolean;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        type="button"
        className="flex min-h-10 w-full min-w-0 cursor-pointer items-center gap-2 rounded-md px-2 text-left text-sm hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-[state=open]:bg-accent"
      >
        <span className="mr-auto min-w-0 wrap-break-word font-medium">{label}</span>
        <Badge variant={variant}>{variantLabel(variant)}</Badge>
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup value={variant} onValueChange={onValueChange}>
          {allowRemoval && (
            <DropdownMenuRadioItem value={notOwnedValue}>
              Not owned
            </DropdownMenuRadioItem>
          )}
          {ownedDroidVariants.map((option) => (
            <DropdownMenuRadioItem key={option} value={option}>
              <Badge variant={option}>{variantLabel(option)}</Badge>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ObtainedDroids({
  droids,
  onVariantChange,
}: {
  droids: OwnedDroids;
  onVariantChange: (name: string, variant: string) => void;
}) {
  const entries = [...droids].sort(([first], [second]) => first.localeCompare(second));

  return (
    <Card
      role="region"
      aria-labelledby="rebirth-obtained-droids"
      className="gap-3 border-border px-4 py-4"
    >
      <h2 id="rebirth-obtained-droids" className="font-semibold">
        Obtained droids
      </h2>
      {entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Add a droid below or check one in the table.
        </p>
      ) : (
        <ul
          role="list"
          className="max-h-72 space-y-1 overflow-y-auto lg:max-h-[min(18rem,calc(100dvh-6rem))]"
        >
          {entries.map(([name, variant]) => (
            <li key={name}>
              <DroidVariantMenu
                label={name}
                variant={variant}
                onValueChange={(value) => onVariantChange(name, value)}
                allowRemoval
              />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function AddDroidCard({
  droids,
  onAddDroid,
}: {
  droids: OwnedDroids;
  onAddDroid: (name: string, variant: DroidVariant) => void;
}) {
  const [newDroidName, setNewDroidName] = useState("");
  const [newDroidVariant, setNewDroidVariant] = useState<DroidVariant>("droid-default");
  const nameToAdd = newDroidName.trim().toUpperCase();
  const alreadyOwned = droids.has(nameToAdd);

  return (
    <Card className="gap-3 border-border px-4 py-4">
      <h2 id="rebirth-add-droid-title" className="font-semibold">
        Add droid
      </h2>
      <form
        aria-labelledby="rebirth-add-droid-title"
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (!nameToAdd || alreadyOwned) return;
          onAddDroid(nameToAdd, newDroidVariant);
          setNewDroidName("");
          setNewDroidVariant("droid-default");
        }}
      >
        <div className="space-y-2">
          <Label htmlFor="rebirth-add-droid">Droid name</Label>
          <Input
            id="rebirth-add-droid"
            list="rebirth-droid-names"
            value={newDroidName}
            onChange={(event) => setNewDroidName(event.target.value)}
          />
          <datalist id="rebirth-droid-names">
            {requiredDroidNames.filter((name) => !droids.has(name)).map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
        </div>
        <div className="flex items-center gap-2">
          <DroidVariantMenu
            label="Variant"
            variant={newDroidVariant}
            onValueChange={(value) => {
              if (isDroidVariant(value)) setNewDroidVariant(value);
            }}
          />
          <Button type="submit" className="cursor-pointer" disabled={!nameToAdd || alreadyOwned}>
            Add
          </Button>
        </div>
        {alreadyOwned && (
          <p role="status" className="text-sm text-muted-foreground">
            This droid is already obtained.
          </p>
        )}
      </form>
    </Card>
  );
}

export function RebirthPlanner() {
  const [progress, setProgress] = useState(() => loadProgress());
  const [saveFailed, setSaveFailed] = useState(false);
  const [droidSearch, setDroidSearch] = useState("");
  const { pathIndex, currentRebirth, plannedRebirth, ownedDroids } = progress;
  const path = rebirthPaths[pathIndex];
  const currentRequirements = path[currentRebirth];
  const lastVisibleLevel = Math.min(plannedRebirth, path.length);
  const query = droidSearch.trim().toLowerCase();
  const visibleRebirths = path
    .slice(currentRebirth, lastVisibleLevel)
    .map((droids, index) => ({ droids, level: currentRebirth + index + 1 }))
    .filter(({ droids }) => !query || droids.some(([name]) => name.toLowerCase().includes(query)));

  useEffect(() => {
    function syncProgress(event: StorageEvent) {
      if (
        event.storageArea === window.localStorage &&
        (event.key === progressStorageKey || event.key === ownedDroidsStorageKey || event.key === null)
      ) {
        setProgress(loadProgress());
        setSaveFailed(false);
      }
    }

    window.addEventListener("storage", syncProgress);
    return () => window.removeEventListener("storage", syncProgress);
  }, []);

  function updateProgress(update: (current: PlannerProgress) => PlannerProgress) {
    const updated = update(saveFailed ? progress : loadProgress(progress));
    setProgress(updated);
    try {
      saveProgress(updated);
      setSaveFailed(false);
    } catch {
      setSaveFailed(true);
    }
  }

  function updateOwnedDroids(update: (droids: OwnedDroids) => void) {
    updateProgress((current) => {
      const droids = new Map(current.ownedDroids);
      update(droids);
      return { ...current, ownedDroids: droids };
    });
  }

  function updateOwnedDroid(name: string, variant: DroidVariant, checked: boolean) {
    updateOwnedDroids((droids) => {
      const savedVariant = droids.get(name);
      if (checked && variantRank(variant) > variantRank(savedVariant)) {
        droids.set(name, variant);
      } else if (!checked && savedVariant === variant) {
        droids.delete(name);
      }
    });
  }

  function changeVariant(name: string, variant: string) {
    if (variant !== notOwnedValue && !isDroidVariant(variant)) return;
    updateOwnedDroids((droids) => {
      if (variant === notOwnedValue) {
        droids.delete(name);
      } else {
        droids.set(name, variant);
      }
    });
  }

  function changePath(index: number) {
    updateProgress((current) => ({
      ...current,
      pathIndex: index,
      currentRebirth: current.currentRebirth <= rebirthPaths[index].length ? current.currentRebirth : 0,
    }));
  }

  function changeCurrentRebirth(level: number) {
    updateProgress((current) => ({ ...current, currentRebirth: level }));
  }

  function changePlannedRebirth(level: number) {
    updateProgress((current) => ({ ...current, plannedRebirth: level }));
  }

  function advanceRebirth() {
    updateProgress((current) => ({
      ...current,
      currentRebirth: Math.min(current.currentRebirth + 1, rebirthPaths[current.pathIndex].length),
    }));
  }

  function superRebirth() {
    updateProgress((current) => ({
      ...current,
      pathIndex: (current.pathIndex + 1) % rebirthPaths.length,
      currentRebirth: 0,
      ownedDroids: new Map(),
    }));
  }

  return (
    <section className="my-10 mobile:my-6">
      <h1 className="text-3xl font-bold tracking-tight">Rebirth planner</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Choose your in-game Rebirth path and check the highest variant you own
        for each droid. Lower variants are checked automatically.
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
        <div className="flex items-center gap-3">
          <Label htmlFor="rebirth-path">Rebirth path</Label>
          <select
            id="rebirth-path"
            value={pathIndex}
            onChange={(event) => changePath(Number(event.target.value))}
            className={selectClassName}
          >
            {rebirthPaths.map((_, index) => (
              <option key={index} value={index}>
                Path {index + 1}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <div className="flex items-center gap-3">
            <Label htmlFor="current-rebirth">Current rebirth</Label>
            <div className="inline-flex">
              <select
                id="current-rebirth"
                value={currentRebirth}
                onChange={(event) => changeCurrentRebirth(Number(event.target.value))}
                className={`${selectClassName} relative h-9 rounded-e-none focus-visible:z-10`}
              >
                <option value={0}>0</option>
                {path.map((_, index) => (
                  <option key={index + 1} value={index + 1}>
                    {index + 1}
                  </option>
                ))}
              </select>
              <Button
                type="button"
                className="cursor-pointer rounded-s-none"
                variant="outline"
                onClick={advanceRebirth}
                disabled={currentRebirth === path.length}
              >
                +
              </Button>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Label htmlFor="planned-rebirth">Planned rebirth</Label>
            <select
              id="planned-rebirth"
              value={lastVisibleLevel}
              onChange={(event) => changePlannedRebirth(Number(event.target.value))}
              className={`${selectClassName} h-9`}
            >
              {path.map((_, index) => (
                <option key={index + 1} value={index + 1}>
                  {index + 1}
                </option>
              ))}
            </select>
          </div>
        </div>
        <Button
          type="button"
          className="ms-auto cursor-pointer"
          onClick={superRebirth}
          title="Reset rebirth level and obtained droids, then move to the next path"
        >
          Super rebirth
        </Button>
      </div>
      {saveFailed && (
        <p role="status" className="mt-3 text-sm text-muted-foreground">
          Changes couldn’t be saved in this browser.
        </p>
      )}

      {currentRequirements && (
        <section className="mt-5" aria-labelledby="current-rebirth-droids">
          <h2 id="current-rebirth-droids" className="mb-3 text-lg font-semibold">
            Droids for Rebirth {currentRebirth + 1}
          </h2>
          <ul className="grid gap-3 min-[721px]:grid-cols-3">
            {currentRequirements.map(([name, variant]) => (
              <li key={name}>
                <RequiredDroidCard
                  name={name}
                  requiredVariant={variant}
                  ownedVariant={ownedDroids.get(name)}
                  onVariantChange={changeVariant}
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <aside className="grid gap-3 lg:sticky lg:top-4 lg:order-last">
          <ObtainedDroids droids={ownedDroids} onVariantChange={changeVariant} />
          <AddDroidCard
            droids={ownedDroids}
            onAddDroid={(name, variant) => updateOwnedDroid(name, variant, true)}
          />
        </aside>
        <Card className="min-w-0 overflow-hidden border-border py-0">
          <Table className="[&_tr]:border-border">
            <TableCaption className="sr-only">
              Upcoming droid requirements for Path {pathIndex + 1}
            </TableCaption>
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead scope="col" className="w-1 pl-4">
                  Rebirth level
                </TableHead>
                <TableHead scope="col" aria-labelledby="rebirth-required-droids" className="px-4 max-[420px]:py-2">
                  <div className="flex items-center justify-between gap-2 max-[420px]:flex-col max-[420px]:items-stretch">
                    <span id="rebirth-required-droids" className="whitespace-normal">
                      Required droids
                    </span>
                    <Input
                      type="search"
                      aria-label="Search by droid"
                      placeholder="Search droids"
                      className="h-7 w-36 max-w-full px-2 max-[420px]:w-32 max-[420px]:self-end"
                      value={droidSearch}
                      onChange={(event) => setDroidSearch(event.target.value)}
                    />
                  </div>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleRebirths.length === 0 && (
                <TableRow>
                  <TableCell colSpan={2} className="px-4 py-3 text-muted-foreground">
                    <span role="status">
                      {currentRebirth === path.length
                        ? "No upcoming rebirths on this path."
                        : currentRebirth >= lastVisibleLevel
                          ? "No upcoming rebirths through the planned level."
                          : "No upcoming rebirths match your droid search."}
                    </span>
                  </TableCell>
                </TableRow>
              )}
              {visibleRebirths.map(({ droids, level }) => {
                const requirements = droids.map(([name, variant]) => {
                  const ownedRank = variantRank(ownedDroids.get(name));
                  const requiredRank = variantRank(variant);
                  return {
                    name,
                    variant,
                    checked: ownedRank >= requiredRank,
                    covered: ownedRank > requiredRank,
                  };
                });
                const missing = requirements.filter(({ checked }) => !checked).length;

                return (
                  <TableRow key={level}>
                    <TableHead scope="row" className="py-3 pl-4 tabular-nums">
                      {level}
                      <span className="mt-1 block text-xs font-normal text-muted-foreground">
                        {missing === 0 ? "Droids ready" : `${missing} missing`}
                      </span>
                    </TableHead>
                    <TableCell className="px-4 py-3 whitespace-normal">
                      <ul className="grid grid-cols-3 gap-x-4 gap-y-2 mobile:grid-cols-1">
                        {requirements.map(({ name, variant, checked, covered }, droidIndex) => {
                          const id = `rebirth-droid-${level}-${droidIndex + 1}`;

                          return (
                            <li key={name} className="flex items-start gap-2">
                              <Checkbox
                                id={id}
                                className="mt-1 cursor-pointer disabled:opacity-100"
                                checked={checked}
                                disabled={covered}
                                onCheckedChange={(value) => updateOwnedDroid(name, variant, value === true)}
                              />
                              <Label
                                htmlFor={id}
                                className="min-h-6 cursor-pointer flex-wrap gap-x-2 gap-y-1 leading-5"
                              >
                                {name}
                                <Badge variant={variant}>
                                  {requiredVariantLabel(variant)}
                                </Badge>
                                {covered && (
                                  <span className="text-xs text-muted-foreground">
                                    Covered by higher variant
                                  </span>
                                )}
                              </Label>
                            </li>
                          );
                        })}
                      </ul>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      </div>

      <p className="mt-4 text-sm text-muted-foreground">
        Requirements for v1.42.0 from the{" "}
        <a
          className="underline underline-offset-4 hover:text-foreground"
          href={rebirthRequirementsSource}
        >
          Droidex Rebirth Cycles guide
        </a>
        . Minimum Kyber colors from the{" "}
        <a
          className="underline underline-offset-4 hover:text-foreground"
          href={kyberRequirementsSource}
        >
          Next Rebirth requirements
        </a>
        .
      </p>
    </section>
  );
}
