import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/utils";
import { Slot } from "@radix-ui/react-slot";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a&]:hover:bg-primary/90",
        secondary:
          "bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90",
        destructive:
          "bg-destructive text-white focus-visible:ring-destructive/20 dark:bg-destructive/60 dark:focus-visible:ring-destructive/40 [a&]:hover:bg-destructive/90",
        outline:
          "border-border text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
        ghost: "[a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
        link: "text-primary underline-offset-4 [a&]:hover:underline",
        common: "border-emerald-400/25 bg-emerald-400/10 text-emerald-200",
        rare: "border-blue-400/25 bg-blue-400/10 text-blue-200",
        epic: "border-violet-400/25 bg-violet-400/10 text-violet-200",
        legendary: "border-orange-400/25 bg-orange-400/10 text-orange-200",
        mythic: "border-fuchsia-400/25 bg-fuchsia-400/10 text-fuchsia-200",
        iconic: "border-rose-400/25 bg-rose-400/10 text-rose-200",
        "droid-default": "border-border bg-secondary text-secondary-foreground",
        gold: "border-amber-300/25 bg-amber-300/10 text-amber-200",
        diamond: "border-cyan-300/25 bg-cyan-300/10 text-cyan-200",
        rainbow:
          "border-fuchsia-300/25 bg-linear-to-r from-pink-400/15 via-amber-400/15 to-cyan-400/15 text-foreground",
        beskar: "border-slate-300/25 bg-slate-300/10 text-slate-200",
        galactic: "border-indigo-400/25 bg-indigo-400/10 text-indigo-200",
        stellar: "border-sky-300/25 bg-sky-300/10 text-sky-100",
        kyber: "border-teal-300/25 bg-teal-300/10 text-teal-200",
        "kyber-inactive": "border-zinc-300/25 bg-zinc-300/10 text-zinc-200",
        "kyber-green": "border-green-400/25 bg-green-400/10 text-green-200",
        "kyber-blue": "border-blue-400/25 bg-blue-400/10 text-blue-200",
        "kyber-purple": "border-purple-400/25 bg-purple-400/10 text-purple-200",
        "kyber-yellow": "border-yellow-300/25 bg-yellow-300/10 text-yellow-200",
        scourge: "border-red-400/25 bg-red-400/10 text-red-200",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "span";

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
