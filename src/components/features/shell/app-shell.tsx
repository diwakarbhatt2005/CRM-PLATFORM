"use client";

import { X } from "lucide-react";
import type { ShellData } from "@/lib/types";
import { cn } from "@/lib/utils";
import { SidebarContent } from "./sidebar";
import { ShellProvider, useShell } from "./shell-context";

function ShellFrame({ data, children }: { data: ShellData; children: React.ReactNode }) {
  const { collapsed, mobileOpen, closeMobile } = useShell();

  return (
    <div className="flex min-h-dvh bg-background">
      <aside
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 border-r border-border transition-[width] duration-200 lg:flex lg:flex-col",
          collapsed ? "w-[76px]" : "w-[280px]",
        )}
      >
        <SidebarContent data={data} collapsed={collapsed} />
      </aside>

      <div className="flex min-h-dvh min-w-0 flex-1 flex-col">{children}</div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-[#1d2365]/30 backdrop-blur-[2px]"
            onClick={closeMobile}
          />
          <div className="absolute inset-y-0 left-0 w-[290px] max-w-[85vw] animate-in-soft border-r border-border bg-background shadow-2xl">
            <button
              type="button"
              onClick={closeMobile}
              aria-label="Close menu"
              className="absolute right-3 top-4 z-10 inline-flex size-8 items-center justify-center rounded-[8px] text-muted-foreground hover:bg-muted"
            >
              <X className="size-4" />
            </button>
            <SidebarContent data={data} onNavigate={closeMobile} />
          </div>
        </div>
      )}
    </div>
  );
}

export function AppShell({ data, children }: { data: ShellData; children: React.ReactNode }) {
  return (
    <ShellProvider>
      <ShellFrame data={data}>{children}</ShellFrame>
    </ShellProvider>
  );
}
