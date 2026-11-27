import { Skeleton } from "@/components/ui/card";

export default function Loading() {
  return (
    <div className="min-h-dvh">
      <div className="border-b border-border bg-band pb-4">
        <div className="flex items-center gap-3 px-5 pb-3 pt-4 sm:px-8 lg:px-10">
          <Skeleton className="h-10 w-full max-w-[420px]" />
          <div className="ml-auto flex gap-2">
            <Skeleton className="h-10 w-32" />
          </div>
        </div>
      </div>
      <div className="flex gap-5 px-5 pt-6 sm:px-8 lg:px-10">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="w-[280px] shrink-0 sm:w-[300px]">
            <Skeleton className="mb-3 h-7 w-32" />
            <Skeleton className="mb-3 h-[180px] w-full" />
            <Skeleton className="h-[180px] w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
