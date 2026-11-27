import * as React from "react";
import { cn } from "@/lib/utils";
import { initials } from "@/lib/utils";

const palette = [
  "bg-[#E4F3EF] text-[#026B59]",
  "bg-[#FFF4D6] text-[#8A6A00]",
  "bg-[#E8EAF5] text-[#1D2365]",
  "bg-[#E3F0F0] text-[#036E72]",
  "bg-[#F0F5DB] text-[#6E7414]",
  "bg-[#EEF3F1] text-[#303746]",
];

function pick(name: string) {
  let sum = 0;
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
  return palette[sum % palette.length]!;
}

const sizes = {
  xs: "size-6 text-[10px]",
  sm: "size-7 text-[11px]",
  md: "size-8 text-[11px]",
  lg: "size-10 text-[13px]",
  xl: "size-12 text-sm",
};

export function Avatar({
  name,
  size = "md",
  className,
  presence,
}: {
  name: string;
  size?: keyof typeof sizes;
  className?: string;
  presence?: "online" | "away" | "offline";
}) {
  return (
    <span className={cn("relative inline-flex shrink-0", className)}>
      <span
        aria-hidden
        className={cn(
          "inline-flex items-center justify-center rounded-full font-medium tracking-tight select-none",
          sizes[size],
          pick(name),
        )}
      >
        {initials(name)}
      </span>
      {presence && (
        <span
          className={cn(
            "absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-[color:var(--color-background)]",
            presence === "online" && "bg-success",
            presence === "away" && "bg-warning",
            presence === "offline" && "bg-faint",
          )}
        />
      )}
    </span>
  );
}
