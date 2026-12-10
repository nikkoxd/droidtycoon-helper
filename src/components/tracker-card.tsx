import type { LucideIcon } from "lucide-react";
import { Link } from "react-router";
import { cn } from "../utils";
import { Badge } from "./ui/badge";
import { Card, CardContent, CardDescription, CardHeader } from "./ui/card";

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
    <Card className="relative block rounded-[15px] border-border p-5.75 shadow-[0_3px_8px_#0003]">
      <CardHeader className="flex items-center justify-between px-0">
        <span
          className={cn(
            "grid size-11.75 place-items-center rounded-xl",
            trackerColors[color],
          )}
        >
          <Icon size={25} />
        </span>
        <Badge
          variant="secondary"
          className="rounded-md border-0 py-1 font-[monospace] text-[11px] leading-[normal] font-normal"
        >
          {status}
        </Badge>
      </CardHeader>
      <CardContent className="px-0">
        <h3 className="mt-5.5 mb-1.25 text-[19px] font-bold tracking-[-0.6px]">
          {slug ? (
            <Link
              className="after:absolute after:inset-0 after:rounded-[15px] hover:underline focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-ring"
              to={`/trackers/${slug}`}
            >
              {title}
            </Link>
          ) : (
            title
          )}
        </h3>
        <CardDescription>{description}</CardDescription>
      </CardContent>
    </Card>
  );
}
