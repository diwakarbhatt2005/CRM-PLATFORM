"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowRight, Loader2 } from "lucide-react";
import { ALL_PRODUCTS, INDUSTRIES, type Industry, type Product } from "@/lib/constants";
import { convertLeadSchema } from "@/lib/validation";
import { convertLead } from "@/server/actions/leads";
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

export function ConvertLeadDialog({
  open,
  onOpenChange,
  lead,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lead: { id: string; name: string; company: string } | null;
}) {
  const router = useRouter();
  const [values, setValues] = useState({
    industry: "Aviation" as Industry,
    product: "mcube" as Product,
    value: 150000,
    nextStep: "",
    nextStepDate: "",
    contactTitle: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (open) {
      setError(null);
      setValues({
        industry: "Aviation",
        product: "mcube",
        value: 150000,
        nextStep: "",
        nextStepDate: new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10),
        contactTitle: "",
      });
    }
  }, [open]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!lead) return;
    setError(null);
    const parsed = convertLeadSchema.safeParse({ ...values, leadId: lead.id });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the form.");
      return;
    }
    setPending(true);
    const result = await convertLead(parsed.data);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    toast.success("Lead converted", { description: `${lead.company} is now an account with an open deal.` });
    onOpenChange(false);
    router.refresh();
    if (result.accountId) router.push(`/accounts/${result.accountId}`);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Convert to deal</DialogTitle>
          <DialogDescription>
            Creates an account for {lead?.company ?? "the company"}, a contact for {lead?.name ?? "the lead"}, and an open deal — in one step.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="convert-industry">Industry</Label>
              <Select id="convert-industry" value={values.industry} onChange={(e) => setValues({ ...values, industry: e.target.value as Industry })}>
                {INDUSTRIES.map((industry) => (
                  <option key={industry} value={industry}>{industry}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="convert-product">Product</Label>
              <Select id="convert-product" value={values.product} onChange={(e) => setValues({ ...values, product: e.target.value as Product })}>
                {ALL_PRODUCTS.map((product) => (
                  <option key={product} value={product}>{product}</option>
                ))}
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="convert-value">Deal value (USD)</Label>
              <Input id="convert-value" type="number" min={0} step={1000} className="nums" value={values.value} onChange={(e) => setValues({ ...values, value: Number(e.target.value) })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="convert-title">Contact title</Label>
              <Input id="convert-title" value={values.contactTitle} onChange={(e) => setValues({ ...values, contactTitle: e.target.value })} placeholder="Head of Digital" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="convert-next">Next step</Label>
              <Input id="convert-next" value={values.nextStep} onChange={(e) => setValues({ ...values, nextStep: e.target.value })} placeholder="Discovery call" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="convert-date">Date</Label>
              <Input id="convert-date" type="date" value={values.nextStepDate} onChange={(e) => setValues({ ...values, nextStepDate: e.target.value })} />
            </div>
          </div>
          {error && <p role="alert" className="text-[12.5px] text-danger">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={pending}>
              {pending ? <Loader2 className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}
              Convert lead
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
