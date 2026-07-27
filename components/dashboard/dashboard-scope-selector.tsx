import Link from "next/link";

import type { DashboardScope } from "@/lib/dashboard";

type DashboardScopeSelectorProps = {
  scope: DashboardScope;
  basePath: string;
};

export function DashboardScopeSelector({
  scope,
  basePath,
}: DashboardScopeSelectorProps) {
  const itemClass =
    "inline-flex h-9 items-center justify-center rounded-md px-3 text-sm font-medium transition-colors";

  return (
    <div className="inline-flex rounded-lg border bg-muted/40 p-1">
      <Link
        href={basePath}
        className={`${itemClass} ${
          scope === "current"
            ? "bg-background text-foreground shadow-sm"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        Current Operations
      </Link>
      <Link
        href={`${basePath}?view=archived`}
        className={`${itemClass} ${
          scope === "archived"
            ? "bg-slate-700 text-white shadow-sm"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        Archived History
      </Link>
    </div>
  );
}
