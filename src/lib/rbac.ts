import { auth } from "@/auth";
import type { Role } from "@/lib/constants";

export class AuthorizationError extends Error {
  constructor(message = "You do not have permission to do this.") {
    super(message);
    this.name = "AuthorizationError";
  }
}

export async function requireSession() {
  const session = await auth();
  if (!session?.user?.id) throw new AuthorizationError("Please sign in to continue.");
  return session;
}

export function hasRole(role: Role, allowed: Role[]): boolean {
  return allowed.includes(role);
}

export async function requireRole(allowed: Role[]) {
  const session = await requireSession();
  if (!hasRole(session.user.role, allowed)) {
    throw new AuthorizationError();
  }
  return session;
}

/**
 * Managers see their whole team, admins see everything, salespeople see their own records.
 * Returns a Prisma where-fragment for owner-scoped models.
 */
export async function ownerScope(): Promise<{ ownerId?: string }> {
  const session = await requireSession();
  if (session.user.role === "ADMIN" || session.user.role === "MANAGER") return {};
  return { ownerId: session.user.id };
}

export async function canSeeOwner(ownerId: string): Promise<boolean> {
  const session = await requireSession();
  if (session.user.role === "ADMIN" || session.user.role === "MANAGER") return true;
  return session.user.id === ownerId;
}
