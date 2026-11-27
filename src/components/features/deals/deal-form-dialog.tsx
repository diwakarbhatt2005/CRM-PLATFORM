"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { ALL_PRODUCTS, INDUSTRIES, STAGES, STAGE_LABELS, type Industry, type Product, type Stage } from "@/lib/constants";
import { dealSchema } from "@/lib/validation";
import { createDeal, updateDeal } from "@/server/actions/deals";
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
import { Input, Select, Textarea } from "@/components/ui/input";
import { FieldError, Label } from "@/components/ui/label";

export type DealFormOptions = {
  accounts: { id: string; name: string; industry: string; ownerId: string }[];
  users: { id: string; name: string; role: string; title: string | null }[];
  currentUserId: string;
  wide: boolean;
};

type DealFormValues = {
  name: string;
  accountId: string;
  product: Product;
  industry: Industry;
  value: number;
  stage: Stage;
  nextStep: string;
  nextStepDate: string;
  ownerId: string;
  lossReason: string;
};

function toDateInput(value?: string) {
  const date = value ? new Date(value) : new Date(Date.now() + 7 * 86_400_000);
  return date.toISOString().slice(0, 10);
}

export function DealFormDialog({
  open,
  onOpenChange,
  options,
  deal,
  presetAccountId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  options: DealFormOptions;
  deal?: DealCardDTO | null;
  presetAccountId?: string;
}) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const form = useForm<DealFormValues>({
    defaultValues: {
      name: "",
      accountId: presetAccountId ?? options.accounts[0]?.id ?? "",
      product: "mcube",
      industry: (options.accounts[0]?.industry as Industry) ?? "Aviation",
      value: 100000,
      stage: "QUALIFY",
      nextStep: "",
      nextStepDate: toDateInput(),
      ownerId: options.currentUserId,
      lossReason: "",
    },
  });

  useEffect(() => {
    if (!open) return;
    setServerError(null);
    if (deal) {
      form.reset({
        name: deal.name,
        accountId: deal.accountId,
        product: deal.product as Product,
        industry: deal.industry as Industry,
        value: deal.value,
        stage: deal.stage,
        nextStep: deal.nextStep,
        nextStepDate: toDateInput(deal.nextStepDate),
        ownerId: deal.ownerId,
        lossReason: deal.lossReason ?? "",
      });
    } else {
      const firstAccount = options.accounts.find((a) => a.id === presetAccountId) ?? options.accounts[0];
      form.reset({
        name: "",
        accountId: firstAccount?.id ?? "",
        product: "mcube",
        industry: (firstAccount?.industry as Industry) ?? "Aviation",
        value: 100000,
        stage: "QUALIFY",
        nextStep: "",
        nextStepDate: toDateInput(),
        ownerId: options.currentUserId,
        lossReason: "",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, deal, presetAccountId]);

  const accountId = form.watch("accountId");
  const stage = form.watch("stage");

  function onAccountChange(id: string) {
    const account = options.accounts.find((a) => a.id === id);
    form.setValue("accountId", id, { shouldValidate: true });
    if (account) form.setValue("industry", account.industry as Industry);
  }

  async function onSubmit(values: DealFormValues) {
    setServerError(null);
    const parsed = dealSchema.safeParse(values);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      setServerError(issue?.message ?? "Check the form.");
      return;
    }
    setPending(true);
    const result = deal
      ? await updateDeal(deal.id, parsed.data)
      : await createDeal(parsed.data);
    setPending(false);
    if (!result.ok) {
      setServerError(result.error);
      return;
    }
    toast.success(deal ? "Deal updated" : "Deal created", {
      description: deal ? values.name : `${values.name} added to the pipeline.`,
    });
    onOpenChange(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{deal ? "Edit deal" : "New deal"}</DialogTitle>
          <DialogDescription>
            Every open deal needs a next step and a date — that&apos;s what keeps the pipeline honest.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="deal-name">Deal name</Label>
            <Input id="deal-name" placeholder="e.g. Crew rostering AI" {...form.register("name")} />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="deal-account">Account</Label>
              <Select
                id="deal-account"
                value={accountId}
                onChange={(e) => onAccountChange(e.target.value)}
              >
                {options.accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.name}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="deal-industry">Industry</Label>
              <Select id="deal-industry" {...form.register("industry")}>
                {INDUSTRIES.map((industry) => (
                  <option key={industry} value={industry}>
                    {industry}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="deal-product">Product</Label>
              <Select id="deal-product" {...form.register("product")}>
                {ALL_PRODUCTS.map((product) => (
                  <option key={product} value={product}>
                    {product}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="deal-value">Value (USD)</Label>
              <Input
                id="deal-value"
                type="number"
                min={0}
                step={1000}
                className="nums"
                {...form.register("value", { valueAsNumber: true })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="deal-stage">Stage</Label>
              <Select id="deal-stage" {...form.register("stage")}>
                {STAGES.map((s) => (
                  <option key={s} value={s}>
                    {STAGE_LABELS[s]}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_170px]">
            <div className="space-y-1.5">
              <Label htmlFor="deal-next-step">Next step</Label>
              <Input
                id="deal-next-step"
                placeholder="e.g. Demo with ops leadership"
                {...form.register("nextStep")}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="deal-next-date">Date</Label>
              <Input id="deal-next-date" type="date" {...form.register("nextStepDate")} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="deal-owner">Owner</Label>
            <Select id="deal-owner" {...form.register("ownerId")} disabled={!options.wide}>
              {options.users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                  {user.title ? ` · ${user.title}` : ""}
                </option>
              ))}
            </Select>
          </div>

          {stage === "LOST" && (
            <div className="space-y-1.5">
              <Label htmlFor="deal-loss">Loss reason</Label>
              <Textarea
                id="deal-loss"
                placeholder="Why did we lose it? Price, incumbent, timing…"
                {...form.register("lossReason")}
              />
              <FieldError>{form.formState.errors.lossReason?.message}</FieldError>
            </div>
          )}

          {serverError && (
            <p role="alert" className="rounded-[9px] border border-danger/25 bg-danger-soft px-3 py-2 text-[12.5px] text-danger">
              {serverError}
            </p>
          )}

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={pending}>
              {pending && <Loader2 className="size-4 animate-spin" />}
              {deal ? "Save changes" : "Create deal"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
