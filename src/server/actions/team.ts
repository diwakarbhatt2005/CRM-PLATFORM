"use server";

import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/rbac";
import { ROLES } from "@/lib/constants";

const inviteSchema = z.object({
  name: z.string().min(2, "Enter a full name."),
  email: z.string().email("Enter a valid work email."),
  title: z.string().optional(),
  role: z.enum(ROLES),
});

export type InviteState = { error?: string; success?: string; tempPassword?: string };

export async function inviteUser(_prev: InviteState, formData: FormData): Promise<InviteState> {
  try {
    await requireRole(["ADMIN", "MANAGER"]);
  } catch {
    return { error: "Only managers and admins can invite teammates." };
  }

  const parsed = inviteSchema.safeParse({
    name: formData.get("name"),
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    title: formData.get("title") || undefined,
    role: formData.get("role"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form." };
  }

  const existing = await db.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) return { error: "A user with that email already exists." };

  const tempPassword = randomBytes(6).toString("base64url");
  await db.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      title: parsed.data.title || null,
      role: parsed.data.role,
      passwordHash: await bcrypt.hash(tempPassword, 10),
    },
  });

  revalidatePath("/", "layout");
  return {
    success: `${parsed.data.name} added. Temporary password: ${tempPassword}`,
    tempPassword,
  };
}
