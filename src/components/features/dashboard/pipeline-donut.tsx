import { formatCurrency } from "@/lib/utils";
import { Card } from "@/components/ui/card";

const COLORS = ["var(--color-accent)", "var(--color-gold)", "var(--color-navy)", "var(--color-teal)", "var(--color-border-strong)"];

export function PipelineDonut({
  data,
  total,
}: {
  data: { industry: string; value: number; count: number }[];
  total: number;
}) {
  const top = data.slice(0, 4);
  const rest = data.slice(4).reduce((sum, row) => sum + row.value, 0);
  const segments = [
    ...top.map((row) => ({ label: row.industry, value: row.value })),
    ...(rest > 0 ? [{ label: "Other", value: rest }] : []),
  ];

  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <Card className="flex flex-col p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-[19px] font-light tracking-[-0.025em] text-ink">Pipeline by industry</h2>
          <p className="mt-0.5 text-[12px] text-muted-foreground">Open pipeline value</p>
        </div>
        <span className="inline-flex items-center rounded-full border border-border px-2.5 py-1 text-[11.5px] text-muted-foreground">
          Open
        </span>
      </div>

      <div className="relative mx-auto mt-3 size-[200px]">
        <svg viewBox="0 0 200 200" className="size-full -rotate-90" role="img" aria-label="Pipeline value by industry">
          <circle cx="100" cy="100" r={radius} fill="none" stroke="var(--color-muted)" strokeWidth="26" />
          {segments.map((segment, index) => {
            const fraction = total === 0 ? 0 : segment.value / total;
            const length = fraction * circumference;
            const dash = `${length} ${circumference - length}`;
            const dashOffset = -offset;
            offset += length;
            return (
              <circle
                key={segment.label}
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke={COLORS[index % COLORS.length]}
                strokeWidth="26"
                strokeDasharray={dash}
                strokeDashoffset={dashOffset}
              >
                <title>{`${segment.label}: ${formatCurrency(segment.value, "USD", true)}`}</title>
              </circle>
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <p className="nums font-heading text-[26px] font-light leading-none tracking-[-0.05em] text-ink">
            {formatCurrency(total, "USD", true)}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">Open pipeline</p>
        </div>
      </div>

      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2">
        {segments.length === 0 && (
          <li className="col-span-2 text-center text-[12px] text-muted-foreground">No open pipeline yet.</li>
        )}
        {segments.map((segment, index) => (
          <li key={segment.label} className="flex items-center gap-2 text-[11.5px]">
            <span className="size-2 shrink-0 rounded-[2px]" style={{ background: COLORS[index % COLORS.length] }} />
            <span className="min-w-0 flex-1 truncate text-muted-foreground">{segment.label}</span>
            <span className="nums shrink-0 text-ink">
              {total === 0 ? 0 : Math.round((segment.value / total) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
