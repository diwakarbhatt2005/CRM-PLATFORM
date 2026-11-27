import { getTaskFormOptions, listTasks, type TaskItem } from "@/server/tasks";
import { TasksHeader } from "@/components/features/tasks/tasks-header";
import { TaskRow } from "@/components/features/tasks/task-row";
import { startOfDay } from "@/lib/utils";

export const metadata = { title: "Tasks" };

const GROUP_CONFIG = {
  Overdue: {
    dot: "bg-danger",
    labelClass: "text-danger",
    tone: "danger" as const,
  },
  Today: {
    dot: "bg-accent",
    labelClass: "text-accent",
    tone: "accent" as const,
  },
  Upcoming: {
    dot: "bg-border-strong",
    labelClass: "text-muted-foreground",
    tone: "default" as const,
  },
} as const;

export default async function TasksPage() {
  const [tasks, options] = await Promise.all([listTasks(), getTaskFormOptions()]);

  const today = startOfDay(new Date()).getTime();
  const groups: { label: keyof typeof GROUP_CONFIG; tasks: TaskItem[] }[] = ([
    {
      label: "Overdue" as const,
      tasks: tasks.filter((task) => startOfDay(task.dueDate).getTime() < today),
    },
    {
      label: "Today" as const,
      tasks: tasks.filter((task) => startOfDay(task.dueDate).getTime() === today),
    },
    {
      label: "Upcoming" as const,
      tasks: tasks.filter((task) => startOfDay(task.dueDate).getTime() > today),
    },
  ] as const).filter((group) => group.tasks.length > 0);

  const overdueCount = tasks.filter((task) => startOfDay(task.dueDate).getTime() < today).length;
  const todayCount = tasks.filter((task) => startOfDay(task.dueDate).getTime() === today).length;
  const upcomingCount = tasks.length - overdueCount - todayCount;

  return (
    <div className="min-h-dvh">
      <div className="border-b border-border bg-band pb-1">
        <TasksHeader
          users={options.users}
          accounts={options.accounts}
          deals={options.deals}
          currentUserId={options.currentUserId}
          wide={options.wide}
        />
      </div>

      <div className="px-5 py-6 sm:px-8 lg:px-10">
        {/* Page heading */}
        <div className="mb-4">
          <h1 className="font-heading text-[26px] font-light tracking-[-0.03em] text-ink">
            Activities & Reminders
          </h1>
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">
            {overdueCount} overdue · {todayCount} today · {upcomingCount} upcoming
          </p>
        </div>

        {groups.length === 0 ? (
          <div className="overflow-hidden rounded-[18px] border border-border bg-background">
            <p className="px-5 py-10 text-center text-[13px] text-muted-foreground">
              You&apos;re all clear — no pending tasks.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {groups.map((group) => {
              const cfg = GROUP_CONFIG[group.label];
              return (
                <section key={group.label}>
                  {/* Section label */}
                  <div className="mb-2 flex items-center gap-2">
                    <span className={`size-2 rounded-full ${cfg.dot}`} />
                    <h2 className={`text-[13px] font-semibold ${cfg.labelClass}`}>
                      {group.label}
                    </h2>
                    <span className="nums text-[12px] text-faint">· {group.tasks.length}</span>
                  </div>

                  {/* Table */}
                  <div className="overflow-hidden rounded-[18px] border border-border bg-background">
                    <div className="w-full overflow-x-auto">
                      <table className="w-full border-collapse text-left text-sm">
                        <thead>
                          <tr>
                            <th className="border-b border-border bg-background px-4 py-3 text-[11px] font-medium uppercase tracking-[0.06em] text-faint">Task</th>
                            <th className="border-b border-border bg-background px-4 py-3 text-[11px] font-medium uppercase tracking-[0.06em] text-faint">Account</th>
                            <th className="border-b border-border bg-background px-4 py-3 text-[11px] font-medium uppercase tracking-[0.06em] text-faint">Deal</th>
                            <th className="border-b border-border bg-background px-4 py-3 text-[11px] font-medium uppercase tracking-[0.06em] text-faint">Due</th>
                            <th className="border-b border-border bg-background px-4 py-3 text-[11px] font-medium uppercase tracking-[0.06em] text-faint">Assignee</th>
                            <th className="border-b border-border bg-background px-4 py-3 text-[11px] font-medium uppercase tracking-[0.06em] text-faint w-12" />
                          </tr>
                        </thead>
                        <tbody>
                          {group.tasks.map((task) => (
                            <TaskRow key={task.id} task={task} tone={cfg.tone} />
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
