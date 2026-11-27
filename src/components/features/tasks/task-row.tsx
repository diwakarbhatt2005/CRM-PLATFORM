"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Building2, CalendarDays, CheckCircle2, Trash2, User } from "lucide-react";
import type { TaskItem } from "@/server/tasks";
import { deleteTask, toggleTask } from "@/server/actions/tasks";
import { cn, formatDateShort, isOverdue } from "@/lib/utils";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-[10.5px] uppercase tracking-[0.06em] text-faint">{label}</dt>
      <dd className="mt-0.5 text-[13px] text-foreground">{children}</dd>
    </div>
  );
}

export function TaskRow({
  task,
  tone = "default",
}: {
  task: TaskItem;
  index?: number;
  tone?: "danger" | "accent" | "default";
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const overdue = isOverdue(task.dueDate);

  async function complete() {
    setPending(true);
    const result = await toggleTask(task.id);
    setPending(false);
    if (!result.ok) { toast.error(result.error); return; }
    toast.success("Task marked done!");
    setDetailOpen(false);
    router.refresh();
  }

  async function remove() {
    setPending(true);
    const result = await deleteTask(task.id);
    setPending(false);
    if (!result.ok) { toast.error(result.error); return; }
    setConfirmOpen(false);
    setDetailOpen(false);
    toast.success("Task deleted");
    router.refresh();
  }

  return (
    <>
      <tr
        onClick={() => setDetailOpen(true)}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setDetailOpen(true); } }}
        tabIndex={0}
        aria-label={`View task ${task.title}`}
        className={cn(
          "cursor-pointer transition-colors last:[&>td]:border-b-0 hover:bg-muted/60",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-ring",
          pending && "opacity-50",
        )}
      >
        {/* Task title */}
        <td className="border-b border-border px-4 py-3 align-middle">
          <span className="block max-w-[280px] truncate text-[13px] font-medium text-ink">
            {task.title}
          </span>
        </td>

        {/* Account */}
        <td className="border-b border-border px-4 py-3 align-middle text-[13px] text-muted-foreground">
          {task.account?.name ?? <span className="text-faint">—</span>}
        </td>

        {/* Deal */}
        <td className="border-b border-border px-4 py-3 align-middle text-[13px] text-muted-foreground">
          {task.deal?.name ?? <span className="text-faint">—</span>}
        </td>

        {/* Due date */}
        <td className="border-b border-border px-4 py-3 align-middle">
          <span className={cn(
            "nums inline-flex items-center rounded-[6px] px-2 py-0.5 text-[12px] font-medium",
            overdue ? "bg-danger-soft text-danger" : "text-muted-foreground",
          )}>
            {formatDateShort(task.dueDate)}
          </span>
        </td>

        {/* Assignee */}
        <td className="border-b border-border px-4 py-3 align-middle">
          <span className="inline-flex items-center gap-2">
            <Avatar name={task.assigneeName} size="xs" />
            <span className="text-[12.5px] text-muted-foreground">{task.assigneeName}</span>
          </span>
        </td>

        {/* Delete only */}
        <td className="border-b border-border px-4 py-3 align-middle text-right">
          <div
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setConfirmOpen(true); }}
              aria-label={`Delete ${task.title}`}
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-[8px] text-faint hover:bg-muted hover:text-foreground"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        </td>
      </tr>

      {/* Detail Modal */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent>
          <DialogHeader>
            <div className="flex items-start gap-3">
              <span className={cn(
                "mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full",
                overdue ? "bg-danger-soft text-danger" : "bg-accent-soft text-accent",
              )}>
                <CalendarDays className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <DialogTitle>{task.title}</DialogTitle>
                <DialogDescription>
                  Due {formatDateShort(task.dueDate)}
                  {overdue && <span className="ml-1.5 text-danger font-medium">· Overdue</span>}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <dl className="grid grid-cols-2 gap-x-5 gap-y-4">
            <Detail label="Account">
              {task.account ? (
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="size-3.5 text-faint" />
                  {task.account.name}
                </span>
              ) : "—"}
            </Detail>
            <Detail label="Deal">
              {task.deal?.name ?? "—"}
            </Detail>
            <Detail label="Assignee">
              <span className="inline-flex items-center gap-1.5">
                <Avatar name={task.assigneeName} size="xs" />
                {task.assigneeName}
              </span>
            </Detail>
            <Detail label="Due date">
              <span className={cn(overdue ? "text-danger font-medium" : "")}>
                {formatDateShort(task.dueDate)}
              </span>
            </Detail>
          </dl>

          <DialogFooter>
            <Button variant="ghost" onClick={() => setDetailOpen(false)}>Close</Button>
            <Button variant="primary" onClick={complete} disabled={pending}>
              <CheckCircle2 className="size-4" />
              Mark done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete task?"
        description={task.title}
        confirmLabel="Delete task"
        onConfirm={remove}
        pending={pending}
      />
    </>
  );
}
