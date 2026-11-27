"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { LEAD_SOURCES } from "@/lib/constants";
import { leadSchema } from "@/lib/validation";
import { createLead } from "@/server/actions/leads";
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
import { FieldHint, Label } from "@/components/ui/label";

export function LeadFormDialog({
  open,
  onOpenChange,
  users,
  currentUserId,
  wide,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  users: { id: string; name: string }[];
  currentUserId: string;
  wide: boolean;
}) {
  const router = useRouter();
  const [values, setValues] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    source: "Inbound",
    ownerId: currentUserId,
    notes: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (open) {
      setValues({ name: "", company: "", email: "", phone: "", source: "Inbound", ownerId: currentUserId, notes: "" });
      setError(null);
    }
  }, [open, currentUserId]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!values.name.trim() || !values.company.trim()) {
      setError("Name and company are required.");
      return;
    }
    if (!values.email.trim() && !values.phone.trim()) {
      setError("Add an email or a phone number so there's a way to reach them.");
      return;
    }
    const parsed = leadSchema.safeParse(values);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the form.");
      return;
    }
    setPending(true);
    const result = await createLead(parsed.data);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    toast.success("Lead added", { description: `${values.name} at ${values.company}` });
    onOpenChange(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a lead</DialogTitle>
          <DialogDescription>Four fields, under a minute. Qualify and convert later.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="lead-name">Name *</Label>
              <Input id="lead-name" value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} placeholder="Aarav Joshi" autoFocus />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lead-company">Company *</Label>
              <Input id="lead-company" value={values.company} onChange={(e) => setValues({ ...values, company: e.target.value })} placeholder="Skyline Aviation" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="lead-email">Email</Label>
              <Input id="lead-email" type="email" value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} placeholder="name@company.com" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lead-phone">Phone</Label>
              <Input id="lead-phone" value={values.phone} onChange={(e) => setValues({ ...values, phone: e.target.value })} placeholder="+91 …" />
            </div>
          </div>
          <FieldHint>Email or phone — at least one is required.</FieldHint>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="lead-source">Source</Label>
              <Select id="lead-source" value={values.source} onChange={(e) => setValues({ ...values, source: e.target.value })}>
                {LEAD_SOURCES.map((source) => (
                  <option key={source} value={source}>{source}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lead-owner">Owner *</Label>
              <Select id="lead-owner" value={values.ownerId} onChange={(e) => setValues({ ...values, ownerId: e.target.value })} disabled={!wide}>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>{user.name}</option>
                ))}
              </Select>
            </div>
          </div>
          {error && <p role="alert" className="text-[12.5px] text-danger">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={pending}>
              {pending && <Loader2 className="size-4 animate-spin" />}
              Add lead
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
