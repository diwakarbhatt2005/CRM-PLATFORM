import { ArrowUpRight, CalendarClock, Target, Wallet, type LucideIcon } from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import { Card } from "@/components/ui/card";

type Kpi = {
  openDeals: number;
  pipelineValue: number;
  winRate: number;
  wonCount: number;
  lostCount: number;
  overdueTasks: number;
};

function KpiCard({
  icon: Icon,
  label,
  value,
  chip,
  chipTone,
  subtitle,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  chip?: string;
  chipTone?: "success" | "warning" | "danger";
  subtitle: string;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-2.5">
        <span className="inline-flex size-9 items-center justify-center rounded-[10px] border border-border bg-surface text-accent">
          <Icon className="size-4" strokeWidth={1.9} />
        </span>
        <span className="text-[13px] text-muted-foreground">{label}</span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <p className="nums font-heading text-[34px] font-light leading-none tracking-[-0.05em] text-ink sm:text-[36px]">
          {value}
        </p>
        {chip && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-[6px] px-1.5 py-0.5 text-[11.5px] font-medium",
              chipTone === "success" && "bg-success-soft text-success",
              chipTone === "warning" && "bg-gold-soft text-warning",
              chipTone === "danger" && "bg-danger-soft text-danger",
            )}
          >
            <ArrowUpRight className="size-3" />
            {chip}
          </span>
        )}
      </div>
      <p className="mt-1.5 text-[12px] text-muted-foreground">{subtitle}</p>
    </Card>
  );
}

export function KpiCards({ kpis }: { kpis: Kpi }) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <KpiCard
        icon={Wallet}
        label="Pipeline value"
        value={formatCurrency(kpis.pipelineValue, "USD", true)}
        chip={`${kpis.openDeals} open`}
        chipTone="success"
        subtitle="Open pipeline across all stages"
      />
      <KpiCard
        icon={Target}
        label="Win rate"
        value={`${kpis.winRate}%`}
        chip={`${kpis.wonCount} won`}
        chipTone="success"
        subtitle={`${kpis.wonCount} won · ${kpis.lostCount} lost`}
      />
      <KpiCard
        icon={CalendarClock}
        label="Tasks overdue"
        value={String(kpis.overdueTasks)}
        subtitle="Follow-ups past their due date"
      />
    </div>
  );
}
