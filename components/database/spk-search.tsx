"use client";

import { FormEvent, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";

type SpkSearchItem = {
  id: string;
  noSpk: string;
  judulSpk: string;
  contractNo: string;
  departmentName: string;
  href: string;
};

type SpkSearchProps = {
  spks: SpkSearchItem[];
  mode?: "open" | "filter";
  initialQuery?: string;
};

export function SpkSearch({
  spks,
  mode = "open",
  initialQuery = "",
}: SpkSearchProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(initialQuery);
  const [error, setError] = useState<string | null>(null);

  const normalizedQuery = query.trim().toLowerCase();
  const matches = useMemo(() => {
    if (!normalizedQuery) return [];

    return spks
      .filter((spk) => spk.noSpk.toLowerCase().includes(normalizedQuery))
      .slice(0, 8);
  }, [normalizedQuery, spks]);

  function applyFilter(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    const nextQuery = value.trim();

    if (nextQuery) {
      params.set("spk", nextQuery);
    } else {
      params.delete("spk");
    }

    const queryString = params.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (mode === "filter") {
      applyFilter(query);
      return;
    }

    if (!normalizedQuery) {
      setError("Enter an SPK number first.");
      return;
    }

    const selected =
      spks.find((spk) => spk.noSpk.toLowerCase() === normalizedQuery) ??
      matches[0];

    if (!selected) {
      setError("No SPK number found.");
      return;
    }

    router.push(selected.href);
  }

  function clearSearch() {
    setQuery("");
    setError(null);
    applyFilter("");
  }

  return (
    <div className="rounded-lg border bg-card p-4 shadow-sm">
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-end">
          <div className="min-w-0 flex-1">
            <label
              htmlFor="spk-search"
              className="mb-2 block text-sm font-medium"
            >
              Search SPK Number
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="spk-search"
                name="spk-search"
                type="search"
                list="spk-search-suggestions"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setError(null);
                }}
                placeholder="Type SPK number, for example 149/PEP82750/2024-S0"
                className="w-full rounded-md border bg-background py-2 pl-9 pr-3 text-sm outline-none focus:ring-2"
              />
              <datalist id="spk-search-suggestions">
                {matches.map((spk) => (
                  <option key={spk.id} value={spk.noSpk}>
                    {spk.departmentName} - {spk.contractNo}
                  </option>
                ))}
              </datalist>
            </div>
          </div>

          <div className="flex gap-2">
            <Button type="submit">
              {mode === "filter" ? "Filter SPK" : "Open SPK"}
            </Button>
            {mode === "filter" && (query || initialQuery) ? (
              <Button type="button" variant="outline" onClick={clearSearch}>
                <X className="mr-2 h-4 w-4" />
                Clear
              </Button>
            ) : null}
          </div>
        </div>

        {matches.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {matches.map((spk) => (
              <button
                key={spk.id}
                type="button"
                onClick={() => {
                  setQuery(spk.noSpk);
                  if (mode === "filter") {
                    applyFilter(spk.noSpk);
                  }
                }}
                className="rounded-full border px-3 py-1 text-xs text-muted-foreground transition hover:bg-muted hover:text-foreground"
              >
                {spk.noSpk}
              </button>
            ))}
          </div>
        ) : null}

        {error ? <p className="text-sm text-destructive">{error}</p> : null}
      </form>
    </div>
  );
}
