import { droidVariants, type BaseDroidVariant } from "./rebirth-requirements";

export const upgradeCosts = [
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

export type DroidRarity = (typeof upgradeCosts)[number]["rarity"];

export function getUpgradeChipCost(rarity: DroidRarity, from: BaseDroidVariant, to: BaseDroidVariant) {
  const chips = upgradeCosts.find((cost) => cost.rarity === rarity)?.chips;
  return chips
    ?.slice(droidVariants.indexOf(from), droidVariants.indexOf(to))
    .reduce((total, cost) => total + cost, 0);
}
