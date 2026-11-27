import type { DefaultSession } from "next-auth";
import type { Role } from "@/lib/constants";

declare module "next-auth" {
  interface User {
    role: Role;
    title?: string;
    avatarUrl?: string;
  }
  interface Session {
    user: {
      id: string;
      role: Role;
      title?: string | null;
      avatarUrl?: string | null;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: Role;
    title?: string;
    avatarUrl?: string;
  }
}
