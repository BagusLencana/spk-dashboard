"use client";

import { ChevronDown, LayoutDashboard } from "lucide-react";
import { usePathname } from "next/navigation";

import { SidebarLink } from "@/components/app-shell/sidebar-link";

const dashboardLinks = [
  {
    href: "/dashboard",
    label: "All Fields",
  },
  {
    href: "/dashboard/field/osf",
    label: "OSF Zona 7",
  },
  {
    href: "/dashboard/field/subang",
    label: "Field Subang",
  },
  {
    href: "/dashboard/field/jatibarang",
    label: "Field Jatibarang",
  },
  {
    href: "/dashboard/field/ogt",
    label: "Field OGT",
  },
  {
    href: "/dashboard/field/tambun",
    label: "Field Tambun",
  },
];

export function SidebarDashboardMenu() {
  const pathname = usePathname();
  const isDashboardActive =
    pathname === "/dashboard" || pathname.startsWith("/dashboard/");

  return (
    <details className="group" open={isDashboardActive}>
      <summary
        className="flex cursor-pointer list-none items-center justify-between rounded-xl px-3 py-2.5 text-sm text-muted-foreground transition-all marker:hidden hover:bg-muted hover:text-foreground"
      >
        <span className="flex min-w-0 items-center gap-3">
          <LayoutDashboard className="h-4 w-4 shrink-0 opacity-80" />
          <span className="truncate">Dashboard</span>
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 opacity-80 transition-transform group-open:rotate-180" />
      </summary>

      <div className="mt-1 grid gap-1 pl-4">
        {dashboardLinks.map((link) => (
          <SidebarLink
            key={link.href}
            href={link.href}
            exact={link.href === "/dashboard"}
            icon={<LayoutDashboard className="h-4 w-4" />}
          >
            {link.label}
          </SidebarLink>
        ))}
      </div>
    </details>
  );
}
