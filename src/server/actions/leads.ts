"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/rbac";
import { convertLeadSchema, leadSchema } from "@/lib/validation";

type Result = { ok: true } | { ok: false; error: string };

export async function createLead(raw: unknown): Promise<Result> {
  const session = await requireSession();
  const parsed = leadSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the lead." };
  const data = parsed.data;
  const wide = session.user.role !== "SALESPERSON";

  await db.lead.create({
    data: {
      name: data.name,
      company: data.company,
      email: data.email || null,
      phone: data.phone || null,
      source: data.source,
      notes: data.notes || null,
      ownerId: wide ? data.ownerId : session.user.id,
      status: "NEW",
    },
  });

  revalidatePath("/leads");
  revalidatePath("/");
  return { ok: true };
}

export async function setLeadStatus(
  id: string,
  status: "NEW" | "QUALIFIED" | "DISQUALIFIED",
): Promise<Result> {
  const session = await requireSession();
  const lead = await db.lead.findUnique({ where: { id }, select: { ownerId: true, status: true } });
  if (!lead) return { ok: false, error: "Lead not found." };
  const wide = session.user.role !== "SALESPERSON";
  if (!wide && lead.ownerId !== session.user.id) return { ok: false, error: "That lead isn't yours." };
  if (lead.status === "CONVERTED") return { ok: false, error: "Converted leads can't be changed." };

  await db.lead.update({ where: { id }, data: { status } });
  revalidatePath("/leads");
  revalidatePath("/");
  return { ok: true };
}

export async function convertLead(raw: unknown): Promise<Result & { accountId?: string }> {
  const session = await requireSession();
  const parsed = convertLeadSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the conversion." };
  const data = parsed.data;

  const lead = await db.lead.findUnique({ where: { id: data.leadId } });
  if (!lead) return { ok: false, error: "Lead not found." };
  const wide = session.user.role !== "SALESPERSON";
  if (!wide && lead.ownerId !== session.user.id) return { ok: false, error: "That lead isn't yours." };
  if (lead.status === "CONVERTED") return { ok: false, error: "This lead has already been converted." };

  const result = await db.$transaction(async (tx) => {
    const account = await tx.account.create({
      data: {
        name: lead.company,
        industry: data.industry,
        website: lead.email ? lead.email.split("@")[1] ?? null : null,
        ownerId: lead.ownerId,
      },
    });

    await tx.contact.create({
      data: {
        accountId: account.id,
        name: lead.name,
        email: lead.email,
        phone: lead.phone,
        title: data.contactTitle || null,
        dealRole: "DECISION_MAKER",
        isPrimary: true,
      },
    });

    await tx.deal.create({
      data: {
        name: `${data.product} evaluation`,
        accountId: account.id,
        product: data.product,
        industry: data.industry,
        value: Math.round(data.value),
        stage: "QUALIFY",
        nextStep: data.nextStep,
        nextStepDate: new Date(data.nextStepDate),
        stageEnteredAt: new Date(),
        ownerId: lead.ownerId,
      },
    });

    await tx.activity.create({
      data: {
        type: "NOTE",
        body: `Lead converted from ${lead.source}. Created account, contact and deal.`,
        accountId: account.id,
        createdById: session.user.id,
      },
    });

    await tx.lead.update({
      where: { id: lead.id },
      data: { status: "CONVERTED", convertedAccountId: account.id },
    });

    return account;
  });

  revalidatePath("/leads");
  revalidatePath("/accounts");
  revalidatePath("/deals");
  revalidatePath("/");
  return { ok: true, accountId: result.id };
}
