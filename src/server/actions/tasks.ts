"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/rbac";
import { taskSchema } from "@/lib/validation";

type Result = { ok: true } | { ok: false; error: string };

export async function createTask(raw: unknown): Promise<Result> {
  const session = await requireSession();
  const parsed = taskSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the task." };
  const data = parsed.data;
  const wide = session.user.role !== "SALESPERSON";

  if (!wide && data.assigneeId !== session.user.id) {
    return { ok: false, error: "You can only assign tasks to yourself." };
  }

  await db.task.create({
    data: {
      title: data.title,
      dueDate: new Date(data.dueDate),
      assigneeId: wide ? data.assigneeId : session.user.id,
      accountId: data.accountId || null,
      dealId: data.dealId || null,
    },
  });

  revalidatePath("/");
  revalidatePath("/tasks");
  return { ok: true };
}

export async function toggleTask(id: string): Promise<Result> {
  const session = await requireSession();
  const task = await db.task.findUnique({ where: { id }, select: { status: true, assigneeId: true } });
  if (!task) return { ok: false, error: "Task not found." };
  const wide = session.user.role !== "SALESPERSON";
  if (!wide && task.assigneeId !== session.user.id) return { ok: false, error: "That task isn't yours." };

  await db.task.update({
    where: { id },
    data: { status: task.status === "OPEN" ? "DONE" : "OPEN" },
  });
  revalidatePath("/");
  revalidatePath("/tasks");
  return { ok: true };
}

export async function deleteTask(id: string): Promise<Result> {
  const session = await requireSession();
  const task = await db.task.findUnique({ where: { id }, select: { assigneeId: true } });
  if (!task) return { ok: false, error: "Task not found." };
  const wide = session.user.role !== "SALESPERSON";
  if (!wide && task.assigneeId !== session.user.id) return { ok: false, error: "That task isn't yours." };
  await db.task.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/tasks");
  return { ok: true };
}
