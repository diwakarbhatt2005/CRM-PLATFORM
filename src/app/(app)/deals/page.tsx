import { getDealFormOptions, listDeals } from "@/server/deals";
import { DealsHeader } from "@/components/features/deals/deals-header";
import { KanbanBoard } from "@/components/features/deals/kanban-board";

export const metadata = { title: "Deals" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function single(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function DealsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const filters = {
    industry: single(params.industry),
    product: single(params.product),
    ownerId: single(params.ownerId),
    mine: single(params.mine) === "1",
    sort: single(params.sort),
  };
  const focusDealId = single(params.deal);

  const [deals, options] = await Promise.all([
    listDeals(filters),
    getDealFormOptions(),
  ]);

  const owners = options.wide ? options.users.map((u) => ({ id: u.id, name: u.name })) : [];

  return (
    <div className="min-h-dvh bg-surface">
      <div className="sticky top-0 z-30 border-b border-border bg-band/95 pb-1 backdrop-blur-md">
        <DealsHeader filters={filters} owners={owners} />
      </div>

      <div className="px-4 pt-5 sm:px-6 lg:px-8">
        <h1 className="font-heading text-[26px] font-light tracking-[-0.03em] text-ink">Deals</h1>
      </div>

      <div className="pt-4">
        <KanbanBoard initialDeals={deals} options={options} focusDealId={focusDealId} />
      </div>
    </div>
  );
}
