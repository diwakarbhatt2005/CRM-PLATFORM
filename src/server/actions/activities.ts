"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/rbac";
import { activitySchema } from "@/lib/validation";

type Result = { ok: true } | { ok: false; error: string };

export async function logActivity(raw: unknown): Promise<Result> {
  const session = await requireSession();
  const parsed = activitySchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the activity." };
  const data = parsed.data;
  const wide = session.user.role !== "SALESPERSON";

  let accountId = data.accountId || null;
  const contactId = data.contactId || null;
  const dealId = data.dealId || null;

  if (dealId) {
    const deal = await db.deal.findUnique({ where: { id: dealId }, select: { accountId: true, ownerId: true } });
    if (!deal) return { ok: false, error: "That deal no longer exists." };
    if (!wide && deal.ownerId !== session.user.id) return { ok: false, error: "You don't have access to that deal." };
    accountId = accountId ?? deal.accountId;
  }
  if (contactId) {
    const contact = await db.contact.findUnique({
      where: { id: contactId },
      select: { accountId: true, account: { select: { ownerId: true } } },
    });
    if (!contact) return { ok: false, error: "That contact no longer exists." };
    if (!wide && contact.account.ownerId !== session.user.id) return { ok: false, error: "You don't have access to that contact." };
    accountId = accountId ?? contact.accountId;
  }
  if (accountId) {
    const account = await db.account.findUnique({ where: { id: accountId }, select: { ownerId: true } });
    if (!account) return { ok: false, error: "That account no longer exists." };
    if (!wide && account.ownerId !== session.user.id) return { ok: false, error: "You don't have access to that account." };
  }

  await db.activity.create({
    data: {
      type: data.type,
      body: data.body,
      accountId,
      contactId,
      dealId,
      createdById: session.user.id,
    },
  });

  revalidatePath("/");
  revalidatePath("/deals");
  revalidatePath("/accounts");
  if (accountId) revalidatePath(`/accounts/${accountId}`);
  return { ok: true };
}

export async function deleteActivity(id: string): Promise<Result> {
  const session = await requireSession();
  const activity = await db.activity.findUnique({ where: { id }, select: { createdById: true, accountId: true } });
  if (!activity) return { ok: false, error: "Activity not found." };
  const wide = session.user.role !== "SALESPERSON";
  if (!wide && activity.createdById !== session.user.id) return { ok: false, error: "You can only delete your own activities." };
  await db.activity.delete({ where: { id } });
  if (activity.accountId) revalidatePath(`/accounts/${activity.accountId}`);
  revalidatePath("/");
  return { ok: true };
}
