"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, MessageSquare, Phone, Users } from "lucide-react";
import { ACTIVITY_TYPES, type ActivityType } from "@/lib/constants";
import { logActivity } from "@/server/actions/activities";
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

const ICONS = { CALL: Phone, MEETING: Users, NOTE: MessageSquare } as const;
const LABELS: Record<ActivityType, string> = { CALL: "Call", MEETING: "Meeting", NOTE: "Note" };

export function ActivityDialog({
  open,
  onOpenChange,
  context,
  title = "Log activity",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  context: { accountId?: string; contactId?: string; dealId?: string; label?: string };
  title?: string;
}) {
  const router = useRouter();
  const [type, setType] = useState<ActivityType>("NOTE");
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (open) {
      setType("NOTE");
      setBody("");
      setError(null);
    }
  }, [open]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const result = await logActivity({ type, body, ...context });
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    toast.success("Activity logged", { description: context.label ? `Against ${context.label}` : undefined });
    onOpenChange(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {context.label ? `Logging against ${context.label}.` : "Capture what was discussed so the next person has context."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <Label>Type</Label>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5">
              {ACTIVITY_TYPES.map((option) => {
                const Icon = ICONS[option];
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setType(option)}
                    aria-pressed={type === option}
                    className={cn(
                      "inline-flex h-10 items-center justify-center gap-2 rounded-[9px] border text-[13px] transition-colors",
                      type === option
                        ? "border-ink bg-ink text-[color:var(--color-background)]"
                        : "border-border bg-background text-muted-foreground hover:bg-muted",
                    )}
                  >
                    <Icon className="size-4" />
                    {LABELS[option]}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="activity-body">Summary</Label>
            <Textarea
              id="activity-body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="What was discussed? Decisions, objections, next steps…"
              autoFocus
            />
          </div>
          {error && (
            <p role="alert" className="rounded-[9px] border border-danger/25 bg-danger-soft px-3 py-2 text-[12.5px] text-danger">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={pending || body.trim().length < 3}>
              {pending && <Loader2 className="size-4 animate-spin" />}
              Log {LABELS[type].toLowerCase()}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
