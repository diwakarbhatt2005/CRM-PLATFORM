"use client";

import { useState } from "react";
import { MessageSquare, Pencil, Plus, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AccountFormDialog } from "./account-form-dialog";
import { ContactFormDialog } from "./contact-form-dialog";
import { DealFormDialog, type DealFormOptions } from "@/components/features/deals/deal-form-dialog";
import { ActivityDialog } from "@/components/features/activities/activity-dialog";

export function AccountDetailActions({
  account,
  users,
  wide,
  currentUserId,
  dealOptions,
}: {
  account: {
    id: string;
    name: string;
    industry: string;
    website: string | null;
    location: string | null;
    ownerId: string;
  };
  users: { id: string; name: string; title: string | null }[];
  wide: boolean;
  currentUserId: string;
  dealOptions: DealFormOptions;
}) {
  const [editOpen, setEditOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);
  const [dealOpen, setDealOpen] = useState(false);

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" size="md" onClick={() => setActivityOpen(true)}>
          <MessageSquare className="size-4" /> Log activity
        </Button>
        <Button variant="secondary" size="md" onClick={() => setContactOpen(true)}>
          <UserPlus className="size-4" /> Add contact
        </Button>
        <Button variant="secondary" size="icon" onClick={() => setEditOpen(true)} aria-label="Edit account">
          <Pencil className="size-4" />
        </Button>
        <Button variant="primary" size="md" onClick={() => setDealOpen(true)}>
          <Plus className="size-4" /> New deal
        </Button>
      </div>

      <AccountFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        users={users}
        currentUserId={currentUserId}
        wide={wide}
        account={account}
      />
      <ContactFormDialog
        open={contactOpen}
        onOpenChange={setContactOpen}
        accountId={account.id}
        accountName={account.name}
      />
      <ActivityDialog
        open={activityOpen}
        onOpenChange={setActivityOpen}
        context={{ accountId: account.id, label: account.name }}
      />
      <DealFormDialog
        open={dealOpen}
        onOpenChange={setDealOpen}
        options={dealOptions}
        presetAccountId={account.id}
      />
    </>
  );
}
