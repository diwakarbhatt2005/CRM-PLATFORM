import { auth } from "@/auth";
import { db } from "@/lib/db";
import type { Stage } from "@/lib/constants";
import { toDealCard, type DealCardDTO } from "./deal-dto";

export type DealFilters = {
  industry?: string;
  product?: string;
  ownerId?: string;
  stage?: string;
  q?: string;
  mine?: boolean;
  sort?: string;
};

async function scopeFor() {
  const session = await auth();
  if (!session?.user) throw new Error("UNAUTHENTICATED");
  const wide = session.user.role === "ADMIN" || session.user.role === "MANAGER";
  return { session, wide };
}

export async function listDeals(filters: DealFilters): Promise<DealCardDTO[]> {
  const { session, wide } = await scopeFor();
  const where = {
    ...(filters.mine || !wide ? { ownerId: session.user.id } : {}),
    ...(filters.ownerId && wide ? { ownerId: filters.ownerId } : {}),
    ...(filters.industry ? { industry: filters.industry } : {}),
    ...(filters.product ? { product: filters.product } : {}),
    ...(filters.stage ? { stage: filters.stage } : {}),
    ...(filters.q
      ? {
          OR: [
            { name: { contains: filters.q } },
            { account: { name: { contains: filters.q } } },
          ],
        }
      : {}),
  };

  const orderBy =
    filters.sort === "value"
      ? ([{ value: "desc" }] as const)
      : filters.sort === "stage"
        ? ([{ stage: "asc" }, { value: "desc" }] as const)
        : ([{ nextStepDate: "asc" }, { createdAt: "desc" }] as const);

  const deals = await db.deal.findMany({
    where,
    orderBy: [...orderBy],
    include: {
      owner: { select: { name: true, title: true } },
      account: {
        select: {
          name: true,
          website: true,
          contacts: { select: { name: true, email: true, isPrimary: true }, orderBy: { isPrimary: "desc" }, take: 3 },
          _count: { select: { contacts: true } },
        },
      },
      _count: { select: { activities: true } },
    },
  });

  return deals.map((deal) => toDealCard(deal));
}

export async function getDeal(id: string): Promise<DealCardDTO | null> {
  const { session, wide } = await scopeFor();
  const deal = await db.deal.findUnique({
    where: { id },
    include: {
      owner: { select: { name: true, title: true } },
      account: {
        select: {
          name: true,
          website: true,
          contacts: { select: { name: true, email: true, isPrimary: true }, orderBy: { isPrimary: "desc" }, take: 3 },
          _count: { select: { contacts: true } },
        },
      },
      _count: { select: { activities: true } },
    },
  });
  if (!deal) return null;
  if (!wide && deal.ownerId !== session.user.id) return null;
  return toDealCard(deal);
}

export async function listDealsByStage(
  stages: Stage[],
  filters: DealFilters,
): Promise<Record<string, DealCardDTO[]>> {
  const deals = await listDeals(filters);
  const grouped: Record<string, DealCardDTO[]> = {};
  for (const stage of stages) grouped[stage] = [];
  for (const deal of deals) {
    if (grouped[deal.stage]) grouped[deal.stage]!.push(deal);
  }
  return grouped;
}

export async function getDealFormOptions() {
  const { session, wide } = await scopeFor();
  const [accounts, users] = await Promise.all([
    db.account.findMany({
      where: wide ? {} : { ownerId: session.user.id },
      orderBy: { name: "asc" },
      select: { id: true, name: true, industry: true, ownerId: true },
    }),
    db.user.findMany({
      where: wide ? { isActive: true } : { id: session.user.id },
      orderBy: { name: "asc" },
      select: { id: true, name: true, role: true, title: true },
    }),
  ]);
  return { accounts, users, currentUserId: session.user.id, wide };
}
