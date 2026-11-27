"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Building2, Filter, Plus } from "lucide-react";
import { INDUSTRIES } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { TopBar, ToolbarButton } from "@/components/features/shell/page-header";
import { AccountFormDialog } from "./account-form-dialog";

export function NewAccountButton() {
  return (
    <Button variant="primary" size="md" onClick={() => window.dispatchEvent(new Event("tcg:new-account"))}>
      <Plus className="size-4" /> Add account
    </Button>
  );
}

export function AccountsHeader({ industry }: { industry?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function setIndustry(value: string | undefined) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set("industry", value);
    else params.delete("industry");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname);
  }

  return (
    <TopBar
      center={
        <Popover>
          <PopoverTrigger asChild>
            <ToolbarButton icon={Filter} active={Boolean(industry)}>
              {industry ?? "Industry"}
            </ToolbarButton>
          </PopoverTrigger>
          <PopoverContent className="w-[240px]">
            <div className="space-y-2">
              <p className="mono-label text-faint">Filter by industry</p>
              <Select value={industry ?? ""} onChange={(e) => setIndustry(e.target.value || undefined)} aria-label="Industry">
                <option value="">All industries</option>
                {INDUSTRIES.map((value) => (
                  <option key={value} value={value}>{value}</option>
                ))}
              </Select>
              <Button variant="ghost" size="sm" className="w-full justify-center" onClick={() => setIndustry(undefined)}>
                Clear
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      }
      action={<NewAccountButton />}
    />
  );
}

export function AccountCreateHost({
  users,
  currentUserId,
  wide,
}: {
  users: { id: string; name: string; title: string | null }[];
  currentUserId: string;
  wide: boolean;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onOpen() {
      setOpen(true);
    }
    window.addEventListener("tcg:new-account", onOpen);
    return () => window.removeEventListener("tcg:new-account", onOpen);
  }, []);

  return (
    <AccountFormDialog
      open={open}
      onOpenChange={setOpen}
      users={users}
      currentUserId={currentUserId}
      wide={wide}
    />
  );
}

export { Building2 };
