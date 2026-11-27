"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { moveDealStage } from "@/server/actions/deals";
import type { DealCardDTO } from "@/server/deal-dto";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function CloseDealDialog({
  open,
  onOpenChange,
  deal,
  onMoved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  deal: DealCardDTO | null;
  onMoved?: () => void;
}) {
  const router = useRouter();
  const [outcome, setOutcome] = useState<"WON" | "LOST">("WON");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (open) {
      setOutcome("WON");
      setReason("");
      setError(null);
    }
  }, [open]);

  async function submit() {
    if (!deal) return;
    setError(null);
    if (outcome === "LOST" && reason.trim().length < 3) {
      setError("Add a short loss reason — it's required when closing as lost.");
      return;
    }
    setPending(true);
    const result = await moveDealStage(deal.id, outcome, outcome === "LOST" ? reason : undefined);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    toast.success(outcome === "WON" ? "Deal won" : "Deal marked lost", { description: deal.name });
    onOpenChange(false);
    onMoved?.();
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Close deal</DialogTitle>
          <DialogDescription>{deal ? deal.name : "Choose the outcome."}</DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setOutcome("WON")}
            aria-pressed={outcome === "WON"}
            className={cn(
              "flex h-11 items-center justify-center rounded-[10px] border text-[13.5px] font-medium",
              outcome === "WON" ? "border-success bg-success-soft text-success" : "border-border text-muted-foreground hover:bg-muted",
            )}
          >
            Won
          </button>
          <button
            type="button"
            onClick={() => setOutcome("LOST")}
            aria-pressed={outcome === "LOST"}
            className={cn(
              "flex h-11 items-center justify-center rounded-[10px] border text-[13.5px] font-medium",
              outcome === "LOST" ? "border-danger bg-danger-soft text-danger" : "border-border text-muted-foreground hover:bg-muted",
            )}
          >
            Lost
          </button>
        </div>

        {outcome === "LOST" && (
          <div className="space-y-1.5">
            <Label htmlFor="loss-reason">Loss reason</Label>
            <Textarea
              id="loss-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Lost to incumbent on price and integrations."
            />
          </div>
        )}

        {error && <p role="alert" className="text-[12.5px] text-danger">{error}</p>}

        <DialogFooter>
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" variant="primary" onClick={submit} disabled={pending}>
            {pending && <Loader2 className="size-4 animate-spin" />}
            Confirm {outcome === "WON" ? "won" : "lost"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
