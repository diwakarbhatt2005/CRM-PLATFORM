"use client";

import { Toaster as Sonner } from "sonner";

export function Toaster() {
  return (
    <Sonner
      position="bottom-right"
      toastOptions={{
        classNames: {
          toast:
            "!rounded-[12px] !border !border-border !bg-ink !text-[color:var(--color-background)] !shadow-[0_16px_48px_-16px_rgba(29,35,101,0.35)] !text-[13px]",
          description: "!text-[color:var(--color-background)]/70",
          actionButton: "!bg-[color:var(--color-background)] !text-ink",
        },
      }}
    />
  );
}
