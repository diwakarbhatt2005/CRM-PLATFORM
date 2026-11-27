import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Chip } from "@/components/ui/chip";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { cn, formatCurrency, formatDateShort } from "@/lib/utils";

type DealRow = {
  id: string;
  name: string;
  accountId: string;
  accountName: string;
  stage: string;
  stageLabel: string;
  value: number;
  currency: string;
  nextStepDate: string;
};

export function RecentDeals({ deals, className }: { deals: DealRow[]; className?: string }) {
  return (
    <Card className={cn("flex flex-col overflow-hidden", className)}>
      <div className="flex items-center justify-between px-5 py-4 sm:px-6">
        <div>
          <h2 className="font-heading text-[19px] font-light tracking-[-0.025em] text-ink">Recent deals</h2>
          <p className="mt-0.5 text-[12px] text-muted-foreground">Latest opportunities added</p>
        </div>
        <Link href="/deals" className="inline-flex items-center gap-1 text-[12.5px] text-muted-foreground hover:text-foreground hover:underline">
          View all <ArrowRight className="size-3.5" />
        </Link>
      </div>

      {deals.length === 0 ? (
        <p className="px-5 pb-8 pt-2 text-center text-[12.5px] text-muted-foreground">No deals yet.</p>
      ) : (
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr>
                <th className="border-b border-border px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.06em] text-faint sm:px-6">Deal</th>
                <th className="border-b border-border px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.06em] text-faint">Stage</th>
                <th className="border-b border-border px-4 py-2.5 text-right text-[11px] font-medium uppercase tracking-[0.06em] text-faint">Value</th>
                <th className="border-b border-border px-5 py-2.5 text-right text-[11px] font-medium uppercase tracking-[0.06em] text-faint sm:px-6">Next step</th>
              </tr>
            </thead>
            <tbody>
              {deals.map((deal) => (
                <tr key={deal.id} className="last:[&>td]:border-b-0 hover:bg-muted/50">
                  <td className="border-b border-border px-5 py-3 sm:px-6">
                    <Link href={`/deals?deal=${deal.id}`} className="flex items-center gap-2.5">
                      <Avatar name={deal.accountName} size="sm" />
                      <span className="min-w-0">
                        <span className="block max-w-[220px] truncate text-[13px] font-medium text-ink">{deal.name}</span>
                        <span className="block max-w-[220px] truncate text-[11.5px] text-muted-foreground">{deal.accountName}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="border-b border-border px-4 py-3">
                    <Chip
                      size="sm"
                      tone={deal.stage === "WON" ? "success" : deal.stage === "LOST" ? "danger" : "muted"}
                    >
                      {deal.stageLabel}
                    </Chip>
                  </td>
                  <td className="nums border-b border-border px-4 py-3 text-right font-mono text-[12px] text-ink">
                    {formatCurrency(deal.value, deal.currency, true)}
                  </td>
                  <td className="border-b border-border px-5 py-3 text-right text-[12px] text-muted-foreground sm:px-6">
                    {formatDateShort(deal.nextStepDate)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
