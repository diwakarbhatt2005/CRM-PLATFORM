import { auth } from "@/auth";
import { db } from "@/lib/db";

export type LeadListItem = {
  id: string;
  name: string;
  company: string;
  email: string | null;
  phone: string | null;
  source: string;
  status: string;
  notes: string | null;
  ownerName: string;
  createdAt: string;
};

export async function listLeads(status?: string): Promise<LeadListItem[]> {
  const session = await auth();
  if (!session?.user) throw new Error("UNAUTHENTICATED");
  const wide = session.user.role === "ADMIN" || session.user.role === "MANAGER";

  const leads = await db.lead.findMany({
    where: {
      ...(wide ? {} : { ownerId: session.user.id }),
      ...(status ? { status } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: { owner: { select: { name: true } } },
  });

  return leads.map((lead) => ({
    id: lead.id,
    name: lead.name,
    company: lead.company,
    email: lead.email,
    phone: lead.phone,
    source: lead.source,
    status: lead.status,
    notes: lead.notes,
    ownerName: lead.owner.name,
    createdAt: lead.createdAt.toISOString(),
  }));
}

export async function getLeadCounts() {
  const session = await auth();
  if (!session?.user) throw new Error("UNAUTHENTICATED");
  const wide = session.user.role === "ADMIN" || session.user.role === "MANAGER";
  const groups = await db.lead.groupBy({
    by: ["status"],
    where: wide ? {} : { ownerId: session.user.id },
    _count: { _all: true },
  });
  const counts: Record<string, number> = { ALL: 0, NEW: 0, QUALIFIED: 0, CONVERTED: 0, DISQUALIFIED: 0 };
  for (const group of groups) {
    counts[group.status] = group._count._all;
    counts.ALL = (counts.ALL ?? 0) + group._count._all;
  }
  return counts;
}
