import type { HTMLAttributes } from "react";
import { cn } from "../utils";

type PageContainerProps = HTMLAttributes<HTMLElement> & {
  as?: "div" | "main" | "footer";
};

export function PageContainer({
  as: Element = "div",
  className,
  ...props
}: PageContainerProps) {
  return (
    <Element
      className={cn("mx-auto w-[90%] max-w-6xl", className)}
      {...props}
    />
  );
}
