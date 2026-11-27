import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ActivityWeek } from "@/server/dashboard";

const SERIES = [
  { key: "call", label: "Calls", color: "var(--color-accent)" },
  { key: "meeting", label: "Meetings", color: "var(--color-gold)" },
  { key: "note", label: "Notes", color: "var(--color-navy)" },
] as const;

export function ActivityTraffic({
  data,
  className,
}: {
  data: ActivityWeek[];
  className?: string;
}) {
  const max = Math.max(4, ...data.flatMap((week) => [week.call, week.meeting, week.note]));
  const width = 760;
  const height = 250;
  const padLeft = 30;
  const padBottom = 32;
  const padTop = 10;
  const plotH = height - padTop - padBottom;
  const groupW = (width - padLeft - 8) / data.length;
  const barW = 13;
  const gap = 4;
  const groupBars = barW * 3 + gap * 2;

  const y = (value: number) => padTop + plotH - (value / max) * plotH;
  const gridValues = [0, Math.round(max / 2), max];

  return (
    <Card className={cn("flex flex-col p-5 sm:p-6", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-[19px] font-light tracking-[-0.025em] text-ink">Activity traffic</h2>
          <p className="mt-0.5 text-[12px] text-muted-foreground">Calls, meetings and notes · last 12 weeks</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-3 sm:flex">
            {SERIES.map((series) => (
              <span key={series.key} className="inline-flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
                <span className="size-2 rounded-full" style={{ background: series.color }} />
                {series.label}
              </span>
            ))}
          </div>
          <span className="inline-flex items-center rounded-full border border-border px-2.5 py-1 text-[11.5px] text-muted-foreground">
            12 weeks
          </span>
        </div>
      </div>

      <div className="mt-4 flex-1">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-[228px] w-full"
          role="img"
          aria-label="Activity volume over the last 12 weeks"
        >
          {gridValues.map((value) => (
            <g key={value}>
              <line
                x1={padLeft}
                y1={y(value)}
                x2={width - 6}
                y2={y(value)}
                stroke="var(--color-border)"
                strokeWidth={1}
                strokeDasharray={value === 0 ? undefined : "3 4"}
              />
              <text x={padLeft - 8} y={y(value) + 3} textAnchor="end" className="fill-[color:var(--color-faint)] text-[9px]">
                {value}
              </text>
            </g>
          ))}

          {data.map((week, i) => {
            const groupX = padLeft + i * groupW + (groupW - groupBars) / 2;
            return (
              <g key={week.label}>
                {SERIES.map((series, s) => {
                  const value = week[series.key];
                  const barH = Math.max(value === 0 ? 0 : 2, (value / max) * plotH);
                  return (
                    <rect
                      key={series.key}
                      x={groupX + s * (barW + gap)}
                      y={padTop + plotH - barH}
                      width={barW}
                      height={barH}
                      rx={3}
                      fill={series.color}
                      opacity={value === 0 ? 0.14 : 1}
                      className={value === 0 ? undefined : "bar-rise transition-opacity duration-150 hover:opacity-75"}
                      style={value === 0 ? undefined : { animationDelay: `${(i * 3 + s) * 28}ms` }}
                    >
                      <title>{`${week.label} · ${series.label}: ${value}`}</title>
                    </rect>
                  );
                })}
                <text
                  x={groupX + groupBars / 2}
                  y={height - 10}
                  textAnchor="middle"
                  className="fill-[color:var(--color-muted-foreground)] text-[8.5px]"
                >
                  {week.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </Card>
  );
}
