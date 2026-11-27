import { getTaskFormOptions, listTasks, type TaskItem } from "@/server/tasks";
import { TasksHeader } from "@/components/features/tasks/tasks-header";
import { TaskRow } from "@/components/features/tasks/task-row";
import { startOfDay } from "@/lib/utils";

export const metadata = { title: "Tasks" };

const GROUP_CONFIG = {
  Overdue: {
    dot: "bg-danger",
    labelClass: "text-danger",
  },
  Today: {
    dot: "bg-accent",
    labelClass: "text-accent",
  },
  Upcoming: {
    dot: "bg-border-strong",
    labelClass: "text-muted-foreground",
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

  return (
    <div className="min-h-dvh">
      <div className="sticky top-0 z-30 border-b border-border bg-band/95 pb-1 backdrop-blur-md">
        <TasksHeader
          users={options.users}
          accounts={options.accounts}
          deals={options.deals}
          currentUserId={options.currentUserId}
          wide={options.wide}
        />
      </div>

      <div className="px-5 py-6 sm:px-8 lg:px-10">
        <div className="mb-4">
          <h1 className="font-heading text-[26px] font-light tracking-[-0.03em] text-ink">
            Activities & Reminders
          </h1>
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
                <section key={group.label} className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <span className={`size-2 rounded-full ${cfg.dot}`} />
                    <h2 className={`text-[13px] font-semibold ${cfg.labelClass}`}>
                      {group.label}
                    </h2>
                    <span className="nums inline-flex min-w-5 items-center justify-center rounded-full bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
                      {group.tasks.length}
                    </span>
                  </div>

                  <div className="overflow-hidden rounded-[16px] border border-border bg-background">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead className="sr-only">
                        <tr>
                          <th>Task</th>
                          <th>Due</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {group.tasks.map((task) => (
                          <TaskRow key={task.id} task={task} />
                        ))}
                      </tbody>
                    </table>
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
