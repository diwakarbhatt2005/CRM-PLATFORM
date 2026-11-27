import { auth } from "@/auth";
import { db } from "@/lib/db";
import { STAGE_LABELS, STALE_STAGE_DAYS } from "@/lib/constants";
import { formatCurrency, formatDateShort } from "@/lib/utils";

function mondayOf(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? 6 : day - 1;
  d.setDate(d.getDate() - diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export type AttentionItem = {
  id: string;
  kind: "deal" | "task";
  title: string;
  subtitle: string;
  href: string;
  severity: "danger" | "warning";
};

export type ActivityWeek = {
  label: string;
  call: number;
  meeting: number;
  note: number;
};

const WEEKS = 12;

export async function getDashboardData() {
  const session = await auth();
  if (!session?.user) throw new Error("UNAUTHENTICATED");
  const wide = session.user.role === "ADMIN" || session.user.role === "MANAGER";
  const ownerWhere = wide ? {} : { ownerId: session.user.id };
  const now = new Date();
  const staleBefore = new Date(now.getTime() - STALE_STAGE_DAYS * 86_400_000);
  const seriesStart = new Date(mondayOf(now).getTime() - (WEEKS - 1) * 7 * 86_400_000);

  const [
    openAgg,
    wonCount,
    lostCount,
    overdueTaskCount,
    activityLog,
    industryGroups,
    attentionDeals,
    attentionTasks,
    recentDeals,
  ] = await Promise.all([
    db.deal.aggregate({
      where: { stage: { notIn: ["WON", "LOST"] }, ...ownerWhere },
      _count: { _all: true },
      _sum: { value: true },
    }),
    db.deal.count({ where: { stage: "WON", ...ownerWhere } }),
    db.deal.count({ where: { stage: "LOST", ...ownerWhere } }),
    db.task.count({
      where: {
        status: "OPEN",
        dueDate: { lt: new Date(now.getFullYear(), now.getMonth(), now.getDate()) },
        ...(wide ? {} : { assigneeId: session.user.id }),
      },
    }),
    db.activity.findMany({
      where: { createdAt: { gte: seriesStart }, ...(wide ? {} : { createdById: session.user.id }) },
      select: { type: true, createdAt: true },
    }),
    db.deal.groupBy({
      by: ["industry"],
      where: { stage: { notIn: ["WON", "LOST"] }, ...ownerWhere },
      _sum: { value: true },
      _count: { _all: true },
    }),
    db.deal.findMany({
      where: {
        stage: { notIn: ["WON", "LOST"] },
        ...ownerWhere,
        OR: [{ nextStepDate: { lt: now } }, { stageEnteredAt: { lt: staleBefore } }],
      },
      orderBy: { nextStepDate: "asc" },
      take: 5,
      select: { id: true, name: true, stage: true, nextStepDate: true, stageEnteredAt: true, account: { select: { name: true } } },
    }),
    db.task.findMany({
      where: { status: "OPEN", dueDate: { lt: now }, ...(wide ? {} : { assigneeId: session.user.id }) },
      orderBy: { dueDate: "asc" },
      take: 3,
      select: { id: true, title: true, dueDate: true, account: { select: { name: true } } },
    }),
    db.deal.findMany({
      where: ownerWhere,
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { account: { select: { id: true, name: true } }, owner: { select: { name: true } } },
    }),
  ]);

  // 12-week activity series (real activity volume, not fabricated).
  const buckets: ActivityWeek[] = Array.from({ length: WEEKS }, (_, i) => {
    const start = new Date(seriesStart.getTime() + i * 7 * 86_400_000);
    return { label: formatDateShort(start), call: 0, meeting: 0, note: 0 };
  });
  for (const activity of activityLog) {
    const index = Math.floor((mondayOf(activity.createdAt).getTime() - seriesStart.getTime()) / (7 * 86_400_000));
    const bucket = buckets[index];
    if (!bucket) continue;
    if (activity.type === "CALL") bucket.call += 1;
    else if (activity.type === "MEETING") bucket.meeting += 1;
    else bucket.note += 1;
  }

  const totalClosed = wonCount + lostCount;
  const winRate = totalClosed === 0 ? 0 : Math.round((wonCount / totalClosed) * 100);

  const pipelineByIndustry = industryGroups
    .map((group) => ({
      industry: group.industry,
      value: group._sum.value ?? 0,
      count: group._count._all,
    }))
    .sort((a, b) => b.value - a.value);

  const days = (d: Date) => Math.round((now.getTime() - d.getTime()) / 86_400_000);

  const attention: AttentionItem[] = [
    ...attentionDeals.map((deal) => {
      const overdue = deal.nextStepDate < now;
      return {
        id: deal.id,
        kind: "deal" as const,
        title: deal.name,
        subtitle: `${deal.account.name} · ${overdue ? "next step overdue" : `no movement for ${days(deal.stageEnteredAt)} days`}`,
        href: `/deals?deal=${deal.id}`,
        severity: (overdue ? "danger" : "warning") as "danger" | "warning",
      };
    }),
    ...attentionTasks.map((task) => ({
      id: task.id,
      kind: "task" as const,
      title: task.title,
      subtitle: `${task.account?.name ?? "No account"} · ${Math.abs(days(task.dueDate))} days overdue`,
      href: "/tasks",
      severity: "danger" as const,
    })),
  ].slice(0, 5);

  return {
    kpis: {
      openDeals: openAgg._count._all,
      pipelineValue: openAgg._sum.value ?? 0,
      pipelineLabel: formatCurrency(openAgg._sum.value ?? 0, "USD", true),
      winRate,
      wonCount,
      lostCount,
      overdueTasks: overdueTaskCount,
    },
    activitySeries: buckets,
    pipelineByIndustry,
    attention,
    recentDeals: recentDeals.map((deal) => ({
      id: deal.id,
      name: deal.name,
      accountId: deal.account.id,
      accountName: deal.account.name,
      ownerName: deal.owner.name,
      stage: deal.stage,
      stageLabel: STAGE_LABELS[deal.stage as keyof typeof STAGE_LABELS] ?? deal.stage,
      value: deal.value,
      currency: deal.currency,
      nextStepDate: deal.nextStepDate.toISOString(),
    })),
    wide,
  };
}
