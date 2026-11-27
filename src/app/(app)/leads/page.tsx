import Link from "next/link";
import { Radar } from "lucide-react";
import { getLeadCounts, listLeads } from "@/server/leads";
import { getAccountMutateOptions } from "@/server/accounts";
import { LeadsHeader } from "@/components/features/leads/leads-header";
import { LeadDetailRow } from "@/components/features/leads/lead-detail-row";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, TableScroll, TableShell, Th } from "@/components/ui/table";

export const metadata = { title: "Leads" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const TABS: { value: string; label: string }[] = [
  { value: "", label: "All" },
  { value: "NEW", label: "New" },
  { value: "QUALIFIED", label: "Qualified" },
  { value: "CONVERTED", label: "Converted" },
  { value: "DISQUALIFIED", label: "Disqualified" },
];

export default async function LeadsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const status = (Array.isArray(params.status) ? params.status[0] : params.status) ?? "";

  const [leads, counts, options] = await Promise.all([
    listLeads(status || undefined),
    getLeadCounts(),
    getAccountMutateOptions(),
  ]);

  return (
    <div className="min-h-dvh">
      <div className="sticky top-0 z-30 border-b border-border bg-band/95 pb-1 backdrop-blur-md">
        <LeadsHeader users={options.users} currentUserId={options.currentUserId} wide={options.wide} />
      </div>

      <div className="px-5 py-6 sm:px-8 lg:px-10">
        <div className="mb-4">
          <h1 className="font-heading text-[26px] font-light tracking-[-0.03em] text-ink">Leads</h1>
        </div>

        <div className="mb-4 flex flex-wrap gap-1.5">
          {TABS.map((tab) => {
            const active = status === tab.value;
            const count = counts[tab.value || "ALL"] ?? 0;
            const href = tab.value ? `/leads?status=${tab.value}` : "/leads";
            return (
              <Link
                key={tab.value || "ALL"}
                href={href}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] bg-accent px-3 text-[12.5px] font-medium text-white"
                    : "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] border border-border bg-background px-3 text-[12.5px] text-muted-foreground hover:bg-muted"
                }
              >
                {tab.label}
                <span className={active ? "nums text-white/70" : "nums text-faint"}>{count}</span>
              </Link>
            );
          })}
        </div>

        {leads.length === 0 ? (
          <EmptyState
            icon={<Radar className="size-5" />}
            title={status ? `No ${status.toLowerCase()} leads` : "No leads yet"}
          />
        ) : (
          <TableShell>
            <TableScroll>
              <Table>
                <thead>
                  <tr>
                    <Th>Lead</Th>
                    <Th>Company</Th>
                    <Th>Contact</Th>
                    <Th>Source</Th>
                    <Th>Status</Th>
                    <Th>Owner</Th>
                    <Th>Added</Th>
                    <Th className="text-right">Actions</Th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map((lead) => (
                    <LeadDetailRow key={lead.id} lead={lead} />
                  ))}
                </tbody>
              </Table>
            </TableScroll>
          </TableShell>
        )}
      </div>
    </div>
  );
}
