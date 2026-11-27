import type { Role } from "@/lib/constants";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  title: string | null;
  avatarUrl: string | null;
};

export type ShellData = {
  user: SessionUser;
  counts: { leads: number; deals: number; tasks: number };
};
