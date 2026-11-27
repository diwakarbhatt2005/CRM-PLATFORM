"use client";

import { Bell } from "lucide-react";
import { toast } from "sonner";
import { ROLE_LABELS, type Role } from "@/lib/constants";
import { Avatar } from "@/components/ui/avatar";
import { CommandSearch } from "@/components/features/shell/command-search";
import { MobileMenuButton } from "@/components/features/shell/page-header";

export function DashboardHeader({
  user,
}: {
  user: { name: string; role: Role; title: string | null };
}) {
  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center gap-3 border-b border-border bg-background/95 px-4 shadow-[0_4px_16px_-14px_rgba(29,35,101,0.35)] backdrop-blur-md sm:px-6 lg:px-8">
      <MobileMenuButton />
      <h1 className="font-heading text-[21px] font-light tracking-[-0.03em] text-ink sm:text-[25px]">
        My Dashboard
      </h1>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-2.5">
        <CommandSearch compact />
        <button
          type="button"
          aria-label="Notifications"
          onClick={() => toast("You're all caught up", { description: "No new notifications." })}
          className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <Bell className="size-4" strokeWidth={1.9} />
        </button>
        <div className="hidden items-center gap-2.5 rounded-full border border-border bg-background py-1 pl-1 pr-3.5 sm:flex">
          <Avatar name={user.name} size="sm" />
          <div className="leading-tight">
            <p className="text-[12.5px] font-medium text-ink">{user.name}</p>
            <p className="text-[10.5px] text-muted-foreground">{user.title ?? ROLE_LABELS[user.role]}</p>
          </div>
        </div>
        <span className="sm:hidden">
          <Avatar name={user.name} size="sm" />
        </span>
      </div>
    </header>
  );
}
