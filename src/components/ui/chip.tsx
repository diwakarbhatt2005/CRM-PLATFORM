import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const chipVariants = cva(
  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-[8px] border font-medium leading-none",
  {
    variants: {
      tone: {
        outline: "border-border bg-background text-foreground",
        muted: "border-transparent bg-muted text-muted-foreground",
        ink: "border-transparent bg-ink text-[color:var(--color-background)]",
        success: "border-transparent bg-success-soft text-success",
        warning: "border-transparent bg-warning-soft text-warning",
        danger: "border-transparent bg-danger-soft text-danger",
        accent: "border-transparent bg-accent-soft text-accent",
      },
      size: {
        sm: "h-6 px-2 text-[11px] [&_svg]:size-3",
        md: "h-7 px-2.5 text-[12px] [&_svg]:size-3.5",
        lg: "h-8 px-3 text-[13px] [&_svg]:size-4",
      },
    },
    defaultVariants: { tone: "outline", size: "md" },
  },
);

export interface ChipProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof chipVariants> {}

export function Chip({ className, tone, size, ...props }: ChipProps) {
  return <span className={cn(chipVariants({ tone, size }), className)} {...props} />;
}

/** Outlined pill used for counts + sort buttons in column headers. */
export function CountPill({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-[9px] border border-border bg-background px-2.5 text-[13px] text-foreground",
        className,
      )}
      {...props}
    />
  );
}
