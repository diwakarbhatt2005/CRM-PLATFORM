"use client";

import * as React from "react";
import { Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { useShell } from "./shell-context";
import { CommandSearch } from "./command-search";

export function MobileMenuButton() {
  const { openMobile } = useShell();
  return (
    <button
      type="button"
      onClick={openMobile}
      aria-label="Open navigation"
      className="inline-flex size-10 shrink-0 items-center justify-center rounded-[10px] border border-border bg-background text-foreground lg:hidden"
    >
      <Menu className="size-5" />
    </button>
  );
}

export function ToolbarButton({
  icon: Icon,
  children,
  active,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-[9px] px-2.5 text-[13.5px] transition-colors",
        active ? "bg-ink text-[color:var(--color-background)]" : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
      {...props}
    >
      {Icon && <Icon className="size-4" strokeWidth={1.75} />}
      <span className="hidden sm:inline">{children}</span>
    </button>
  );
}

export function TopBar({
  center,
  action,
  sticky = false,
}: {
  center?: React.ReactNode;
  action?: React.ReactNode;
  sticky?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 px-5 pb-3 pt-4 sm:gap-3 sm:px-8 lg:px-10",
        sticky && "sticky top-0 z-30 bg-band/95 backdrop-blur",
      )}
    >
      <MobileMenuButton />
      <div className="min-w-0 flex-1">
        <CommandSearch />
      </div>
      {center && <div className="hidden items-center gap-0.5 md:flex">{center}</div>}
      <div className="flex shrink-0 items-center gap-2">{action}</div>
    </div>
  );
}
