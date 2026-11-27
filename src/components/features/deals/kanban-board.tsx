"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { toast } from "sonner";
import { ArrowUpDown, Plus } from "lucide-react";
import { DEAL_COLUMNS, STAGE_LABELS, type Stage } from "@/lib/constants";
import type { DealCardDTO } from "@/server/deal-dto";
import { deleteDeal, moveDealStage } from "@/server/actions/deals";
import { cn } from "@/lib/utils";
import { CountPill } from "@/components/ui/chip";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DealCard } from "./deal-card";
import { DealFormDialog, type DealFormOptions } from "./deal-form-dialog";
import { CloseDealDialog } from "./close-deal-dialog";
import { ActivityDialog } from "@/components/features/activities/activity-dialog";

function Column({
  id,
  label,
  count,
  children,
  onAdd,
}: {
  id: string;
  label: string;
  count: number;
  children: React.ReactNode;
  onAdd?: () => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <section
      className={cn(
        "flex w-[280px] shrink-0 snap-center-always flex-col sm:w-[300px]",
      )}
      aria-label={`${label} column`}
    >
      <header className="mb-3 flex items-center justify-between gap-2 px-0.5">
        <h3 className="font-heading text-[24px] font-light tracking-[-0.03em] text-ink sm:text-[27px]">{label}</h3>
        <div className="flex items-center gap-1.5">
          <CountPill className="nums h-7 border-border-strong px-2 text-[12px]">
            {count} <ArrowUpDown className="size-3 text-faint" />
          </CountPill>
          {onAdd && (
            <button
              type="button"
              onClick={onAdd}
              aria-label={`Add deal in ${label}`}
              className="inline-flex size-7 items-center justify-center rounded-[8px] text-faint hover:bg-muted hover:text-foreground"
            >
              <Plus className="size-4" />
            </button>
          )}
        </div>
      </header>

      <div
        ref={setNodeRef}
        className={cn(
          "flex min-h-[180px] flex-1 flex-col gap-3 rounded-[16px] border border-transparent p-0.5 transition-colors",
          isOver && "border-dashed border-border-strong bg-muted/50",
        )}
      >
        {children}
        {count === 0 && (
          <div className="flex h-[120px] flex-col items-center justify-center rounded-[14px] border border-dashed border-border-strong text-center">
            <p className="text-[12.5px] text-faint">No deals here</p>
            <p className="mt-0.5 text-[11px] text-faint/80">Drop a card to move it</p>
          </div>
        )}
        {count > 0 && isOver && (
          <div className="h-[70px] rounded-[14px] border border-dashed border-border-strong bg-muted/60" aria-hidden />
        )}
      </div>
    </section>
  );
}

export function KanbanBoard({
  initialDeals,
  options,
  focusDealId,
}: {
  initialDeals: DealCardDTO[];
  options: DealFormOptions;
  focusDealId?: string;
}) {
  const router = useRouter();
  const [deals, setDeals] = useState(initialDeals);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [editDeal, setEditDeal] = useState<DealCardDTO | null>(null);
  const [logDeal, setLogDeal] = useState<DealCardDTO | null>(null);
  const [closingDeal, setClosingDeal] = useState<DealCardDTO | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DealCardDTO | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const boardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDeals(initialDeals);
  }, [initialDeals]);

  useEffect(() => {
    function onNewDeal() {
      setCreateOpen(true);
    }
    window.addEventListener("tcg:new-deal", onNewDeal);
    return () => window.removeEventListener("tcg:new-deal", onNewDeal);
  }, []);

  useEffect(() => {
    if (!focusDealId || !boardRef.current) return;
    const node = boardRef.current.querySelector<HTMLElement>(`[data-deal-id="${focusDealId}"]`);
    node?.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
    node?.parentElement?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [focusDealId, deals]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  );

  const grouped = useMemo(() => {
    const map: Record<string, DealCardDTO[]> = {};
    for (const col of DEAL_COLUMNS) map[col.id] = [];
    for (const deal of deals) {
      const col = DEAL_COLUMNS.find((c) => c.stages.includes(deal.stage));
      if (col) map[col.id]!.push(deal);
    }
    return map;
  }, [deals]);

  const activeDeal = activeId ? deals.find((d) => d.id === activeId) ?? null : null;

  function onDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
  }

  async function handleMove(deal: DealCardDTO, stage: Stage) {
    if (deal.stage === stage) return;
    if (stage === "WON" || stage === "LOST") {
      setClosingDeal(deal);
      return;
    }
    await optimisticallyMove(deal, stage);
  }

  async function optimisticallyMove(deal: DealCardDTO, stage: Stage) {
    const previous = deals;
    setDeals((current) =>
      current.map((d) =>
        d.id === deal.id
          ? { ...d, stage, stageEnteredAt: new Date().toISOString(), daysInStage: 0 }
          : d,
      ),
    );
    const result = await moveDealStage(deal.id, stage);
    if (!result.ok) {
      setDeals(previous);
      toast.error(result.error);
      return;
    }
    toast.success(`Moved to ${STAGE_LABELS[stage]}`, { description: deal.name });
    router.refresh();
  }

  function onDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const deal = deals.find((d) => d.id === String(event.active.id));
    const overId = event.over ? String(event.over.id) : null;
    if (!deal || !overId) return;
    const column = DEAL_COLUMNS.find((c) => c.id === overId);
    if (!column) return;
    if (column.kind === "closed") {
      setClosingDeal(deal);
      return;
    }
    const target = column.stages[0];
    if (target) void handleMove(deal, target);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    const result = await deleteDeal(deleteTarget.id);
    setDeleting(false);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    setDeals((current) => current.filter((d) => d.id !== deleteTarget.id));
    toast.success("Deal deleted");
    setDeleteTarget(null);
    router.refresh();
  }

  return (
    <>
      <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd}>
        <div
          ref={boardRef}
          className="flex snap-x-mandatory gap-5 overflow-x-auto px-5 pb-6 pt-1 scrollbar-thin sm:px-8 lg:px-10"
        >
          {DEAL_COLUMNS.map((column) => (
            <Column
              key={column.id}
              id={column.id}
              label={column.label}
              count={grouped[column.id]?.length ?? 0}
              onAdd={column.kind === "open" ? () => setCreateOpen(true) : undefined}
            >
              {grouped[column.id]?.map((deal) => (
                <DealCard
                  key={deal.id}
                  deal={deal}
                  onEdit={setEditDeal}
                  onLog={setLogDeal}
                  onMove={handleMove}
                  onDelete={setDeleteTarget}
                  onOpen={setEditDeal}
                />
              ))}
            </Column>
          ))}
        </div>

        <DragOverlay dropAnimation={{ duration: 180, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }}>
          {activeDeal ? (
            <div className="w-[280px] sm:w-[300px]">
              <DealCard deal={activeDeal} overlay />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <DealFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        options={options}
        presetAccountId={undefined}
      />
      <DealFormDialog
        open={Boolean(editDeal)}
        onOpenChange={(open) => !open && setEditDeal(null)}
        options={options}
        deal={editDeal}
      />
      <ActivityDialog
        open={Boolean(logDeal)}
        onOpenChange={(open) => !open && setLogDeal(null)}
        context={{ dealId: logDeal?.id, label: logDeal ? `${logDeal.name} · ${logDeal.accountName}` : undefined }}
      />
      <CloseDealDialog
        open={Boolean(closingDeal)}
        onOpenChange={(open) => !open && setClosingDeal(null)}
        deal={closingDeal}
      />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete deal?"
        description={deleteTarget ? `“${deleteTarget.name}” will be removed permanently.` : undefined}
        confirmLabel="Delete deal"
        onConfirm={confirmDelete}
        pending={deleting}
      />
    </>
  );
}
