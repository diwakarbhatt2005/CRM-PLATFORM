import { auth } from "@/auth";
import { db } from "@/lib/db";
import type { Role } from "@/lib/constants";
import type { ShellData } from "@/lib/types";

export async function getShellData(): Promise<ShellData> {
  const session = await auth();
  if (!session?.user) throw new Error("UNAUTHENTICATED");

  const user = session.user;
  const isWide = user.role === "ADMIN" || user.role === "MANAGER";
  const ownerFilter = isWide ? {} : { ownerId: user.id };

  const [leads, deals, tasks] = await Promise.all([
    db.lead.count({ where: { status: "NEW", ...ownerFilter } }),
    db.deal.count({ where: { stage: { notIn: ["WON", "LOST"] }, ...ownerFilter } }),
    db.task.count({ where: { status: "OPEN", ...(isWide ? {} : { assigneeId: user.id }) } }),
  ]);

  return {
    user: {
      id: user.id,
      name: user.name ?? "User",
      email: user.email ?? "",
      role: user.role as Role,
      title: user.title ?? null,
      avatarUrl: user.avatarUrl ?? null,
    },
    counts: { leads, deals, tasks },
  };
}
