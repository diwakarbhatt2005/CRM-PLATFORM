import { Skeleton } from "@/components/ui/card";

export default function Loading() {
  return (
    <div className="min-h-dvh bg-surface pb-10">
      <div className="flex h-[72px] items-center gap-3 border-b border-border bg-background px-4 sm:px-6 lg:px-8">
        <Skeleton className="h-7 w-40" />
        <div className="ml-auto flex items-center gap-2">
          <Skeleton className="size-9 rounded-full" />
          <Skeleton className="size-9 rounded-full" />
          <Skeleton className="h-9 w-40 rounded-full" />
        </div>
      </div>
      <div className="space-y-4 px-4 py-5 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-[130px]" />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-[320px] lg:col-span-2" />
          <Skeleton className="h-[320px]" />
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-[300px]" />
          <Skeleton className="h-[300px] lg:col-span-2" />
        </div>
      </div>
    </div>
  );
}
