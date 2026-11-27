"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { INDUSTRIES, type Industry } from "@/lib/constants";
import { accountSchema } from "@/lib/validation";
import { createAccount, updateAccount } from "@/server/actions/accounts";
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

export type AccountFormValues = {
  name: string;
  industry: Industry;
  website: string;
  location: string;
  ownerId: string;
};

export function AccountFormDialog({
  open,
  onOpenChange,
  users,
  currentUserId,
  wide,
  account,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  users: { id: string; name: string; title: string | null }[];
  currentUserId: string;
  wide: boolean;
  account?: { id: string; name: string; industry: string; website: string | null; location: string | null; ownerId: string } | null;
}) {
  const router = useRouter();
  const [values, setValues] = useState<AccountFormValues>({
    name: "",
    industry: "Aviation",
    website: "",
    location: "",
    ownerId: currentUserId,
  });
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (account) {
      setValues({
        name: account.name,
        industry: account.industry as Industry,
        website: account.website ?? "",
        location: account.location ?? "",
        ownerId: account.ownerId,
      });
    } else {
      setValues({ name: "", industry: "Aviation", website: "", location: "", ownerId: currentUserId });
    }
  }, [open, account, currentUserId]);

  function set<K extends keyof AccountFormValues>(key: K, value: AccountFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = accountSchema.safeParse(values);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the form.");
      return;
    }
    setPending(true);
    const result = account
      ? await updateAccount(account.id, parsed.data)
      : await createAccount(parsed.data);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    toast.success(account ? "Account updated" : "Account created", { description: parsed.data.name });
    onOpenChange(false);
    router.refresh();
    if (!account && "id" in result && result.id) router.push(`/accounts/${result.id}`);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{account ? "Edit account" : "Add account"}</DialogTitle>
          <DialogDescription>The company record that contacts, deals and activity hang off.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="account-name">Company name</Label>
            <Input id="account-name" value={values.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. ABC Airlines" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="account-industry">Industry</Label>
              <Select id="account-industry" value={values.industry} onChange={(e) => set("industry", e.target.value as Industry)}>
                {INDUSTRIES.map((industry) => (
                  <option key={industry} value={industry}>{industry}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="account-location">Location</Label>
              <Input id="account-location" value={values.location} onChange={(e) => set("location", e.target.value)} placeholder="City, country" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="account-website">Website</Label>
            <Input id="account-website" value={values.website} onChange={(e) => set("website", e.target.value)} placeholder="company.com" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="account-owner">Owner</Label>
            <Select id="account-owner" value={values.ownerId} onChange={(e) => set("ownerId", e.target.value)} disabled={!wide}>
              {users.map((user) => (
                <option key={user.id} value={user.id}>{user.name}</option>
              ))}
            </Select>
          </div>
          {error && <p role="alert" className="text-[12.5px] text-danger">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={pending}>
              {pending && <Loader2 className="size-4 animate-spin" />}
              {account ? "Save changes" : "Create account"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
