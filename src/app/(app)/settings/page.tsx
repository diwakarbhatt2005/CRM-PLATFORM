import { redirect } from "next/navigation";
import { ShieldCheck, UserRound } from "lucide-react";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { ROLE_LABELS, type Role } from "@/lib/constants";
import { TopBar } from "@/components/features/shell/page-header";
import { InviteMemberDialog } from "@/components/features/shell/invite-member-dialog";
import { Avatar } from "@/components/ui/avatar";
import { Chip } from "@/components/ui/chip";
import { Card } from "@/components/ui/card";
import { Table, TableScroll, Td, Th, Tr } from "@/components/ui/table";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const isAdmin = session.user.role === "ADMIN";
  const isManager = session.user.role === "MANAGER";
  if (!isAdmin && !isManager) {
    return (
      <div className="min-h-dvh">
        <div className="border-b border-border bg-band pb-1">
          <TopBar />
        </div>
        <div className="mx-auto max-w-lg px-6 py-20 text-center">
          <span className="mx-auto mb-4 inline-flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <ShieldCheck className="size-5" />
          </span>
          <h1 className="font-heading text-[26px] font-light text-ink">Admins only</h1>
          <p className="mt-2 text-[13px] text-muted-foreground">
            Settings holds user management. Ask an admin if you need a role changed.
          </p>
        </div>
      </div>
    );
  }

  const users = await db.user.findMany({
    orderBy: [{ role: "asc" }, { name: "asc" }],
    select: { id: true, name: true, email: true, role: true, title: true, isActive: true, createdAt: true },
  });

  return (
    <div className="min-h-dvh">
      <div className="border-b border-border bg-band pb-1">
        <TopBar />
      </div>

      <div className="px-5 py-6 sm:px-8 lg:px-10">
        <div className="mb-5">
          <h1 className="font-heading text-[26px] font-light tracking-[-0.03em] text-ink">Settings</h1>
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">Users, roles and what&apos;s coming next for the CRM.</p>
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
              <div>
                <h2 className="font-heading text-[19px] font-light tracking-[-0.02em] text-ink">Users</h2>
                <p className="text-[11.5px] text-muted-foreground">
                  Roles are enforced on the server: salespeople see their own records, managers the team, admins everything.
                </p>
              </div>
              {(isAdmin || isManager) && <InviteMemberDialog />}
            </div>
            <TableScroll>
              <Table>
                <thead>
                  <tr>
                    <Th>Person</Th>
                    <Th>Role</Th>
                    <Th>Status</Th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <Tr key={user.id}>
                      <Td>
                        <span className="flex items-center gap-3">
                          <Avatar name={user.name} size="sm" presence={user.isActive ? "online" : "offline"} />
                          <span className="min-w-0">
                            <span className="block truncate font-medium text-ink">{user.name}</span>
                            <span className="block truncate text-[11.5px] text-muted-foreground">
                              {user.title ?? "—"} · {user.email}
                            </span>
                          </span>
                        </span>
                      </Td>
                      <Td>
                        <Chip size="sm" tone={user.role === "ADMIN" ? "accent" : user.role === "MANAGER" ? "outline" : "muted"}>
                          {ROLE_LABELS[user.role as Role] ?? user.role}
                        </Chip>
                      </Td>
                      <Td>
                        <span className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground">
                          <span className={user.isActive ? "size-1.5 rounded-full bg-success" : "size-1.5 rounded-full bg-faint"} />
                          {user.isActive ? "Active" : "Inactive"}
                        </span>
                      </Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </TableScroll>
          </Card>

          <div className="space-y-5">
            <Card className="p-5">
              <h2 className="font-heading text-[19px] font-light tracking-[-0.02em] text-ink">Demo accounts</h2>
              <p className="mt-1 text-[11.5px] text-muted-foreground">Password for all three: <span className="font-mono">password123</span></p>
              <ul className="mt-3 space-y-2">
                {[
                  { role: "Salesperson", email: "sales@tcgdigital.com", name: "Kavya Iyer" },
                  { role: "Manager", email: "manager@tcgdigital.com", name: "Rohan Kapoor" },
                  { role: "Admin", email: "admin@tcgdigital.com", name: "Ananya Menon" },
                ].map((account) => (
                  <li key={account.email} className="flex items-center justify-between gap-3 rounded-[10px] border border-border px-3 py-2">
                    <span className="flex items-center gap-2">
                      <Avatar name={account.name} size="xs" />
                      <span className="text-[12px] text-foreground">{account.name}</span>
                    </span>
                    <span className="text-right">
                      <span className="block text-[10.5px] uppercase tracking-wide text-faint">{account.role}</span>
                      <span className="block font-mono text-[11px] text-muted-foreground">{account.email}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="p-5">
              <h2 className="flex items-center gap-2 font-heading text-[19px] font-light tracking-[-0.02em] text-ink">
                <UserRound className="size-4 text-muted-foreground" /> Roadmap
              </h2>
              <div className="mt-3 space-y-3 text-[12.5px]">
                <div>
                  <p className="mono-label text-faint">Phase 2</p>
                  <p className="text-muted-foreground">CSV import, RFP tracker, email &amp; calendar sync.</p>
                </div>
                <div>
                  <p className="mono-label text-faint">Phase 3</p>
                  <p className="text-muted-foreground">Approvals, AI deal summaries, forecast bot.</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
