"use server";

import { requireSession } from "@/lib/rbac";
import { db } from "@/lib/db";

export type SearchResult = {
  id: string;
  type: "account" | "contact" | "deal" | "lead";
  title: string;
  subtitle: string;
  href: string;
};

export async function globalSearch(query: string): Promise<SearchResult[]> {
  const session = await requireSession();
  const q = query.trim();
  if (q.length < 2) return [];

  const wide = session.user.role === "ADMIN" || session.user.role === "MANAGER";
  const ownerWhere = wide ? {} : { ownerId: session.user.id };

  const [accounts, contacts, deals, leads] = await Promise.all([
    db.account.findMany({
      where: { AND: [{ name: { contains: q } }, ownerWhere] },
      take: 5,
      select: { id: true, name: true, industry: true },
    }),
    db.contact.findMany({
      where: {
        OR: [{ name: { contains: q } }, { email: { contains: q } }],
        ...(wide ? {} : { account: { ownerId: session.user.id } }),
      },
      take: 5,
      select: { id: true, name: true, title: true, accountId: true, account: { select: { name: true } } },
    }),
    db.deal.findMany({
      where: {
        AND: [{ OR: [{ name: { contains: q } }, { account: { name: { contains: q } } }] }, ownerWhere],
      },
      take: 5,
      select: { id: true, name: true, accountId: true, stage: true, account: { select: { name: true } } },
    }),
    db.lead.findMany({
      where: {
        AND: [{ OR: [{ name: { contains: q } }, { company: { contains: q } }, { email: { contains: q } }] }, ownerWhere],
      },
      take: 5,
      select: { id: true, name: true, company: true, status: true },
    }),
  ]);

  return [
    ...accounts.map((a) => ({ id: a.id, type: "account" as const, title: a.name, subtitle: a.industry, href: `/accounts/${a.id}` })),
    ...contacts.map((c) => ({
      id: c.id,
      type: "contact" as const,
      title: c.name,
      subtitle: [c.title, c.account.name].filter(Boolean).join(" · "),
      href: `/accounts/${c.accountId}`,
    })),
    ...deals.map((d) => ({
      id: d.id,
      type: "deal" as const,
      title: d.name,
      subtitle: `${d.account.name} · ${d.stage.toLowerCase()}`,
      href: `/deals?deal=${d.id}`,
    })),
    ...leads.map((l) => ({
      id: l.id,
      type: "lead" as const,
      title: l.name,
      subtitle: `${l.company} · ${l.status.toLowerCase()}`,
      href: `/leads?lead=${l.id}`,
    })),
  ];
}
