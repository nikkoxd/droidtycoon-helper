import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import {
  droidVariants,
  rebirthPaths,
  rebirthRequirementsSource,
  type DroidVariant,
} from "../rebirth-requirements";
import { Badge } from "./ui/badge";
import { Card } from "./ui/card";
import { Checkbox } from "./ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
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
const storageKey = "droidtycoon-helper:rebirth-planner:owned-droids";
const pathStorageKey = "droidtycoon-helper:rebirth-planner:path";
const currentRebirthStorageKey = "droidtycoon-helper:rebirth-planner:current-rebirth";
const notOwnedValue = "not-owned";
const selectClassName =
  "max-w-full rounded-md border border-input bg-card px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-ring";
type OwnedDroids = Map<string, DroidVariant>;

function variantRank(variant: DroidVariant | undefined) {
  return variant === undefined ? -1 : droidVariants.indexOf(variant);
}

function isDroidVariant(value: unknown): value is DroidVariant {
  return droidVariants.some((variant) => variant === value);
}

function variantLabel(variant: DroidVariant) {
  return variant === "droid-default"
    ? "Default"
    : variant[0].toUpperCase() + variant.slice(1);
}

function parseOwnedDroids(json: string): OwnedDroids {
  const saved: unknown = JSON.parse(json);
  const droids: OwnedDroids = new Map();

  if (Array.isArray(saved)) {
    for (const key of saved) {
      if (typeof key !== "string") continue;
      const [variant, name] = key.split(":");
      if (
        name &&
        isDroidVariant(variant) &&
        variantRank(variant) > variantRank(droids.get(name))
      ) {
        droids.set(name, variant);
      }
    }
  } else if (saved && typeof saved === "object") {
    for (const [name, variant] of Object.entries(saved)) {
      if (isDroidVariant(variant)) droids.set(name, variant);
    }
  }

  return droids;
}

function loadOwnedDroids(fallback: OwnedDroids = new Map()) {
  try {
    const storage = window.localStorage;
    return parseOwnedDroids(
      storage.getItem(storageKey) ?? storage.getItem(legacyStorageKey) ?? "{}",
    );
  } catch {
    return fallback;
  }
}

function saveOwnedDroids(droids: OwnedDroids) {
  window.localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(droids)));
}

function loadPathIndex() {
  try {
    const savedPath = window.localStorage.getItem(pathStorageKey);
    return Math.max(0, rebirthPaths.findIndex((_, index) => String(index) === savedPath));
  } catch {
    return 0;
  }
}

function loadCurrentRebirth() {
  try {
    const savedLevel = Number(window.localStorage.getItem(currentRebirthStorageKey));
    if (Number.isInteger(savedLevel) && savedLevel >= 0) return savedLevel;
  } catch {
    // Show all requirements when browser storage is unavailable.
  }
  return 0;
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
    <aside aria-labelledby="rebirth-obtained-droids" className="lg:sticky lg:top-4 lg:order-last">
      <Card className="gap-3 border-border px-4 py-4">
        <h2 id="rebirth-obtained-droids" className="font-semibold">
          Obtained droids
        </h2>
        {entries.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Check a droid in the table to add it here.
          </p>
        ) : (
          <ul
            role="list"
            className="max-h-72 space-y-1 overflow-y-auto lg:max-h-[min(18rem,calc(100dvh-6rem))]"
          >
            {entries.map(([name, variant]) => (
              <li key={name}>
                <DropdownMenu>
                  <DropdownMenuTrigger className="flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-left text-sm hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-[state=open]:bg-accent">
                    <span className="mr-auto min-w-0 wrap-break-word font-medium">{name}</span>
                    <Badge variant={variant}>{variantLabel(variant)}</Badge>
                    <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuRadioGroup
                      value={variant}
                      onValueChange={(value) => onVariantChange(name, value)}
                    >
                      {droidVariants.map((option) => (
                        <DropdownMenuRadioItem key={option} value={option}>
                          <Badge variant={option}>{variantLabel(option)}</Badge>
                        </DropdownMenuRadioItem>
                      ))}
                      <DropdownMenuRadioItem value={notOwnedValue}>
                        Not owned
                      </DropdownMenuRadioItem>
                    </DropdownMenuRadioGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </aside>
  );
}

export function RebirthPlanner() {
  const [pathIndex, setPathIndex] = useState(loadPathIndex);
  const [savedCurrentRebirth, setCurrentRebirth] = useState(loadCurrentRebirth);
  const [ownedDroids, setOwnedDroids] = useState(() => loadOwnedDroids());
  const [saveFailed, setSaveFailed] = useState(false);
  const path = rebirthPaths[pathIndex];
  const currentRebirth = savedCurrentRebirth <= path.length ? savedCurrentRebirth : 0;

  useEffect(() => {
    try {
      const storage = window.localStorage;
      const legacy = storage.getItem(legacyStorageKey);
      if (storage.getItem(storageKey) === null && legacy !== null) {
        const migrated = parseOwnedDroids(legacy);
        saveOwnedDroids(migrated);
        setOwnedDroids(migrated);
      }
    } catch {
      // Legacy checks remain readable if the migration cannot save.
    }

    function syncOwnedDroids(event: StorageEvent) {
      if (
        event.storageArea === window.localStorage &&
        (event.key === storageKey || event.key === null)
      ) {
        setOwnedDroids(loadOwnedDroids());
        setSaveFailed(false);
      }
    }

    window.addEventListener("storage", syncOwnedDroids);
    return () => window.removeEventListener("storage", syncOwnedDroids);
  }, []);

  function updateOwnedDroids(update: (droids: OwnedDroids) => void) {
    const current = new Map(ownedDroids);
    const updated = saveFailed ? current : loadOwnedDroids(current);
    update(updated);
    setOwnedDroids(updated);
    try {
      saveOwnedDroids(updated);
      setSaveFailed(false);
    } catch {
      setSaveFailed(true);
    }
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
      } else if (droids.has(name)) {
        droids.set(name, variant);
      }
    });
  }

  function changePath(index: number) {
    setPathIndex(index);
    try {
      window.localStorage.setItem(pathStorageKey, String(index));
    } catch {
      // The selected path stays usable when browser storage is unavailable.
    }
  }

  function changeCurrentRebirth(level: number) {
    setCurrentRebirth(level);
    try {
      window.localStorage.setItem(currentRebirthStorageKey, String(level));
    } catch {
      // The filter stays usable when browser storage is unavailable.
    }
  }

  return (
    <section className="my-10 mobile:my-6">
      <h1 className="text-3xl font-bold tracking-tight">Rebirth planner</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Choose your in-game Rebirth path and check the highest variant you own
        for each droid. Lower variants are checked automatically.
      </p>

      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3">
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
        <div className="flex items-center gap-3">
          <Label htmlFor="current-rebirth">Current rebirth</Label>
          <select
            id="current-rebirth"
            value={currentRebirth}
            onChange={(event) => changeCurrentRebirth(Number(event.target.value))}
            className={selectClassName}
          >
            <option value={0}>0</option>
            {path.map((_, index) => (
              <option key={index + 1} value={index + 1}>
                {index + 1}
              </option>
            ))}
          </select>
        </div>
      </div>
      {saveFailed && (
        <p role="status" className="mt-3 text-sm text-muted-foreground">
          Changes couldn’t be saved in this browser.
        </p>
      )}

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <ObtainedDroids droids={ownedDroids} onVariantChange={changeVariant} />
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
                <TableHead scope="col" className="px-4">
                  Required droids
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentRebirth === path.length && (
                <TableRow>
                  <TableCell colSpan={2} className="px-4 py-3 text-muted-foreground">
                    No upcoming rebirths on this path.
                  </TableCell>
                </TableRow>
              )}
              {path.slice(currentRebirth).map((droids, index) => {
                const level = currentRebirth + index + 1;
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
                                  {variantLabel(variant)}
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
        .
      </p>
    </section>
  );
}
