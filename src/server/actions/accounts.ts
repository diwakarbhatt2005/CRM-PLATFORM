"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/rbac";
import { accountSchema, contactSchema } from "@/lib/validation";

type Result = { ok: true } | { ok: false; error: string };

export async function createAccount(raw: unknown): Promise<Result & { id?: string }> {
  const session = await requireSession();
  const parsed = accountSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the account." };
  const data = parsed.data;
  const wide = session.user.role !== "SALESPERSON";

  const account = await db.account.create({
    data: {
      name: data.name,
      industry: data.industry,
      website: data.website || null,
      location: data.location || null,
      ownerId: wide ? data.ownerId : session.user.id,
    },
  });

  revalidatePath("/accounts");
  revalidatePath("/");
  return { ok: true, id: account.id };
}

export async function createContact(raw: unknown): Promise<Result> {
  await requireSession();
  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the contact." };
  const data = parsed.data;

  const account = await db.account.findUnique({ where: { id: data.accountId }, select: { id: true } });
  if (!account) return { ok: false, error: "Account not found." };

  if (data.isPrimary) {
    await db.contact.updateMany({ where: { accountId: data.accountId }, data: { isPrimary: false } });
  }

  await db.contact.create({
    data: {
      accountId: data.accountId,
      name: data.name,
      title: data.title || null,
      email: data.email || null,
      phone: data.phone || null,
      dealRole: data.dealRole,
      isPrimary: data.isPrimary ?? false,
    },
  });

  revalidatePath(`/accounts/${data.accountId}`);
  revalidatePath("/accounts");
  return { ok: true };
}

export async function updateAccount(
  id: string,
  raw: unknown,
): Promise<Result> {
  const session = await requireSession();
  const parsed = accountSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the account." };
  const existing = await db.account.findUnique({ where: { id }, select: { ownerId: true } });
  if (!existing) return { ok: false, error: "Account not found." };
  const wide = session.user.role !== "SALESPERSON";
  if (!wide && existing.ownerId !== session.user.id) return { ok: false, error: "You don't have access to that account." };

  const data = parsed.data;
  await db.account.update({
    where: { id },
    data: {
      name: data.name,
      industry: data.industry,
      website: data.website || null,
      location: data.location || null,
      ownerId: wide ? data.ownerId : existing.ownerId,
    },
  });
  revalidatePath(`/accounts/${id}`);
  revalidatePath("/accounts");
  return { ok: true };
}
