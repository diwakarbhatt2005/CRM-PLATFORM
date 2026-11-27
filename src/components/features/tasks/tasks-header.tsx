"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TopBar } from "@/components/features/shell/page-header";
import { TaskFormDialog } from "./task-form-dialog";

export function TasksHeader({
  users,
  accounts,
  deals,
  currentUserId,
  wide,
}: {
  users: { id: string; name: string }[];
  accounts: { id: string; name: string }[];
  deals: { id: string; name: string; accountId: string }[];
  currentUserId: string;
  wide: boolean;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onOpen() {
      setOpen(true);
    }
    window.addEventListener("tcg:new-task", onOpen);
    return () => window.removeEventListener("tcg:new-task", onOpen);
  }, []);

  return (
    <>
      <TopBar
        action={
          <Button variant="primary" size="md" onClick={() => setOpen(true)}>
            <Plus className="size-4" /> New task
          </Button>
        }
      />
      <TaskFormDialog
        open={open}
        onOpenChange={setOpen}
        users={users}
        accounts={accounts}
        deals={deals}
        currentUserId={currentUserId}
        wide={wide}
      />
    </>
  );
}
