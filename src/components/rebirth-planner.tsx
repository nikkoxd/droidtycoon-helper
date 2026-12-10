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
type OwnedDroids = Map<string, DroidVariant>;

function variantRank(variant: DroidVariant | undefined) {
  return variant === undefined ? -1 : droidVariants.indexOf(variant);
}

function isDroidVariant(value: unknown): value is DroidVariant {
  return droidVariants.some((variant) => variant === value);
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

export function RebirthPlanner() {
  const [pathIndex, setPathIndex] = useState(0);
  const [ownedDroids, setOwnedDroids] = useState(() => loadOwnedDroids());
  const [saveFailed, setSaveFailed] = useState(false);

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

  function updateOwnedDroid(name: string, variant: DroidVariant, checked: boolean) {
    const current = new Map(ownedDroids);
    const updated = saveFailed ? current : loadOwnedDroids(current);

    if (variantRank(updated.get(name)) > variantRank(variant)) {
      setOwnedDroids(updated);
      return;
    }

    if (checked) {
      updated.set(name, variant);
    } else if (updated.get(name) === variant) {
      updated.delete(name);
    }

    setOwnedDroids(updated);
    try {
      saveOwnedDroids(updated);
      setSaveFailed(false);
    } catch {
      setSaveFailed(true);
    }
  }

  return (
    <section className="my-10 mobile:my-6">
      <h1 className="text-3xl font-bold tracking-tight">Rebirth planner</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Choose your in-game Rebirth path and check the highest variant you own
        for each droid. Lower variants are checked automatically.
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Label htmlFor="rebirth-path">Rebirth path</Label>
        <select
          id="rebirth-path"
          value={pathIndex}
          onChange={(event) => setPathIndex(Number(event.target.value))}
          className="rounded-md border border-input bg-card px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-ring"
        >
          {rebirthPaths.map((_, index) => (
            <option key={index} value={index}>
              Path {index + 1}
            </option>
          ))}
        </select>
      </div>
      {saveFailed && (
        <p role="status" className="mt-3 text-sm text-muted-foreground">
          Changes couldn’t be saved in this browser.
        </p>
      )}

      <Card className="mt-5 overflow-hidden border-border py-0">
        <Table className="[&_tr]:border-border">
          <TableCaption className="sr-only">
            Droid requirements for Path {pathIndex + 1}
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
            {rebirthPaths[pathIndex].map((droids, index) => {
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
                <TableRow key={index}>
                  <TableHead scope="row" className="py-3 pl-4 tabular-nums">
                    {index + 1}
                    <span className="mt-1 block text-xs font-normal text-muted-foreground">
                      {missing === 0 ? "Droids ready" : `${missing} missing`}
                    </span>
                  </TableHead>
                  <TableCell className="px-4 py-3 whitespace-normal">
                    <ul className="grid grid-cols-3 gap-x-4 gap-y-2 mobile:grid-cols-1">
                      {requirements.map(({ name, variant, checked, covered }, droidIndex) => {
                        const id = `rebirth-droid-${index + 1}-${droidIndex + 1}`;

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
                              <Badge variant={variant} className="capitalize">
                                {variant === "droid-default" ? "Default" : variant}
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
