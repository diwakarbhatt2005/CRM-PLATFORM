"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronsLeft, ChevronsRight, LogOut, type LucideIcon } from "lucide-react";
import { logout } from "@/server/actions/auth";
import { MAIN_NAV, ROLE_LABELS } from "@/lib/constants";
import type { ShellData } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";
import { useShell } from "./shell-context";

function NavItem({
  href,
  label,
  icon: Icon,
  badge,
  collapsed,
  onNavigate,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const active = href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      title={collapsed ? label : undefined}
      className={cn(
        "group flex h-10 items-center gap-3 rounded-[10px] px-2.5 text-[14px] transition-colors",
        active ? "bg-accent-soft text-accent" : "text-muted-foreground hover:bg-muted hover:text-foreground",
        collapsed && "justify-center px-0",
      )}
    >
      <Icon className={cn("size-[18px] shrink-0", active ? "text-accent" : "text-muted-foreground")} strokeWidth={1.9} />
      {!collapsed && <span className="flex-1 truncate font-medium">{label}</span>}
      {!collapsed && badge ? (
        <span className="nums inline-flex min-w-5 items-center justify-center rounded-full bg-muted-strong px-1.5 py-0.5 text-[11px] text-muted-foreground">
          {badge}
        </span>
      ) : null}
    </Link>
  );
}

export function SidebarContent({
  data,
  collapsed = false,
  onNavigate,
}: {
  data: ShellData;
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const { toggleCollapsed } = useShell();

  const badgeFor = (href: string) =>
    href === "/leads" ? data.counts.leads : href === "/tasks" ? data.counts.tasks : undefined;

  const primary = MAIN_NAV.filter((item) => item.href !== "/settings");
  const settings = MAIN_NAV.find((item) => item.href === "/settings");

  return (
    <div className="relative flex h-full flex-col bg-background">
      <div className={cn("flex h-[68px] items-center px-5", collapsed ? "justify-center px-0" : "justify-between")}>
        <Link href="/" onClick={onNavigate} className="flex items-center gap-2.5" aria-label="TCG Sales CRM home">
          <Image src="/brand/Crescent_Gear_and_Sparkle_Logo-removebg-preview.svg" alt="TCG Digital" width={34} height={34} className="size-[30px]" priority unoptimized />
          {!collapsed && (
            <span className="font-heading text-[18px] tracking-[-0.035em] text-ink">TCG Digital</span>
          )}
        </Link>
        {!collapsed && (
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label="Collapse sidebar"
            className="hidden size-8 items-center justify-center rounded-[8px] text-faint hover:bg-muted hover:text-foreground lg:inline-flex"
          >
            <ChevronsLeft className="size-4" />
          </button>
        )}
      </div>

      {collapsed && (
        <button
          type="button"
          onClick={toggleCollapsed}
          aria-label="Expand sidebar"
          className="absolute -right-3 top-[52px] z-10 hidden size-7 items-center justify-center rounded-full border border-border bg-background text-faint shadow-sm hover:text-foreground lg:inline-flex"
        >
          <ChevronsRight className="size-3.5" />
        </button>
      )}

      <nav className={cn("flex-1 overflow-y-auto scrollbar-none", collapsed ? "px-2" : "px-3")} aria-label="Main">
        <ul className="space-y-0.5">
          {primary.map((item) => (
            <li key={item.href}>
              <NavItem {...item} badge={badgeFor(item.href)} collapsed={collapsed} onNavigate={onNavigate} />
            </li>
          ))}
        </ul>

        {settings && (
          <div className="mt-5 border-t border-border pt-2">
            <NavItem
              {...settings}
              badge={badgeFor(settings.href)}
              collapsed={collapsed}
              onNavigate={onNavigate}
            />
          </div>
        )}
      </nav>

      <div className={cn("border-t border-border p-3", collapsed && "px-2")}>
        <div className={cn("flex items-center gap-2.5 rounded-[10px] p-1", collapsed && "justify-center")}>
          <Avatar name={data.user.name} size="md" presence="online" />
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-foreground">{data.user.name}</p>
              <p className="truncate text-[11.5px] text-faint">{ROLE_LABELS[data.user.role]}</p>
            </div>
          )}
          {!collapsed && (
            <form action={logout}>
              <button
                type="submit"
                aria-label="Log out"
                title="Log out"
                className="inline-flex size-8 items-center justify-center rounded-[8px] text-faint hover:bg-muted hover:text-foreground"
              >
                <LogOut className="size-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
