"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowUpDown, Filter, Plus, UserRound } from "lucide-react";
import { ALL_PRODUCTS, INDUSTRIES } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TopBar, ToolbarButton } from "@/components/features/shell/page-header";

export function NewDealButton({
  label = "New deal",
  event = "tcg:new-deal",
}: {
  label?: string;
  event?: string;
}) {
  return (
    <Button variant="primary" size="md" onClick={() => window.dispatchEvent(new Event(event))}>
      <Plus className="size-4" /> {label}
    </Button>
  );
}

export type DealsFilterState = {
  industry?: string;
  product?: string;
  ownerId?: string;
  mine?: boolean;
  sort?: string;
  view?: string;
};

export function DealsHeader({
  filters,
  owners,
  title,
  showFilters = true,
  createLabel = "New deal",
  createEvent = "tcg:new-deal",
}: {
  filters: DealsFilterState;
  owners: { id: string; name: string }[];
  title?: string;
  showFilters?: boolean;
  createLabel?: string;
  createEvent?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function update(next: Record<string, string | undefined>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(next)) {
      if (!value) params.delete(key);
      else params.set(key, value);
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname);
  }

  const activeFilterCount = [filters.industry, filters.product, filters.ownerId].filter(Boolean).length;

  return (
    <TopBar
      center={
        <>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <ToolbarButton icon={ArrowUpDown}>Sort by</ToolbarButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onSelect={() => update({ sort: undefined })}>Next step date</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => update({ sort: "value" })}>Deal value</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => update({ sort: "stage" })}>Stage</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {showFilters && (
            <Popover>
              <PopoverTrigger asChild>
                <ToolbarButton icon={Filter} active={activeFilterCount > 0}>
                  Filters{activeFilterCount > 0 ? ` · ${activeFilterCount}` : ""}
                </ToolbarButton>
              </PopoverTrigger>
              <PopoverContent className="w-[300px]">
                <div className="space-y-3">
                  <p className="mono-label text-faint">Filter pipeline</p>
                  <div className="space-y-1.5">
                    <label className="text-[12px] text-muted-foreground" htmlFor="filter-industry">Industry</label>
                    <Select
                      id="filter-industry"
                      value={filters.industry ?? ""}
                      onChange={(e) => update({ industry: e.target.value || undefined })}
                    >
                      <option value="">All industries</option>
                      {INDUSTRIES.map((industry) => (
                        <option key={industry} value={industry}>{industry}</option>
                      ))}
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[12px] text-muted-foreground" htmlFor="filter-product">Product</label>
                    <Select
                      id="filter-product"
                      value={filters.product ?? ""}
                      onChange={(e) => update({ product: e.target.value || undefined })}
                    >
                      <option value="">All products</option>
                      {ALL_PRODUCTS.map((product) => (
                        <option key={product} value={product}>{product}</option>
                      ))}
                    </Select>
                  </div>
                  {owners.length > 1 && (
                    <div className="space-y-1.5">
                      <label className="text-[12px] text-muted-foreground" htmlFor="filter-owner">Owner</label>
                      <Select
                        id="filter-owner"
                        value={filters.ownerId ?? ""}
                        onChange={(e) => update({ ownerId: e.target.value || undefined })}
                      >
                        <option value="">Everyone</option>
                        {owners.map((owner) => (
                          <option key={owner.id} value={owner.id}>{owner.name}</option>
                        ))}
                      </Select>
                    </div>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-center"
                    onClick={() => update({ industry: undefined, product: undefined, ownerId: undefined, mine: undefined })}
                  >
                    Clear all filters
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          )}

          <ToolbarButton
            icon={UserRound}
            active={filters.mine}
            onClick={() => update({ mine: filters.mine ? undefined : "1" })}
          >
            Me
          </ToolbarButton>
        </>
      }
      action={
        <Button
          variant="primary"
          size="md"
          onClick={() => window.dispatchEvent(new Event(createEvent))}
          title={title}
        >
          <Plus className="size-4" /> {createLabel}
        </Button>
      }
    />
  );
}
