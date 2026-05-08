import Link from "next/link";
import {
  LayoutDashboard,
  Database,
  Users,
  FileText,
  History,
  Settings,
} from "lucide-react";
import { SidebarLink } from "@/components/app-shell/sidebar-link";

export async function Sidebar() {
  return (
    <aside className="hidden w-72 shrink-0 border-r bg-background md:flex md:min-h-screen md:flex-col">
      <div className="flex h-16 items-center border-b-4 px-6">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <FileText className="h-4 w-4" />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold leading-none">
              Contract Dashboard
            </p>
            <p className="mt-1 truncate text-xs text-muted-foreground">
              Monitoring System
            </p>
          </div>
        </Link>
      </div>

      <div className="flex-1 px-4 py-6">
        <div className="space-y-1">
          <SidebarLink
            href="/dashboard"
            icon={<LayoutDashboard className="h-4 w-4" />}
          >
            All Fields
          </SidebarLink>

          <SidebarLink
            href="/dashboard/field/osf"
            icon={<LayoutDashboard className="h-4 w-4" />}
          >
            OSF Zona 7
          </SidebarLink>

          <SidebarLink
            href="/dashboard/field/subang"
            icon={<LayoutDashboard className="h-4 w-4" />}
          >
            Field Subang
          </SidebarLink>

          {/* <SidebarLink
            href="/dashboard/field/jatibarang"
            icon={<LayoutDashboard className="h-4 w-4" />}
          >
            Field Jatibarang
          </SidebarLink> */}

          <SidebarLink
            href="/dashboard/field/ogt"
            icon={<LayoutDashboard className="h-4 w-4" />}
          >
            Field OGT
          </SidebarLink>

          {/* <SidebarLink
            href="/dashboard/field/tambun"
            icon={<LayoutDashboard className="h-4 w-4" />}
          >
            Field Tambun
          </SidebarLink> */}

          <SidebarLink href="/database" icon={<Database className="h-4 w-4" />}>
            Database
          </SidebarLink>

          <SidebarLink href="/users" icon={<Users className="h-4 w-4" />}>
            Users
          </SidebarLink>

          <SidebarLink href="/logs" icon={<History className="h-4 w-4" />}>
            Logs
          </SidebarLink>

          <SidebarLink
            href="/settings"
            icon={<Settings className="h-4 w-4" />}
          >
            Settings
          </SidebarLink>
        </div>
      </div>
    </aside>
  );
}
