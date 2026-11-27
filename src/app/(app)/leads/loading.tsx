import { Skeleton } from "@/components/ui/card";

export default function Loading() {
  return (
    <div className="min-h-dvh">
      <div className="border-b border-border bg-band pb-4">
        <div className="flex items-center gap-3 px-5 pb-3 pt-4 sm:px-8 lg:px-10">
          <Skeleton className="h-10 w-full max-w-[420px]" />
          <div className="ml-auto"><Skeleton className="h-10 w-28" /></div>
        </div>
      </div>
      <div className="px-5 py-6 sm:px-8 lg:px-10">
        <Skeleton className="mb-4 h-8 w-32" />
        <Skeleton className="mb-4 h-8 w-72" />
        <div className="rounded-[18px] border border-border p-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="mb-3 h-10 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}
