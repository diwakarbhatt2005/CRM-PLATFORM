"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { taskSchema } from "@/lib/validation";
import { createTask } from "@/server/actions/tasks";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input, Select } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function TaskFormDialog({
  open,
  onOpenChange,
  users,
  accounts,
  deals,
  currentUserId,
  wide,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  users: { id: string; name: string }[];
  accounts: { id: string; name: string }[];
  deals: { id: string; name: string; accountId: string }[];
  currentUserId: string;
  wide: boolean;
}) {
  const router = useRouter();
  const [values, setValues] = useState({
    title: "",
    dueDate: new Date().toISOString().slice(0, 10),
    assigneeId: currentUserId,
    accountId: "",
    dealId: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (open) {
      setValues({
        title: "",
        dueDate: new Date().toISOString().slice(0, 10),
        assigneeId: currentUserId,
        accountId: "",
        dealId: "",
      });
      setError(null);
    }
  }, [open, currentUserId]);

  const availableDeals = values.accountId
    ? deals.filter((deal) => deal.accountId === values.accountId)
    : deals;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = taskSchema.safeParse(values);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the form.");
      return;
    }
    setPending(true);
    const result = await createTask(parsed.data);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    toast.success("Task created", { description: values.title });
    onOpenChange(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New task</DialogTitle>
          <DialogDescription>Link it to an account or deal so the follow-up has context.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="task-title">Task</Label>
            <Input id="task-title" value={values.title} onChange={(e) => setValues({ ...values, title: e.target.value })} placeholder="e.g. Send ABC Airlines the demo agenda" autoFocus />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="task-due">Due date</Label>
              <Input id="task-due" type="date" value={values.dueDate} onChange={(e) => setValues({ ...values, dueDate: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="task-assignee">Assignee</Label>
              <Select id="task-assignee" value={values.assigneeId} onChange={(e) => setValues({ ...values, assigneeId: e.target.value })} disabled={!wide}>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>{user.name}</option>
                ))}
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="task-account">Account</Label>
              <Select
                id="task-account"
                value={values.accountId}
                onChange={(e) => setValues({ ...values, accountId: e.target.value, dealId: "" })}
              >
                <option value="">No account</option>
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>{account.name}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="task-deal">Deal</Label>
              <Select id="task-deal" value={values.dealId} onChange={(e) => setValues({ ...values, dealId: e.target.value })}>
                <option value="">No deal</option>
                {availableDeals.map((deal) => (
                  <option key={deal.id} value={deal.id}>{deal.name}</option>
                ))}
              </Select>
            </div>
          </div>
          {error && <p role="alert" className="text-[12.5px] text-danger">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={pending}>
              {pending && <Loader2 className="size-4 animate-spin" />}
              Create task
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
