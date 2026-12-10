import { useState } from "react";
import { rebirthPaths, rebirthRequirementsSource } from "../rebirth-requirements";
import { Badge } from "./ui/badge";
import { Card } from "./ui/card";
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

export function RebirthPlanner() {
  const [pathIndex, setPathIndex] = useState(0);

  return (
    <section className="my-10 mobile:my-6">
      <h1 className="text-3xl font-bold tracking-tight">Rebirth planner</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Choose the path shown on your in-game Rebirth screen. Each variant
        listed is the minimum required.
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
            {rebirthPaths[pathIndex].map((droids, index) => (
              <TableRow key={index}>
                <TableHead scope="row" className="pl-4 tabular-nums">
                  {index + 1}
                </TableHead>
                <TableCell className="px-4 py-3 whitespace-normal">
                  <ul className="grid grid-cols-3 gap-x-4 gap-y-2 mobile:grid-cols-1">
                    {droids.map(([name, variant]) => (
                      <li key={name} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        {name}
                        <Badge variant={variant} className="capitalize">
                          {variant === "droid-default" ? "Default" : variant}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                </TableCell>
              </TableRow>
            ))}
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
