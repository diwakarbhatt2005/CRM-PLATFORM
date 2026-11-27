import Link from "next/link";
import { AlertTriangle, ArrowRight } from "lucide-react";
import type { AttentionItem } from "@/server/dashboard";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";

export function NeedsAttention({ items, className }: { items: AttentionItem[]; className?: string }) {
  return (
    <Card className={cn("flex flex-col p-5 sm:p-6", className)}>
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-[19px] font-light tracking-[-0.025em] text-ink">Needs attention</h2>
        <Link href="/tasks" className="inline-flex items-center gap-1 text-[12.5px] text-muted-foreground hover:text-foreground hover:underline">
          All <ArrowRight className="size-3.5" />
        </Link>
      </div>

      {items.length === 0 ? (
        <p className="mt-4 rounded-[10px] border border-dashed border-border-strong px-3 py-8 text-center text-[12.5px] text-muted-foreground">
          You&apos;re all caught up.
        </p>
      ) : (
        <ul className="mt-2 divide-y divide-border">
          {items.slice(0, 5).map((item) => (
            <li key={`${item.kind}-${item.id}`}>
              <Link
                href={item.href}
                className="group -mx-2 flex items-start gap-3 rounded-[9px] px-2 py-3 transition-colors hover:bg-muted"
              >
                <span
                  className={cn(
                    "mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full",
                    item.severity === "danger" ? "bg-danger-soft text-danger" : "bg-gold-soft text-warning",
                  )}
                >
                  <AlertTriangle className="size-3.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium text-ink">{item.title}</span>
                  <span className="block truncate text-[11.5px] text-muted-foreground">{item.subtitle}</span>
                </span>
                <ArrowRight className="mt-1 size-3.5 shrink-0 text-faint opacity-0 transition-opacity group-hover:opacity-100" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
