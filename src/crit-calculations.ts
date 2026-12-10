export const MAX_MULTI_CRIT_LEVEL = 4;

type CritBuild = {
  chanceLevel: number;
  amountLevel: number;
  multiCritLevel: number;
  chopper: boolean;
  critExpert: boolean;
  normalSwing: number;
};

export function calculateCrits({
  chanceLevel,
  amountLevel,
  multiCritLevel,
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

  return { chance, amount: 1 + bonusAmount, outcomes, average };
}

const critUpgrades = [
  {
    field: "chanceLevel",
    name: "Crit Chance",
    requiredChance: 0,
    cost: (level: number) => 60 + 30 * (level - 1),
  },
  {
    field: "amountLevel",
    name: "Crit Amount",
    requiredChance: 1,
    cost: (level: number) => 30 + 60 * (level - 1),
  },
  {
    field: "multiCritLevel",
    name: "Multi Crit",
    requiredChance: 4,
    cost: (level: number) => 400 * level,
  },
] as const;

export function rankCritUpgrades(build: CritBuild) {
  // Score a one-second swing so the ranking is independent of the entered swing time.
  const normalizedBuild = { ...build, normalSwing: 1 };
  const currentAverage = calculateCrits(normalizedBuild).average;

  return critUpgrades
    .filter(
      ({ field, requiredChance }) =>
        build.chanceLevel >= requiredChance &&
        (field !== "multiCritLevel" ||
          build.multiCritLevel < MAX_MULTI_CRIT_LEVEL),
    )
    .map(({ field, name, cost }) => {
      const level = build[field] + 1;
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
