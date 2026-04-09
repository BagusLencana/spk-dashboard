import type { ReactNode } from "react";

export function AppShell({
  sidebar,
  header,
  children,
}: {
  sidebar: ReactNode;
  header: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-muted/30">
      <div className="grid min-h-screen md:grid-cols-[280px_1fr]">
        {sidebar}

        <div className="flex min-w-0 flex-col">
          {header}

          <main className="flex-1 p-4 md:p-6">
            <div className="mx-auto w-full max-w-7xl">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}
