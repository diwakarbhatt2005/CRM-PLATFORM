"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TopBar } from "@/components/features/shell/page-header";
import { LeadFormDialog } from "./lead-form-dialog";

export function NewLeadButton() {
  return (
    <Button variant="primary" size="md" onClick={() => window.dispatchEvent(new Event("tcg:new-lead"))}>
      <Plus className="size-4" /> Add lead
    </Button>
  );
}

export function LeadsHeader({
  users,
  currentUserId,
  wide,
}: {
  users: { id: string; name: string }[];
  currentUserId: string;
  wide: boolean;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onOpen() {
      setOpen(true);
    }
    window.addEventListener("tcg:new-lead", onOpen);
    return () => window.removeEventListener("tcg:new-lead", onOpen);
  }, []);

  return (
    <>
      <TopBar action={<NewLeadButton />} />
      <LeadFormDialog
        open={open}
        onOpenChange={setOpen}
        users={users}
        currentUserId={currentUserId}
        wide={wide}
      />
    </>
  );
}
