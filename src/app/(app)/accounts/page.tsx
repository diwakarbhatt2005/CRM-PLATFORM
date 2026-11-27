import Link from "next/link";
import { Building2 } from "lucide-react";
import { getAccountMutateOptions, listAccounts } from "@/server/accounts";
import { AccountsHeader, AccountCreateHost } from "@/components/features/accounts/accounts-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Avatar } from "@/components/ui/avatar";
import { Chip } from "@/components/ui/chip";
import { Table, TableScroll, TableShell, Td, Th, Tr } from "@/components/ui/table";
import { formatCurrency, formatDateShort } from "@/lib/utils";

export const metadata = { title: "Accounts" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AccountsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const industry = Array.isArray(params.industry) ? params.industry[0] : params.industry;

  const [accounts, options] = await Promise.all([
    listAccounts(industry),
    getAccountMutateOptions(),
  ]);

  return (
    <div className="min-h-dvh">
      <div className="border-b border-border bg-band pb-1">
        <AccountsHeader industry={industry} />
      </div>

      <div className="px-5 py-6 sm:px-8 lg:px-10">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h1 className="font-heading text-[26px] font-light tracking-[-0.03em] text-ink">Accounts</h1>
            <p className="mt-0.5 text-[12.5px] text-muted-foreground">
              {accounts.length} {accounts.length === 1 ? "company" : "companies"}
              {industry ? ` · ${industry}` : ""}
            </p>
          </div>
        </div>

        {accounts.length === 0 ? (
          <EmptyState
            icon={<Building2 className="size-5" />}
            title="No accounts yet"
            description="Add your first company, then add its people and deals."
            action={
              <span className="text-[12.5px] text-muted-foreground">Use “Add account” above to start.</span>
            }
          />
        ) : (
          <TableShell>
            <TableScroll>
              <Table>
                <thead>
                  <tr>
                    <Th>Company</Th>
                    <Th>Industry</Th>
                    <Th className="text-right">Contacts</Th>
                    <Th className="text-right">Open deals</Th>
                    <Th className="text-right">Pipeline</Th>
                    <Th>Owner</Th>
                    <Th>Last activity</Th>
                  </tr>
                </thead>
                <tbody>
                  {accounts.map((account) => (
                    <Tr key={account.id}>
                      <Td>
                        <Link href={`/accounts/${account.id}`} className="flex items-center gap-3">
                          <Avatar name={account.name} size="sm" />
                          <span className="min-w-0">
                            <span className="block truncate font-medium text-ink">{account.name}</span>
                            <span className="block truncate text-[11.5px] text-muted-foreground">
                              {account.website ?? account.location ?? "—"}
                            </span>
                          </span>
                        </Link>
                      </Td>
                      <Td>
                        <Chip size="sm" tone="muted">{account.industry}</Chip>
                      </Td>
                      <Td className="nums text-right">{account.contactCount}</Td>
                      <Td className="nums text-right">{account.openDealCount}</Td>
                      <Td className="nums text-right font-mono text-[12.5px]">
                        {formatCurrency(account.pipelineValue, "USD", true)}
                      </Td>
                      <Td>
                        <span className="inline-flex items-center gap-2">
                          <Avatar name={account.ownerName} size="xs" />
                          <span className="text-[12.5px]">{account.ownerName}</span>
                        </span>
                      </Td>
                      <Td className="text-[12.5px] text-muted-foreground">
                        {account.lastActivityAt ? formatDateShort(account.lastActivityAt) : "No activity"}
                      </Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </TableScroll>
          </TableShell>
        )}
      </div>

      <AccountCreateHost
        users={options.users}
        currentUserId={options.currentUserId}
        wide={options.wide}
      />
    </div>
  );
}
