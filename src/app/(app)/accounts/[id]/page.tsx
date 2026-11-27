import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Globe, Mail, MapPin } from "lucide-react";
import { getAccountDetail, getAccountMutateOptions } from "@/server/accounts";
import { getDealFormOptions } from "@/server/deals";
import { DEAL_ROLE_LABELS, STAGE_LABELS, type DealRole, type Stage } from "@/lib/constants";
import { formatCurrency, formatDateShort, isOverdue } from "@/lib/utils";
import { TopBar } from "@/components/features/shell/page-header";
import { AccountDetailActions } from "@/components/features/accounts/account-detail-actions";
import { ActivityTimeline } from "@/components/features/activities/activity-timeline";
import { Avatar } from "@/components/ui/avatar";
import { Chip } from "@/components/ui/chip";
import { Card } from "@/components/ui/card";

export default async function AccountDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [account, options, dealOptions] = await Promise.all([
    getAccountDetail(id),
    getAccountMutateOptions(),
    getDealFormOptions(),
  ]);

  if (!account) notFound();

  const openDeals = account.deals.filter((d) => d.stage !== "WON" && d.stage !== "LOST");
  const pipelineValue = openDeals.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="min-h-dvh bg-surface">
      <section className="sticky top-0 z-30 border-b border-border bg-band/95 backdrop-blur-md">
        <TopBar
          action={
            <AccountDetailActions
              account={{
                id: account.id,
                name: account.name,
                industry: account.industry,
                website: account.website,
                location: account.location,
                ownerId: account.ownerId,
              }}
              users={options.users}
              wide={options.wide}
              currentUserId={options.currentUserId}
              dealOptions={dealOptions}
            />
          }
        />
      </section>

      <div className="border-b border-border bg-band px-5 pb-6 pt-1 sm:px-8 lg:px-10">
        <Link href="/accounts" className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-3.5" /> All accounts
        </Link>
        <h1 className="mt-1.5 font-heading text-[30px] font-light leading-tight tracking-[-0.04em] text-ink sm:text-[34px]">
          {account.name}
        </h1>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px] text-muted-foreground">
          <Chip size="sm" tone="muted">{account.industry}</Chip>
          {account.location && (
            <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5" /> {account.location}</span>
          )}
          {account.website && (
            <span className="inline-flex items-center gap-1.5"><Globe className="size-3.5" /> {account.website}</span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <Avatar name={account.owner.name} size="xs" /> {account.owner.name}
          </span>
        </div>
      </div>

      <div className="grid gap-4 px-4 py-5 sm:px-6 lg:grid-cols-[minmax(0,1fr)_330px] lg:px-8">
        <div className="min-w-0 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Open deals", value: String(openDeals.length) },
              { label: "Pipeline", value: formatCurrency(pipelineValue, "USD", true) },
              { label: "Contacts", value: String(account.contacts.length) },
            ].map((stat) => (
              <Card key={stat.label} className="px-4 py-3.5">
                <p className="nums font-heading text-[24px] font-light leading-none tracking-[-0.04em] text-ink">{stat.value}</p>
                <p className="mt-1.5 text-[11.5px] text-muted-foreground">{stat.label}</p>
              </Card>
            ))}
          </div>

          <Card className="overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4">
              <h2 className="font-heading text-[19px] font-light tracking-[-0.02em] text-ink">Deals</h2>
              <span className="text-[11.5px] text-faint">{account.deals.length} total</span>
            </div>
            {account.deals.length === 0 ? (
              <p className="px-5 pb-6 text-center text-[12.5px] text-muted-foreground">No deals yet.</p>
            ) : (
              <ul className="divide-y divide-border border-t border-border">
                {account.deals.map((deal) => {
                  const overdue = isOverdue(deal.nextStepDate);
                  return (
                    <li key={deal.id}>
                      <Link href={`/deals?deal=${deal.id}`} className="flex items-center gap-3 px-5 py-3.5 hover:bg-muted/50">
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-2">
                            <span className="truncate text-[13.5px] font-medium text-ink">{deal.name}</span>
                            <Chip
                              size="sm"
                              tone={deal.stage === "WON" ? "success" : deal.stage === "LOST" ? "danger" : "muted"}
                            >
                              {STAGE_LABELS[deal.stage as Stage]}
                            </Chip>
                          </span>
                          <span className={overdue ? "text-[11.5px] text-warning" : "text-[11.5px] text-muted-foreground"}>
                            {deal.nextStep} · {formatDateShort(deal.nextStepDate)}
                          </span>
                        </span>
                        <span className="nums hidden shrink-0 font-mono text-[12px] text-ink sm:block">
                          {formatCurrency(deal.value, deal.currency, true)}
                        </span>
                        <ArrowRight className="size-4 shrink-0 text-faint" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="mb-4 font-heading text-[19px] font-light tracking-[-0.02em] text-ink">Activity</h2>
            <ActivityTimeline activities={account.activities} />
          </Card>
        </div>

        <aside className="space-y-4">
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4">
              <h2 className="font-heading text-[19px] font-light tracking-[-0.02em] text-ink">Contacts</h2>
              <span className="text-[11.5px] text-faint">{account.contacts.length}</span>
            </div>
            {account.contacts.length === 0 ? (
              <p className="px-5 pb-6 text-center text-[12.5px] text-muted-foreground">No contacts yet.</p>
            ) : (
              <ul className="divide-y divide-border border-t border-border">
                {account.contacts.map((contact) => (
                  <li key={contact.id} className="flex items-center gap-3 px-5 py-3.5">
                    <Avatar name={contact.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1.5 truncate text-[13px] font-medium text-ink">
                        {contact.name}
                        {contact.isPrimary && <span className="text-[10px] font-normal text-accent">Primary</span>}
                      </p>
                      <p className="truncate text-[11.5px] text-muted-foreground">
                        {contact.title ?? "—"}
                        {contact.dealRole && (
                          <span className="text-faint"> · {DEAL_ROLE_LABELS[contact.dealRole as DealRole]}</span>
                        )}
                      </p>
                    </div>
                    {contact.email && (
                      <a
                        href={`mailto:${contact.email}`}
                        aria-label={`Email ${contact.name}`}
                        title={contact.email}
                        className="inline-flex size-8 shrink-0 items-center justify-center rounded-[8px] text-faint hover:bg-muted hover:text-foreground"
                      >
                        <Mail className="size-3.5" />
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 font-heading text-[19px] font-light tracking-[-0.02em] text-ink">Open tasks</h2>
            {account.tasks.length === 0 ? (
              <p className="text-[12.5px] text-muted-foreground">Nothing outstanding.</p>
            ) : (
              <ul className="space-y-2.5">
                {account.tasks.map((task) => (
                  <li key={task.id} className="flex items-start gap-2">
                    <span className={taskDot(isOverdue(task.dueDate))} aria-hidden />
                    <div className="min-w-0">
                      <p className="text-[12.5px] leading-snug text-foreground">{task.title}</p>
                      <p className={isOverdue(task.dueDate) ? "text-[11px] text-warning" : "text-[11px] text-faint"}>
                        {formatDateShort(task.dueDate)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </aside>
      </div>
    </div>
  );
}

function taskDot(overdue: boolean) {
  return overdue ? "mt-1.5 size-1.5 shrink-0 rounded-full bg-danger" : "mt-1.5 size-1.5 shrink-0 rounded-full bg-border-strong";
}
