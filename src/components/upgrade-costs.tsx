import { Badge } from "./ui/badge";
import { Card } from "./ui/card";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";

const variants = [
  "gold",
  "diamond",
  "rainbow",
  "beskar",
  "galactic",
  "stellar",
  "kyber",
] as const;

const upgradeCosts = [
  { rarity: "common", chips: [10, 25, 40, 80, 120, 180, 240], rerollCrystals: 1 },
  { rarity: "rare", chips: [30, 60, 100, 250, 400, 750, 1_000], rerollCrystals: 2 },
  {
    rarity: "epic",
    chips: [120, 180, 240, 2_000, 5_000, 8_000, 12_000],
    rerollCrystals: 4,
  },
  {
    rarity: "legendary",
    chips: [400, 1_200, 2_500, 6_000, 16_000, 24_000, 30_000],
    rerollCrystals: 7,
  },
  {
    rarity: "mythic",
    chips: [4_000, 8_000, 14_000, 30_000, 60_000, 90_000, 110_000],
    rerollCrystals: 10,
  },
] as const;

const numberFormat = new Intl.NumberFormat("en-US");

export function UpgradeCosts() {
  return (
    <section className="my-10 mobile:my-6">
      <h1 className="text-3xl font-bold tracking-tight">Upgrade costs</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Each price is in Upgrade Chips and takes you from the previous variant
        to the one shown. The total covers Default through Kyber.
      </p>

      <Card className="mt-5 border-border py-0">
        <div
          role="region"
          aria-label="Upgrade Chip costs by rarity"
          tabIndex={0}
          className="overflow-x-auto rounded-xl focus-visible:outline-2 focus-visible:outline-ring"
        >
          <div className="min-w-[46rem]">
            <Table className="[&_tr]:border-border">
              <TableCaption className="sr-only">
                Upgrade Chips needed for each droid variant
              </TableCaption>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead scope="col" className="pl-4">Rarity</TableHead>
                  {variants.map((variant) => (
                    <TableHead key={variant} scope="col" className="text-right">
                      <Badge variant={variant} className="capitalize">
                        {variant}
                      </Badge>
                    </TableHead>
                  ))}
                  <TableHead scope="col" className="pr-4 text-right font-semibold">
                    Total
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {upgradeCosts.map(({ rarity, chips }) => (
                  <TableRow key={rarity}>
                    <TableHead scope="row" className="pl-4">
                      <Badge variant={rarity} className="capitalize">
                        {rarity}
                      </Badge>
                    </TableHead>
                    {chips.map((cost, index) => (
                      <TableCell key={variants[index]} className="text-right tabular-nums">
                        {numberFormat.format(cost)}
                      </TableCell>
                    ))}
                    <TableCell className="pr-4 text-right font-semibold tabular-nums">
                      {numberFormat.format(chips.reduce((total, cost) => total + cost, 0))}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </Card>

      <p className="mt-4 text-sm text-muted-foreground">
        <Badge variant="iconic">Iconic</Badge> droids do not use Upgrade Chips.
      </p>
      <p className="mt-2 text-sm text-muted-foreground">
        Prices from the{" "}
        <a
          className="underline underline-offset-4 hover:text-foreground"
          href="https://droidindex.com/guides/upgrade-chips#chip-cost-per-upgrade"
        >
          DroidIndex Upgrade Chips guide
        </a>
        .
      </p>

      <section className="mt-8" aria-labelledby="kyber-reroll-costs">
        <h2 id="kyber-reroll-costs" className="text-xl font-bold tracking-tight">
          Kyber reroll costs
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Reroll the color of an activated Kyber droid at Huyang’s workbench.
          Each reroll costs the same as its first activation.
        </p>

        <Card
          role="region"
          aria-labelledby="kyber-reroll-costs"
          tabIndex={0}
          className="mt-4 overflow-x-auto border-border py-0 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <div className="min-w-[35rem]">
            <Table
              aria-labelledby="kyber-reroll-costs"
              className="table-fixed [&_tr]:border-border"
            >
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead scope="col" className="pl-4">Rarity</TableHead>
                  {upgradeCosts.map(({ rarity }) => (
                    <TableHead key={rarity} scope="col" className="w-22 px-1 text-center">
                      <Badge variant={rarity} className="capitalize">
                        {rarity}
                      </Badge>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableHead scope="row" className="pl-4 whitespace-normal">
                    Kyber Crystals per reroll
                  </TableHead>
                  {upgradeCosts.map(({ rarity, rerollCrystals }) => (
                    <TableCell key={rarity} className="text-center tabular-nums">
                      {rerollCrystals}
                    </TableCell>
                  ))}
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </Card>

        <p className="mt-2 text-sm text-muted-foreground">
          Prices from the{" "}
          <a
            className="underline underline-offset-4 hover:text-foreground"
            href="https://droidex.dubtrackr.win/updates/droid-tycoon-v1-41/"
          >
            Droidex v1.41 update guide
          </a>
          .
        </p>
      </section>
    </section>
  );
}
