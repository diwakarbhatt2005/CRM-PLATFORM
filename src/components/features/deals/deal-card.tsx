"use client";

import { useDraggable } from "@dnd-kit/core";
import {
  CalendarDays,
  GripVertical,
  Mail,
  MessageSquare,
  MoreHorizontal,
  Globe,
  Pencil,
  Phone,
  Trash2,
  UserRound,
  Users,
} from "lucide-react";
import type { Stage } from "@/lib/constants";
import { STAGE_LABELS } from "@/lib/constants";
import type { DealCardDTO } from "@/server/deal-dto";
import { cn, formatCurrency, formatDateShort, isOverdue } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparatorLine,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const MOVE_STAGES: Stage[] = ["QUALIFY", "DISCOVERY", "DEMO", "PROPOSAL", "NEGOTIATION", "WON", "LOST"];

export function DealCard({
  deal,
  onEdit,
  onLog,
  onMove,
  onDelete,
  onOpen,
  overlay = false,
}: {
  deal: DealCardDTO;
  onEdit?: (deal: DealCardDTO) => void;
  onLog?: (deal: DealCardDTO) => void;
  onMove?: (deal: DealCardDTO, stage: Stage) => void;
  onDelete?: (deal: DealCardDTO) => void;
  onOpen?: (deal: DealCardDTO) => void;
  overlay?: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: deal.id,
    data: { stage: deal.stage },
    disabled: overlay,
  });

  const closed = deal.stage === "WON" || deal.stage === "LOST";
  const won = deal.stage === "WON";
  const stale = deal.daysInStage >= 14;
  const veryStale = deal.daysInStage >= 21;
  const overdue = isOverdue(deal.nextStepDate);

  return (
    <div
      ref={overlay ? undefined : setNodeRef}
      {...(overlay ? {} : attributes)}
      {...(overlay ? {} : listeners)}
      style={transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined}
      className={cn(
        "touch-none",
        isDragging && "opacity-30",
        !overlay && "cursor-grab active:cursor-grabbing",
      )}
    >
      <article
        data-deal-id={deal.id}
        onDoubleClick={() => onOpen?.(deal)}
        tabIndex={0}
        aria-label={`${deal.accountName} — ${deal.name}`}
        className={cn(
          "group relative rounded-[16px] border bg-background p-4 transition-[background-color,border-color,box-shadow,transform] duration-200",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ring",
          closed ? "border-transparent bg-muted" : "border-border",
          "hover:border-ink hover:bg-ink hover:text-[color:var(--color-background)] hover:shadow-[0_14px_34px_-16px_rgba(29,35,101,0.45)]",
          overlay && "rotate-1 border-ink bg-ink text-[color:var(--color-background)] shadow-[0_24px_50px_-18px_rgba(29,35,101,0.5)]",
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            {overlay && <GripVertical className="size-4 shrink-0 opacity-60" />}
            <h4 className="truncate font-heading text-[17px] font-medium tracking-[-0.02em] text-ink group-hover:text-[color:var(--color-background)]">
              {deal.accountName}
            </h4>
          </div>

          {!overlay && (
            <div onPointerDown={(e) => e.stopPropagation()}>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label={`Actions for ${deal.accountName}`}
                    className="-mr-1 -mt-1 inline-flex size-7 shrink-0 items-center justify-center rounded-[8px] text-faint opacity-70 hover:bg-[color:var(--color-background)]/10 hover:opacity-100 group-hover:text-[color:var(--color-background)]"
                  >
                    <MoreHorizontal className="size-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onSelect={() => onEdit?.(deal)}>
                    <Pencil /> Edit deal
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => onLog?.(deal)}>
                    <MessageSquare /> Log activity
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => onOpen?.(deal)}>
                    <UserRound /> View details
                  </DropdownMenuItem>
                  <DropdownMenuSeparatorLine />
                  <DropdownMenuLabel>Move to stage</DropdownMenuLabel>
                  {MOVE_STAGES.map((stage) => (
                    <DropdownMenuItem
                      key={stage}
                      disabled={stage === deal.stage}
                      onSelect={() => onMove?.(deal, stage)}
                    >
                      <span className="size-1.5 rounded-full bg-border-strong" />
                      {STAGE_LABELS[stage]}
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparatorLine />
                  <DropdownMenuItem destructive onSelect={() => onDelete?.(deal)}>
                    <Trash2 /> Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </div>

        <p className="mt-1.5 line-clamp-2 text-[13px] leading-snug text-muted-foreground group-hover:text-[color:var(--color-background)]/65">
          {deal.name}
        </p>

        {closed && (
          <span
            className={cn(
              "mt-2 inline-flex items-center gap-1.5 rounded-[7px] px-1.5 py-0.5 text-[11px] font-medium",
              won ? "bg-success-soft text-success group-hover:bg-[color:var(--color-background)]/15 group-hover:text-[#8fe3bd]" : "bg-danger-soft text-danger group-hover:bg-[color:var(--color-background)]/15 group-hover:text-[#f2a59d]",
            )}
          >
            <span className={cn("size-1.5 rounded-full", won ? "bg-success" : "bg-danger")} />
            {won ? "Won" : "Lost"}
          </span>
        )}

        <div className="mt-3 flex items-center gap-2">
          <span className="nums font-mono text-[12.5px] text-ink group-hover:text-[color:var(--color-background)]">
            {formatCurrency(deal.value, deal.currency, true)}
          </span>
          <span className="text-border-strong group-hover:text-[color:var(--color-background)]/30">·</span>
          <span
            className={cn(
              "nums inline-flex items-center gap-1 text-[11.5px]",
              veryStale ? "text-danger" : stale ? "text-warning" : "text-faint",
              "group-hover:text-[color:var(--color-background)]/60",
            )}
            title={`${deal.daysInStage} days in ${deal.stageLabel}`}
          >
            {deal.daysInStage}d in stage
          </span>
          <span className="ml-auto">
            <Avatar name={deal.ownerName} size="xs" />
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-2.5 group-hover:border-[color:var(--color-background)]/15">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-[7px] border px-2 py-1 text-[11.5px]",
              overdue
                ? "border-warning/40 bg-warning-soft text-warning group-hover:border-[color:var(--color-background)]/25 group-hover:bg-[color:var(--color-background)]/10 group-hover:text-[#f2cf9a]"
                : "border-border text-muted-foreground group-hover:border-[color:var(--color-background)]/20 group-hover:text-[color:var(--color-background)]/70",
            )}
          >
            <CalendarDays className="size-3.5" />
            {formatDateShort(deal.nextStepDate)}
          </span>
          <span className="flex items-center gap-2.5 text-[11.5px] text-faint group-hover:text-[color:var(--color-background)]/60">
            <span className="inline-flex items-center gap-1" title={`${deal.activityCount} activities`}>
              <MessageSquare className="size-3.5" /> <span className="nums">{deal.activityCount}</span>
            </span>
            <span className="inline-flex items-center gap-1" title={`${deal.contactCount} contacts`}>
              <Users className="size-3.5" /> <span className="nums">{deal.contactCount}</span>
            </span>
          </span>
        </div>

        <div className="mt-3 hidden space-y-2 border-t border-[color:var(--color-background)]/15 pt-3 group-hover:block group-focus-within:block">
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-[6px] border border-[color:var(--color-background)]/25 px-1.5 py-0.5 text-[10.5px] text-[color:var(--color-background)]/80">
              {deal.industry}
            </span>
            <span className="rounded-[6px] border border-[color:var(--color-background)]/25 px-1.5 py-0.5 text-[10.5px] text-[color:var(--color-background)]/80">
              {deal.product}
            </span>
          </div>
          {deal.accountWebsite && (
            <p className="flex items-center gap-1.5 text-[11.5px] text-[color:var(--color-background)]/60">
              <Globe className="size-3.5" /> {deal.accountWebsite}
            </p>
          )}
          {deal.primaryContactName && (
            <p className="flex items-center gap-1.5 text-[11.5px] text-[color:var(--color-background)]/70">
              <UserRound className="size-3.5" /> {deal.primaryContactName}
              {deal.primaryContactEmail && (
                <span className="flex items-center gap-1 text-[color:var(--color-background)]/45">
                  <Mail className="size-3" /> {deal.primaryContactEmail}
                </span>
              )}
            </p>
          )}
          <p className="flex items-start gap-1.5 text-[11.5px] text-[color:var(--color-background)]/70">
            <Phone className="mt-0.5 size-3.5 shrink-0" /> {deal.nextStep}
          </p>
          <div className="flex items-center gap-2 pt-1">
            <Avatar name={deal.ownerName} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-[11.5px] text-[color:var(--color-background)]/85">{deal.ownerName}</p>
              <p className="truncate text-[10.5px] text-[color:var(--color-background)]/45">
                {deal.ownerTitle ?? "Owner"}
              </p>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
