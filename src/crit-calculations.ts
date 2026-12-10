export const MAX_MULTI_CRIT_LEVEL = 4;
const echoChancePrices = [250, 500, 900, 1450, 2200];
export const MAX_ECHO_CHANCE_LEVEL = echoChancePrices.length;
export const MAX_ECHO_CAP_LEVEL = 4;

type UpgradeLevels = {
  chanceLevel: number;
  amountLevel: number;
  multiCritLevel: number;
  echoChanceLevel?: number;
  echoAmountLevel?: number;
  echoCapLevel?: number;
};

type CritBuild = UpgradeLevels & {
  chopper: boolean;
  critExpert: boolean;
  normalSwing: number;
};

export function calculateCrits({
  chanceLevel,
  amountLevel,
  multiCritLevel,
  echoChanceLevel = 0,
  echoAmountLevel = 0,
  echoCapLevel = 0,
  chopper,
  critExpert,
  normalSwing,
}: CritBuild) {
  const chance = (1 + 5 * chanceLevel + (chopper ? 50 : 0)) / 100;
  const bonusAmount = (50 + 10 * amountLevel + (chopper ? 50 : 0)) / 100;
  const guaranteeSecondCrit = chopper && critExpert;
  const maxCrits = Math.max(1 + multiCritLevel, guaranteeSecondCrit ? 2 : 1);
  let reachChance = 1;

  const outcomes = Array.from({ length: maxCrits + 1 }, (_, crits) => {
    const rollChance =
      crits === 1 && guaranteeSecondCrit ? 1 : chance / 2 ** crits;
    const nextRoll = crits < maxCrits ? Math.min(1, rollChance) : 0;
    const probability = reachChance * (1 - nextRoll);
    reachChance *= nextRoll;

    return {
      crits,
      probability,
      timeRemoved: normalSwing * (1 + crits * bonusAmount),
    };
  });

  const average = outcomes.reduce(
    (sum, { probability, timeRemoved }) => sum + probability * timeRemoved,
    0,
  );

  const echoChance = echoChanceLevel / 10;
  const echoAmount = (1 + echoAmountLevel) / 10;
  const maxEchoes = 1 + echoCapLevel;
  let expectedEchoes = 0;
  let echoReachChance = 1;
  for (let index = 0; index < maxEchoes; index++) {
    echoReachChance *= echoChance / 2 ** index;
    expectedEchoes += echoReachChance;
  }

  // Each echo bases its damage on the normal swing and rolls at most one crit.
  const echoAverage =
    expectedEchoes *
    echoAmount *
    (1 + Math.min(1, chance) * bonusAmount) *
    normalSwing;

  return {
    chance,
    amount: 1 + bonusAmount,
    outcomes,
    average: average + echoAverage,
    echoChance,
    echoAmount,
    maxEchoes,
    echoAverage,
  };
}

const upgrades: {
  field: keyof UpgradeLevels;
  name: string;
  max?: number;
  requires?: { field: keyof UpgradeLevels; level: number };
  cost: (level: number) => number;
}[] = [
  {
    field: "chanceLevel",
    name: "Crit Chance",
    cost: (level: number) => 60 + 30 * (level - 1),
  },
  {
    field: "amountLevel",
    name: "Crit Amount",
    requires: { field: "chanceLevel", level: 1 },
    cost: (level: number) => 30 + 60 * (level - 1),
  },
  {
    field: "multiCritLevel",
    name: "Multi Crit",
    requires: { field: "chanceLevel", level: 4 },
    max: MAX_MULTI_CRIT_LEVEL,
    cost: (level: number) => 400 * level,
  },
  {
    field: "echoChanceLevel",
    name: "Echo Strike Chance",
    max: MAX_ECHO_CHANCE_LEVEL,
    cost: (level: number) => echoChancePrices[level - 1],
  },
  {
    field: "echoAmountLevel",
    name: "Echo Strike Amount",
    requires: { field: "echoChanceLevel", level: 1 },
    cost: (level: number) => 150 + 200 * (level - 1),
  },
  {
    field: "echoCapLevel",
    name: "Echo Strike Cap",
    requires: { field: "echoChanceLevel", level: 1 },
    max: MAX_ECHO_CAP_LEVEL,
    cost: (level: number) => 500 * level,
  },
];

export function rankCritUpgrades(build: CritBuild) {
  // Score a one-second swing so the ranking is independent of the entered swing time.
  const normalizedBuild = { ...build, normalSwing: 1 };
  const currentAverage = calculateCrits(normalizedBuild).average;

  return upgrades
    .filter(
      ({ field, max, requires }) =>
        (max === undefined || (build[field] ?? 0) < max) &&
        (!requires || (build[requires.field] ?? 0) >= requires.level),
    )
    .map(({ field, name, cost }) => {
      const level = (build[field] ?? 0) + 1;
      const price = cost(level);
      const nextAverage = calculateCrits({
        ...normalizedBuild,
        [field]: level,
      }).average;
      const gain = Math.max(0, nextAverage - currentAverage);
      return { name, level, price, gain, efficiency: gain / price };
    })
    .sort(
      (first, second) =>
        second.efficiency - first.efficiency || first.price - second.price,
    )
    .map(({ gain, efficiency, ...upgrade }) => ({
      ...upgrade,
      extraTime: gain * build.normalSwing,
      timePerCrystal: efficiency * build.normalSwing,
      improvesSwing: gain > 0,
    }));
}
