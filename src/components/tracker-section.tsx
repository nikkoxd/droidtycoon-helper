import { Calculator, ChevronsUp, ClipboardList, Layers3 } from "lucide-react";
import { TrackerCard, type TrackerCardProps } from "./tracker-card";

export const modules: TrackerCardProps[] = [
  {
    icon: ClipboardList,
    title: "Rebirth planner",
    description: "Find the droids required for every rebirth level.",
    color: "mint",
    status: "Available",
    slug: "rebirth-planner",
  },
  {
    icon: Calculator,
    title: "Crit calculator",
    description: "Get upgrade recommendations to save crafting time.",
    color: "violet",
    status: "Available",
    slug: "crit-calculator",
  },
  {
    icon: ChevronsUp,
    title: "Upgrade costs",
    description: "Compare Upgrade Chip costs by droid rarity.",
    color: "peach",
    status: "Available",
    slug: "upgrade-costs",
  },
];

export function TrackerSection() {
  return (
    <section id="trackers" className="mt-9 mb-10.5 mobile:mt-5 mobile:mb-6.25">
      <div className="flex items-center gap-2.5">
        <Layers3 className="w-5.25 text-[#bcafff]" />
        <h2 className="text-[26px] font-[730] tracking-[-1px]">
          Tracker modules
        </h2>
      </div>
      <div className="mt-5 mb-12 grid grid-cols-3 gap-4.25 mobile:grid-cols-1">
        {modules.map((module) => (
          <TrackerCard key={module.title} {...module} />
        ))}
      </div>
    </section>
  );
}
