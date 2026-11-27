"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/rbac";
import { dealSchema, lossReasonSchema } from "@/lib/validation";
import { STAGES, type Stage } from "@/lib/constants";

type ActionResult = { ok: true } | { ok: false; error: string };

function fail(error: string): ActionResult {
  return { ok: false, error };
}

async function canTouchDeal(dealId: string, userId: string, wide: boolean) {
  const deal = await db.deal.findUnique({ where: { id: dealId }, select: { ownerId: true, accountId: true, stage: true } });
  if (!deal) return null;
  if (!wide && deal.ownerId !== userId) return null;
  return deal;
}

export async function createDeal(raw: unknown): Promise<ActionResult & { id?: string }> {
  const session = await requireSession();
  const parsed = dealSchema.safeParse(raw);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Check the deal details.");
  const data = parsed.data;
  const wide = session.user.role !== "SALESPERSON";

  const account = await db.account.findUnique({ where: { id: data.accountId }, select: { ownerId: true, industry: true } });
  if (!account) return fail("That account no longer exists.");
  if (!wide && account.ownerId !== session.user.id) return fail("You can only create deals for your own accounts.");

  const deal = await db.deal.create({
    data: {
      name: data.name,
      accountId: data.accountId,
      product: data.product,
      industry: data.industry || (account.industry as typeof data.industry),
      value: Math.round(data.value),
      currency: data.currency,
      stage: data.stage,
      nextStep: data.nextStep,
      nextStepDate: new Date(data.nextStepDate),
      stageEnteredAt: new Date(),
      lossReason: data.stage === "LOST" ? data.lossReason || "Unspecified" : null,
      ownerId: wide ? data.ownerId : session.user.id,
    },
  });

  revalidatePath("/");
  revalidatePath("/deals");
  revalidatePath(`/accounts/${data.accountId}`);
  return { ok: true, id: deal.id };
}

export async function updateDeal(id: string, raw: unknown): Promise<ActionResult> {
  const session = await requireSession();
  const wide = session.user.role !== "SALESPERSON";
  const existing = await canTouchDeal(id, session.user.id, wide);
  if (!existing) return fail("Deal not found or you don't have access.");

  const parsed = dealSchema.safeParse(raw);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Check the deal details.");
  const data = parsed.data;

  await db.deal.update({
    where: { id },
    data: {
      name: data.name,
      accountId: data.accountId,
      product: data.product,
      industry: data.industry,
      value: Math.round(data.value),
      currency: data.currency,
      stage: data.stage,
      nextStep: data.nextStep,
      nextStepDate: new Date(data.nextStepDate),
      lossReason: data.stage === "LOST" ? data.lossReason || "Unspecified" : null,
      ownerId: wide ? data.ownerId : existing.ownerId,
      ...(data.stage !== existing.stage ? { stageEnteredAt: new Date() } : {}),
    },
  });

  revalidatePath("/");
  revalidatePath("/deals");
  revalidatePath(`/accounts/${data.accountId}`);
  return { ok: true };
}

export async function moveDealStage(
  id: string,
  stage: Stage,
  lossReason?: string,
): Promise<ActionResult> {
  const session = await requireSession();
  if (!STAGES.includes(stage)) return fail("Unknown stage.");
  const wide = session.user.role !== "SALESPERSON";
  const existing = await canTouchDeal(id, session.user.id, wide);
  if (!existing) return fail("Deal not found or you don't have access.");

  if (stage === "LOST") {
    const reason = lossReasonSchema.safeParse(lossReason ?? "");
    if (!reason.success) return fail("Add a loss reason before closing the deal as lost.");
  }

  await db.deal.update({
    where: { id },
    data: {
      stage,
      stageEnteredAt: new Date(),
      lossReason: stage === "LOST" ? (lossReason ?? "Unspecified") : null,
    },
  });

  revalidatePath("/");
  revalidatePath("/deals");
  revalidatePath(`/accounts/${existing.accountId}`);
  return { ok: true };
}

export async function deleteDeal(id: string): Promise<ActionResult> {
  const session = await requireSession();
  const wide = session.user.role !== "SALESPERSON";
  const existing = await canTouchDeal(id, session.user.id, wide);
  if (!existing) return fail("Deal not found or you don't have access.");

  await db.deal.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/deals");
  revalidatePath(`/accounts/${existing.accountId}`);
  return { ok: true };
}
