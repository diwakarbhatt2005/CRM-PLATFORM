import { auth } from "@/auth";
import { db } from "@/lib/db";

export type TaskItem = {
  id: string;
  title: string;
  dueDate: string;
  status: string;
  assigneeName: string;
  account: { id: string; name: string } | null;
  deal: { id: string; name: string } | null;
};

export async function listTasks(): Promise<TaskItem[]> {
  const session = await auth();
  if (!session?.user) throw new Error("UNAUTHENTICATED");
  const wide = session.user.role === "ADMIN" || session.user.role === "MANAGER";

  const tasks = await db.task.findMany({
    where: {
      status: "OPEN",
      ...(wide ? {} : { assigneeId: session.user.id }),
    },
    orderBy: { dueDate: "asc" },
    include: {
      assignee: { select: { name: true } },
      account: { select: { id: true, name: true } },
      deal: { select: { id: true, name: true } },
    },
  });

  return tasks.map((task) => ({
    id: task.id,
    title: task.title,
    dueDate: task.dueDate.toISOString(),
    status: task.status,
    assigneeName: task.assignee.name,
    account: task.account,
    deal: task.deal,
  }));
}

export async function listRecentActivities(limit = 8) {
  const session = await auth();
  if (!session?.user) throw new Error("UNAUTHENTICATED");
  const wide = session.user.role === "ADMIN" || session.user.role === "MANAGER";

  const activities = await db.activity.findMany({
    where: wide ? {} : { createdById: session.user.id },
    orderBy: { createdAt: "desc" },
    take: limit,
    include: {
      createdBy: { select: { name: true } },
      contact: { select: { name: true } },
      deal: { select: { name: true } },
    },
  });

  return activities.map((activity) => ({
    id: activity.id,
    type: activity.type,
    body: activity.body,
    createdAt: activity.createdAt,
    createdBy: activity.createdBy,
    contact: activity.contact,
    deal: activity.deal,
  }));
}

export async function getTaskFormOptions() {
  const session = await auth();
  if (!session?.user) throw new Error("UNAUTHENTICATED");
  const wide = session.user.role === "ADMIN" || session.user.role === "MANAGER";

  const [users, accounts, deals] = await Promise.all([
    db.user.findMany({
      where: wide ? { isActive: true } : { id: session.user.id },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    db.account.findMany({
      where: wide ? {} : { ownerId: session.user.id },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    db.deal.findMany({
      where: { stage: { notIn: ["WON", "LOST"] }, ...(wide ? {} : { ownerId: session.user.id }) },
      orderBy: { name: "asc" },
      select: { id: true, name: true, accountId: true },
    }),
  ]);

  return { users, accounts, deals, currentUserId: session.user.id, wide };
}
