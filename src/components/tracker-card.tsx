import type { LucideIcon } from "lucide-react";
import { cn } from "../utils";
import { Card } from "./ui/card";

const trackerColors = {
  mint: "bg-[#203b38] text-[#98e8cc]",
  violet: "bg-[#35294f] text-[#d4bcff]",
  peach: "bg-[#49332d] text-[#ffc39b]",
};

export type TrackerCardProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  color: keyof typeof trackerColors;
  status: string;
  slug?: string;
};

export function TrackerCard({
  icon: Icon,
  title,
  description,
  color,
  status,
  slug,
}: TrackerCardProps) {
  return (
    <Card className="relative block rounded-[15px] border-[#333550] bg-[#191b32] p-5.75 shadow-[0_3px_8px_#0003]">
      <div className="flex items-center justify-between">
        <span className={cn("grid size-11.75 place-items-center rounded-xl", trackerColors[color])}>
          <Icon size={25} />
        </span>
        <span className="rounded-md bg-[#272941] px-2 py-1 text-[11px] leading-[normal] text-[#b4b5cb] font-[monospace]">
          {status}
        </span>
      </div>
      <h3 className="mt-5.5 mb-1.25 text-[19px] font-bold tracking-[-0.6px]">
        {slug ? (
          <a
            className="after:absolute after:inset-0 after:rounded-[15px] hover:underline focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-violet-400"
            href={`?module=${slug}`}
          >
            {title}
          </a>
        ) : (
          title
        )}
      </h3>
      <p className="text-[14px] text-[#b4b5cb]">{description}</p>
    </Card>
  );
}
