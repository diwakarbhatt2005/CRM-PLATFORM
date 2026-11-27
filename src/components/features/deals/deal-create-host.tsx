"use client";

import { useEffect, useState } from "react";
import { DealFormDialog, type DealFormOptions } from "./deal-form-dialog";

export function DealCreateHost({ options }: { options: DealFormOptions }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onNewDeal() {
      setOpen(true);
    }
    window.addEventListener("tcg:new-deal", onNewDeal);
    return () => window.removeEventListener("tcg:new-deal", onNewDeal);
  }, []);

  return <DealFormDialog open={open} onOpenChange={setOpen} options={options} />;
}
