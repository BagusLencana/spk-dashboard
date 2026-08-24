"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ChevronDown,
  Database,
  FileText,
  History,
  LayoutDashboard,
  LogIn,
  Menu,
  Settings,
  Users,
} from "lucide-react";
import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { logout } from "@/app/actions/logout";
import { ThemeToggle } from "@/components/theme-toggle";
import { DashboardGlobalSearch } from "@/components/app-shell/dashboard-global-search";

type HeaderUser = {
  name: string | null;
  email: string;
  role: string;
} | null;

export function DashboardHeader({
  title,
  subtitle,
  user,
}: {
  title: string;
  subtitle: string;
  user: HeaderUser;
}) {
  const [open, setOpen] = useState(false);
  const [dashboardOpen, setDashboardOpen] = useState(true);
  const pathname = usePathname();
  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPERADMIN";

  const databaseActive =
    pathname === "/database" || pathname.startsWith("/database/");
  const usersActive = pathname === "/users" || pathname.startsWith("/users/");
  const logsActive = pathname === "/logs" || pathname.startsWith("/logs/");
  const settingsActive =
    pathname === "/settings" || pathname.startsWith("/settings/");

  return (
    <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="md:hidden">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Open menu</span>
                </Button>
              </SheetTrigger>

              <SheetContent
                side="left"
                className="flex w-[82vw] max-w-[320px] flex-col p-0"
              >
                <SheetHeader className="border-b px-4 py-4 text-left">
                  <SheetTitle asChild>
                    <Link
                      href="/dashboard"
                      className="flex items-center gap-3"
                      onClick={() => setOpen(false)}
                    >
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
                  </SheetTitle>
                </SheetHeader>

                <div className="flex-1 overflow-y-auto px-3 py-4">
                  <nav className="grid gap-1">
                    <Collapsible
                      open={dashboardOpen}
                      onOpenChange={setDashboardOpen}
                    >
                      <CollapsibleTrigger
                        className={cn(
                          "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm transition-all hover:bg-muted",
                            "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <LayoutDashboard className="h-4 w-4 shrink-0" />
                          <span>Dashboard</span>
                        </div>

                        <ChevronDown
                          className={cn(
                            "h-4 w-4 shrink-0 transition-transform duration-200",
                            dashboardOpen && "rotate-180",
                          )}
                        />
                      </CollapsibleTrigger>

                      <CollapsibleContent className="mt-1 grid gap-1 pl-4">
                        <Link
                          href="/dashboard"
                          onClick={() => setOpen(false)}
                          className={cn(
                            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-muted",
                            pathname === "/dashboard"
                              ? "bg-primary font-semibold text-primary-foreground shadow-sm"
                              : "text-muted-foreground",
                          )}
                        >
                          <LayoutDashboard className="h-4 w-4 shrink-0" />
                          <span>All Fields</span>
                        </Link>

                        <Link
                          href="/dashboard/field/osf"
                          onClick={() => setOpen(false)}
                          className={cn(
                            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-muted",
                            pathname === "/dashboard/field/osf"
                              ? "bg-primary font-semibold text-primary-foreground shadow-sm"
                              : "text-muted-foreground",
                          )}
                        >
                          <LayoutDashboard className="h-4 w-4 shrink-0" />
                          <span>OSF Zona 7</span>
                        </Link>

                        <Link
                          href="/dashboard/field/subang"
                          onClick={() => setOpen(false)}
                          className={cn(
                            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-muted",
                            pathname === "/dashboard/field/subang"
                              ? "bg-primary font-semibold text-primary-foreground shadow-sm"
                              : "text-muted-foreground",
                          )}
                        >
                          <LayoutDashboard className="h-4 w-4 shrink-0" />
                          <span>Field Subang</span>
                        </Link>

                        <Link
                          href="/dashboard/field/jatibarang"
                          onClick={() => setOpen(false)}
                          className={cn(
                            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-muted",
                            pathname === "/dashboard/field/jatibarang"
                              ? "bg-primary font-semibold text-primary-foreground shadow-sm"
                              : "text-muted-foreground",
                          )}
                        >
                          <LayoutDashboard className="h-4 w-4 shrink-0" />
                          <span>Field Jatibarang</span>
                        </Link>

                        <Link
                          href="/dashboard/field/ogt"
                          onClick={() => setOpen(false)}
                          className={cn(
                            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-muted",
                            pathname === "/dashboard/field/ogt"
                              ? "bg-primary font-semibold text-primary-foreground shadow-sm"
                              : "text-muted-foreground",
                          )}
                        >
                          <LayoutDashboard className="h-4 w-4 shrink-0" />
                          <span>Field OGT</span>
                        </Link>

                        <Link
                          href="/dashboard/field/tambun"
                          onClick={() => setOpen(false)}
                          className={cn(
                            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-muted",
                            pathname === "/dashboard/field/tambun"
                              ? "bg-primary font-semibold text-primary-foreground shadow-sm"
                              : "text-muted-foreground",
                          )}
                        >
                          <LayoutDashboard className="h-4 w-4 shrink-0" />
                          <span>Field Tambun</span>
                        </Link>
                      </CollapsibleContent>
                    </Collapsible>

                    {user && (
                      <>
                        <Link
                          href="/database"
                          onClick={() => setOpen(false)}
                          className={cn(
                            "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all hover:bg-muted",
                            databaseActive
                              ? "bg-muted font-medium text-foreground"
                              : "text-muted-foreground",
                          )}
                        >
                          <Database className="h-4 w-4 shrink-0" />
                          <span>Database</span>
                        </Link>

                        <Link
                          href="/users"
                          onClick={() => setOpen(false)}
                          className={cn(
                            "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all hover:bg-muted",
                            usersActive
                              ? "bg-muted font-medium text-foreground"
                              : "text-muted-foreground",
                          )}
                        >
                          <Users className="h-4 w-4 shrink-0" />
                          <span>Users</span>
                        </Link>

                        <Link
                          href="/logs"
                          onClick={() => setOpen(false)}
                          className={cn(
                            "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all hover:bg-muted",
                            logsActive
                              ? "bg-muted font-medium text-foreground"
                              : "text-muted-foreground",
                          )}
                        >
                          <History className="h-4 w-4 shrink-0" />
                          <span>Logs</span>
                        </Link>

                        {isAdmin ? (
                          <Link
                            href="/settings"
                            onClick={() => setOpen(false)}
                            className={cn(
                              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all hover:bg-muted",
                              settingsActive
                                ? "bg-muted font-medium text-foreground"
                                : "text-muted-foreground",
                            )}
                          >
                            <Settings className="h-4 w-4 shrink-0" />
                            <span>Settings</span>
                          </Link>
                        ) : null}
                      </>
                    )}

                    {!user && (
                      <Link
                        href="/login"
                        onClick={() => setOpen(false)}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all hover:bg-muted",
                          pathname === "/login"
                            ? "bg-muted font-medium text-foreground"
                            : "text-muted-foreground",
                        )}
                      >
                        <LogIn className="h-4 w-4 shrink-0" />
                        <span>Login</span>
                      </Link>
                    )}
                  </nav>
                </div>

                {user ? (
                  <div className="border-t px-3 py-4">
                    <div className="mb-3 rounded-xl border bg-background px-3 py-2 shadow-sm">
                      <p className="truncate text-sm font-semibold leading-none">
                        {user.name || user.email}
                      </p>
                      <p className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">
                        {user.role}
                      </p>
                    </div>

                    <form action={logout}>
                      <button
                        type="submit"
                        className="w-full rounded-lg bg-black px-3 py-2 text-sm font-medium text-white transition hover:bg-black/85"
                      >
                        Logout
                      </button>
                    </form>
                  </div>
                ) : null}
              </SheetContent>
            </Sheet>
          </div>

          <div className="flex w-full items-center justify-between gap-4">
            <div className="min-w-0">
              <h1 className="truncate text-lg font-semibold">{title}</h1>
              <p className="truncate text-sm text-muted-foreground">
                {subtitle}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <DashboardGlobalSearch />

          {/* <Button variant="outline" size="icon" className="rounded-full">
            <Search className="h-4 w-4" />
            <span className="sr-only">Search</span>
          </Button>

          <Button variant="outline" size="icon" className="rounded-full">
            <Bell className="h-4 w-4" />
            <span className="sr-only">Notifications</span>
          </Button> */}
          <ThemeToggle />

          <Separator orientation="vertical" className="hidden h-6 md:block" />

          {user ? (
            <div className="hidden items-center gap-3 md:flex">
              <div className="rounded-xl border bg-background px-3 py-2 shadow-sm">
                <p className="text-sm font-semibold leading-none">
                  {user.name || user.email}
                </p>
                <p className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">
                  {user.role}
                </p>
              </div>

              <form action={logout}>
                <button
                  type="submit"
                  className="rounded-lg bg-black px-3 py-2 text-sm font-medium text-white transition hover:bg-black/85"
                >
                  Logout
                </button>
              </form>
            </div>
          ) : (
            <Button asChild className="hidden md:inline-flex">
              <Link href="/login">
                <LogIn className="mr-2 h-4 w-4" />
                Login
              </Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
