"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  Building2,
  CornerDownLeft,
  Loader2,
  Radar,
  Search,
  UserRound,
} from "lucide-react";
import { globalSearch, type SearchResult } from "@/server/actions/search";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

const ICONS = {
  account: Building2,
  contact: UserRound,
  deal: Briefcase,
  lead: Radar,
} as const;

const LABELS = {
  account: "Account",
  contact: "Contact",
  deal: "Deal",
  lead: "Lead",
} as const;

export function CommandSearch({
  collapsedTrigger = false,
  compact = false,
}: {
  collapsedTrigger?: boolean;
  compact?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isPending, startTransition] = useTransition();
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      setResults([]);
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }
    const handle = setTimeout(() => {
      startTransition(async () => {
        const found = await globalSearch(query);
        setResults(found);
        setActive(0);
      });
    }, 180);
    return () => clearTimeout(handle);
  }, [query]);

  const go = useCallback(
    (result?: SearchResult) => {
      if (!result) return;
      setOpen(false);
      router.push(result.href);
    },
    [router],
  );

  function onInputKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(results[active]);
    }
  }

  return (
    <>
      {compact ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Search accounts, contacts, deals"
          aria-keyshortcuts="Control+K Meta+K"
          className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <Search className="size-4" strokeWidth={1.9} />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Search accounts, contacts, deals"
          aria-keyshortcuts="Control+K Meta+K"
          className={cn(
            "group flex h-10 w-full max-w-[420px] items-center gap-2.5 rounded-[10px] border border-transparent px-3 text-left text-[14px] text-muted-foreground transition-colors hover:border-border hover:bg-background/60",
            collapsedTrigger && "max-w-none",
          )}
        >
          <Search className="size-4 shrink-0 text-faint" strokeWidth={1.75} />
          <span className="flex-1 truncate">Search accounts, contacts, deals…</span>
          <kbd className="hidden items-center gap-0.5 rounded-[6px] border border-border bg-background px-1.5 py-0.5 font-mono text-[10.5px] text-faint sm:inline-flex">
            ⌘K
          </kbd>
        </button>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl p-0" showClose={false}>
          <DialogTitle className="sr-only">Search</DialogTitle>
          <div className="flex items-center gap-3 border-b border-border px-4">
            <Search className="size-4 shrink-0 text-faint" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onInputKeyDown}
              placeholder="Search accounts, contacts, deals, leads…"
              aria-label="Search"
              className="h-14 flex-1 bg-transparent text-[14px] text-foreground outline-none placeholder:text-faint"
            />
            {isPending && <Loader2 className="size-4 animate-spin text-faint" />}
            <kbd className="rounded-[6px] border border-border px-1.5 py-0.5 font-mono text-[10.5px] text-faint">esc</kbd>
          </div>

          <div className="max-h-[380px] overflow-y-auto p-2 scrollbar-thin">
            {query.trim().length < 2 ? (
              <p className="px-3 py-8 text-center text-[13px] text-muted-foreground">
                Type at least two characters to search across the CRM.
              </p>
            ) : results.length === 0 && !isPending ? (
              <p className="px-3 py-8 text-center text-[13px] text-muted-foreground">
                No matches for “{query}”.
              </p>
            ) : (
              <ul role="listbox" aria-label="Search results">
                {results.map((result, index) => {
                  const Icon = ICONS[result.type];
                  return (
                    <li key={`${result.type}-${result.id}`}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={index === active}
                        onMouseEnter={() => setActive(index)}
                        onClick={() => go(result)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-[9px] px-3 py-2.5 text-left",
                          index === active ? "bg-muted" : "hover:bg-muted/60",
                        )}
                      >
                        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-[8px] border border-border bg-background text-muted-foreground">
                          <Icon className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13.5px] font-medium text-foreground">{result.title}</span>
                          <span className="block truncate text-[12px] text-muted-foreground">{result.subtitle}</span>
                        </span>
                        <span className="mono-label text-faint">{LABELS[result.type]}</span>
                        {index === active && <CornerDownLeft className="size-3.5 text-faint" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
