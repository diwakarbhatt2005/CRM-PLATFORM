"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowRight, Check, Mail, MoreHorizontal, Phone, X } from "lucide-react";
import type { LeadListItem } from "@/server/leads";
import { setLeadStatus } from "@/server/actions/leads";
import { LEAD_STATUS_LABELS, type LeadStatus } from "@/lib/constants";
import { formatDateShort } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Td, Tr } from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparatorLine,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConvertLeadDialog } from "./convert-lead-dialog";

const STATUS_TONE: Record<string, "accent" | "success" | "muted" | "outline"> = {
  NEW: "accent",
  QUALIFIED: "outline",
  CONVERTED: "success",
  DISQUALIFIED: "muted",
};

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-[10.5px] uppercase tracking-[0.06em] text-faint">{label}</dt>
      <dd className="mt-0.5 truncate text-[13px] text-foreground">{children}</dd>
    </div>
  );
}

export function LeadDetailRow({ lead }: { lead: LeadListItem }) {
  const router = useRouter();
  const [detailOpen, setDetailOpen] = useState(false);
  const [convertOpen, setConvertOpen] = useState(false);
  const [pending, setPending] = useState(false);

  const converted = lead.status === "CONVERTED";

  async function change(status: "QUALIFIED" | "DISQUALIFIED") {
    setPending(true);
    const result = await setLeadStatus(lead.id, status);
    setPending(false);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(status === "QUALIFIED" ? "Lead qualified" : "Lead disqualified");
    setDetailOpen(false);
    router.refresh();
  }

  return (
    <>
      <Tr
        onClick={() => setDetailOpen(true)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setDetailOpen(true);
          }
        }}
        tabIndex={0}
        aria-label={`View lead ${lead.name}`}
        className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ring [&:focus-visible]:bg-muted/60"
      >
        <Td>
          <span className="flex items-center gap-2.5">
            <Avatar name={lead.name} size="sm" />
            <span className="font-medium text-ink">{lead.name}</span>
          </span>
        </Td>
        <Td className="text-muted-foreground">{lead.company}</Td>
        <Td className="text-[12.5px] text-muted-foreground">{lead.email ?? lead.phone ?? "—"}</Td>
        <Td className="text-[12.5px] text-muted-foreground">{lead.source}</Td>
        <Td>
          <Chip size="sm" tone={STATUS_TONE[lead.status] ?? "muted"}>
            {LEAD_STATUS_LABELS[lead.status as LeadStatus] ?? lead.status}
          </Chip>
        </Td>
        <Td className="text-[12.5px]">{lead.ownerName}</Td>
        <Td className="text-[12.5px] text-muted-foreground">{formatDateShort(lead.createdAt)}</Td>
        <Td>
          <div
            className="flex cursor-pointer items-center justify-end gap-1.5"
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => event.stopPropagation()}
          >
            {converted ? (
              <span className="text-[11.5px] text-muted-foreground">Converted</span>
            ) : (
              <>
                {lead.status === "NEW" && (
                  <Button variant="secondary" size="sm" onClick={() => change("QUALIFIED")} disabled={pending}>
                    <Check className="size-3.5" /> Qualify
                  </Button>
                )}
                <Button variant="primary" size="sm" onClick={() => setConvertOpen(true)}>
                  <ArrowRight className="size-3.5" /> Convert
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      aria-label="More lead actions"
                      className="inline-flex size-8 cursor-pointer items-center justify-center rounded-[8px] text-faint hover:bg-muted hover:text-foreground"
                    >
                      <MoreHorizontal className="size-4" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onSelect={() => change("QUALIFIED")}>
                      <Check /> Mark qualified
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => setConvertOpen(true)}>
                      <ArrowRight /> Convert to deal
                    </DropdownMenuItem>
                    <DropdownMenuSeparatorLine />
                    <DropdownMenuItem destructive onSelect={() => change("DISQUALIFIED")}>
                      <X /> Disqualify
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}
          </div>
        </Td>
      </Tr>

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent>
          <DialogHeader>
            <div className="flex items-center gap-3">
              <Avatar name={lead.name} size="xl" />
              <div className="min-w-0 flex-1">
                <DialogTitle>{lead.name}</DialogTitle>
                <DialogDescription>{lead.company}</DialogDescription>
              </div>
              <Chip size="sm" tone={STATUS_TONE[lead.status] ?? "muted"}>
                {LEAD_STATUS_LABELS[lead.status as LeadStatus] ?? lead.status}
              </Chip>
            </div>
          </DialogHeader>

          <dl className="grid grid-cols-2 gap-x-5 gap-y-4">
            <Detail label="Email">
              {lead.email ? (
                <a href={`mailto:${lead.email}`} className="inline-flex items-center gap-1.5 text-accent hover:underline">
                  <Mail className="size-3.5" /> {lead.email}
                </a>
              ) : (
                "—"
              )}
            </Detail>
            <Detail label="Phone">
              {lead.phone ? (
                <a href={`tel:${lead.phone}`} className="inline-flex items-center gap-1.5 hover:underline">
                  <Phone className="size-3.5 text-faint" /> {lead.phone}
                </a>
              ) : (
                "—"
              )}
            </Detail>
            <Detail label="Source">{lead.source}</Detail>
            <Detail label="Owner">{lead.ownerName}</Detail>
            <Detail label="Added">{formatDateShort(lead.createdAt)}</Detail>
            <Detail label="Status">
              {LEAD_STATUS_LABELS[lead.status as LeadStatus] ?? lead.status}
            </Detail>
          </dl>

          {lead.notes && (
            <div className="mt-5 rounded-[10px] border border-border bg-surface px-3 py-2.5">
              <p className="text-[10.5px] uppercase tracking-[0.06em] text-faint">Notes</p>
              <p className="mt-1 text-[13px] leading-relaxed text-foreground">{lead.notes}</p>
            </div>
          )}

          <DialogFooter>
            <Button variant="ghost" onClick={() => setDetailOpen(false)}>
              Close
            </Button>
            {!converted && (
              <>
                <Button variant="secondary" onClick={() => change("DISQUALIFIED")} disabled={pending}>
                  Disqualify
                </Button>
                <Button
                  variant="primary"
                  onClick={() => {
                    setDetailOpen(false);
                    setConvertOpen(true);
                  }}
                >
                  Convert to deal <ArrowRight className="size-4" />
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConvertLeadDialog open={convertOpen} onOpenChange={setConvertOpen} lead={lead} />
    </>
  );
}
