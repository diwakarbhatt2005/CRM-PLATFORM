import { ACTIVITY_META, type ActivityType } from "@/lib/constants";
import { formatDateShort } from "@/lib/utils";

type ActivityRecord = {
  id: string;
  type: string;
  body: string;
  createdAt: Date;
  createdBy: { name: string };
  contact: { name: string } | null;
  deal: { name: string } | null;
};

export function ActivityTimeline({ activities }: { activities: ActivityRecord[] }) {
  if (activities.length === 0) {
    return (
      <div className="rounded-[14px] border border-dashed border-border-strong px-4 py-10 text-center text-[12.5px] text-muted-foreground">
        No activity yet. Log a call, meeting or note to start the history.
      </div>
    );
  }

  return (
    <ol className="relative space-y-5 border-l border-border pl-5">
      {activities.map((activity) => {
        const meta = ACTIVITY_META[activity.type as ActivityType] ?? ACTIVITY_META.NOTE;
        const Icon = meta.icon;
        return (
          <li key={activity.id} className="relative">
            <span className="absolute -left-[31px] top-0.5 inline-flex size-6 items-center justify-center rounded-full border border-border bg-background text-muted-foreground">
              <Icon className="size-3" />
            </span>
            <p className="text-[13px] leading-relaxed text-muted-foreground">{activity.body}</p>
            <div className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5 text-[11px] text-faint">
              <span className="font-medium text-muted-foreground">{meta.label}</span>
              <span>·</span>
              <span>{formatDateShort(activity.createdAt)}</span>
              <span>·</span>
              <span>{activity.createdBy.name}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
