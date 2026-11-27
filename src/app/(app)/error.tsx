"use client";

import { useEffect } from "react";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center px-6 text-center">
      <span className="mb-4 inline-flex size-12 items-center justify-center rounded-full bg-danger-soft text-danger">
        <AlertCircle className="size-5" />
      </span>
      <h1 className="font-heading text-[26px] font-light text-ink">Something went wrong</h1>
      <p className="mt-1.5 max-w-sm text-[13px] text-muted-foreground">
        The page couldn&apos;t load. Try again — if it keeps happening, check the server logs.
      </p>
      <Button variant="primary" size="md" className="mt-5" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}
