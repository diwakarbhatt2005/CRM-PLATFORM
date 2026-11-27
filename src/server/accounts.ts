import { auth } from "@/auth";
import { db } from "@/lib/db";

export type AccountListItem = {
  id: string;
  name: string;
  industry: string;
  website: string | null;
  location: string | null;
  ownerName: string;
  ownerId: string;
  contactCount: number;
  openDealCount: number;
  pipelineValue: number;
  lastActivityAt: string | null;
};

async function scope() {
  const session = await auth();
  if (!session?.user) throw new Error("UNAUTHENTICATED");
  const wide = session.user.role === "ADMIN" || session.user.role === "MANAGER";
  return { session, wide };
}

export async function listAccounts(industry?: string): Promise<AccountListItem[]> {
  const { session, wide } = await scope();
  const accounts = await db.account.findMany({
    where: {
      ...(wide ? {} : { ownerId: session.user.id }),
      ...(industry ? { industry } : {}),
    },
    orderBy: { name: "asc" },
    include: {
      owner: { select: { name: true } },
      _count: { select: { contacts: true } },
      deals: { select: { stage: true, value: true } },
      activities: { orderBy: { createdAt: "desc" }, take: 1, select: { createdAt: true } },
    },
  });

  return accounts.map((account) => {
    const openDeals = account.deals.filter((d) => d.stage !== "WON" && d.stage !== "LOST");
    return {
      id: account.id,
      name: account.name,
      industry: account.industry,
      website: account.website,
      location: account.location,
      ownerName: account.owner.name,
      ownerId: account.ownerId,
      contactCount: account._count.contacts,
      openDealCount: openDeals.length,
      pipelineValue: openDeals.reduce((sum, d) => sum + d.value, 0),
      lastActivityAt: account.activities[0]?.createdAt.toISOString() ?? null,
    };
  });
}

export async function getAccountDetail(id: string) {
  const { session, wide } = await scope();
  const account = await db.account.findUnique({
    where: { id },
    include: {
      owner: { select: { id: true, name: true, title: true } },
      contacts: { orderBy: [{ isPrimary: "desc" }, { name: "asc" }] },
      deals: {
        orderBy: { nextStepDate: "asc" },
        include: {
          owner: { select: { name: true, title: true } },
          _count: { select: { activities: true } },
        },
      },
      activities: {
        orderBy: { createdAt: "desc" },
        take: 8,
        include: {
          createdBy: { select: { name: true } },
          contact: { select: { name: true } },
          deal: { select: { name: true } },
        },
      },
      tasks: { where: { status: "OPEN" }, orderBy: { dueDate: "asc" }, take: 5 },
    },
  });

  if (!account) return null;
  if (!wide && account.ownerId !== session.user.id) return null;
  return account;
}

export async function getAccountMutateOptions() {
  const { session, wide } = await scope();
  const users = await db.user.findMany({
    where: wide ? { isActive: true } : { id: session.user.id },
    orderBy: { name: "asc" },
    select: { id: true, name: true, title: true, role: true },
  });
  return { users, currentUserId: session.user.id, wide };
}
