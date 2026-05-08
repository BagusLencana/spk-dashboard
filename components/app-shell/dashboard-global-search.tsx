"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";

type SearchItem = {
  id: string;
  type: "Contract" | "SPK";
  label: string;
  title: string;
  context: string;
  href: string;
};

export function DashboardGlobalSearch() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<SearchItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const normalizedQuery = query.trim();
  const hasQuery = normalizedQuery.length >= 2;

  const exactMatch = useMemo(() => {
    const lowerQuery = normalizedQuery.toLowerCase();
    return items.find((item) => item.label.toLowerCase() === lowerQuery);
  }, [items, normalizedQuery]);

  useEffect(() => {
    if (!hasQuery) {
      setItems([]);
      setError(null);
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `/api/dashboard-search?q=${encodeURIComponent(normalizedQuery)}`,
          {
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          throw new Error("Search failed");
        }

        const data = (await response.json()) as { items?: SearchItem[] };
        setItems(data.items ?? []);
        setIsOpen(true);
      } catch (fetchError) {
        if (controller.signal.aborted) return;
        console.error("Dashboard search failed:", fetchError);
        setItems([]);
        setError("Search unavailable");
        setIsOpen(true);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, 200);

    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [hasQuery, normalizedQuery]);

  useEffect(() => {
    function closeOnOutsideClick(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
    };
  }, []);

  function openItem(item: SearchItem) {
    setQuery(item.label);
    setIsOpen(false);
    router.push(item.href);
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const selected = exactMatch ?? items[0];
    if (selected) {
      openItem(selected);
    } else if (hasQuery) {
      setIsOpen(true);
    }
  }

  return (
    <div ref={containerRef} className="relative hidden w-80 lg:block">
      <form onSubmit={submitSearch}>
        <label htmlFor="dashboard-global-search" className="sr-only">
          Search contract or SPK number
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id="dashboard-global-search"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            placeholder="Search contract or SPK no"
            className="h-10 w-full rounded-full border bg-background pl-9 pr-3 text-sm outline-none transition focus:ring-2"
          />
        </div>
      </form>

      {isOpen && hasQuery ? (
        <div className="absolute right-0 top-12 z-50 w-[420px] overflow-hidden rounded-lg border bg-popover text-popover-foreground shadow-lg">
          {isLoading ? (
            <div className="px-4 py-3 text-sm text-muted-foreground">
              Searching...
            </div>
          ) : error ? (
            <div className="px-4 py-3 text-sm text-destructive">{error}</div>
          ) : items.length === 0 ? (
            <div className="px-4 py-3 text-sm text-muted-foreground">
              No contract or SPK number found.
            </div>
          ) : (
            <div className="max-h-80 overflow-y-auto p-1">
              {items.map((item) => (
                <button
                  key={`${item.type}-${item.id}`}
                  type="button"
                  onClick={() => openItem(item)}
                  className="flex w-full items-start gap-3 rounded-md px-3 py-2 text-left text-sm transition hover:bg-muted"
                >
                  <span className="mt-0.5 rounded-full border px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                    {item.type}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">
                      {item.label}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {item.title}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {item.context}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
