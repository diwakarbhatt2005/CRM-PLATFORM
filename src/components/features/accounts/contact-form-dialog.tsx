"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { DEAL_ROLES, DEAL_ROLE_LABELS, type DealRole } from "@/lib/constants";
import { contactSchema } from "@/lib/validation";
import { createContact } from "@/server/actions/accounts";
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

export function ContactFormDialog({
  open,
  onOpenChange,
  accountId,
  accountName,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accountId: string;
  accountName?: string;
}) {
  const router = useRouter();
  const [values, setValues] = useState({
    name: "",
    title: "",
    email: "",
    phone: "",
    dealRole: "DECISION_MAKER" as DealRole,
    isPrimary: false,
  });
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (open) {
      setValues({ name: "", title: "", email: "", phone: "", dealRole: "DECISION_MAKER", isPrimary: false });
      setError(null);
    }
  }, [open]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = contactSchema.safeParse({ ...values, accountId });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the form.");
      return;
    }
    setPending(true);
    const result = await createContact(parsed.data);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    toast.success("Contact added", { description: values.name });
    onOpenChange(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add contact</DialogTitle>
          <DialogDescription>
            {accountName ? `Adding a person at ${accountName}.` : "Add a person and their role in the deal."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="contact-name">Full name</Label>
              <Input id="contact-name" value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} placeholder="Priya Sharma" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="contact-title">Job title</Label>
              <Input id="contact-title" value={values.title} onChange={(e) => setValues({ ...values, title: e.target.value })} placeholder="Chief Digital Officer" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="contact-email">Email</Label>
              <Input id="contact-email" type="email" value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} placeholder="name@company.com" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="contact-phone">Phone</Label>
              <Input id="contact-phone" value={values.phone} onChange={(e) => setValues({ ...values, phone: e.target.value })} placeholder="+91 …" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="contact-role">Role in deal</Label>
            <Select id="contact-role" value={values.dealRole} onChange={(e) => setValues({ ...values, dealRole: e.target.value as DealRole })}>
              {DEAL_ROLES.map((role) => (
                <option key={role} value={role}>{DEAL_ROLE_LABELS[role]}</option>
              ))}
            </Select>
          </div>
          <label className="flex items-center gap-2 text-[13px] text-muted-foreground">
            <input
              type="checkbox"
              checked={values.isPrimary}
              onChange={(e) => setValues({ ...values, isPrimary: e.target.checked })}
              className="size-4 rounded-[4px] accent-[color:var(--color-ink)]"
            />
            Make this the primary contact
          </label>
          {error && <p role="alert" className="text-[12.5px] text-danger">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={pending}>
              {pending && <Loader2 className="size-4 animate-spin" />}
              Add contact
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
