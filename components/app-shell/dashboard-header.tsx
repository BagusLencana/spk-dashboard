"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Bell,
  Building2,
  ChevronDown,
  LayoutDashboard,
  LogIn,
  Menu,
  Search,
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

const publicDepartments = [
  { title: "All Departments", href: "/dashboard", icon: LayoutDashboard },
  { title: "OSF", href: "/dashboard/osf", icon: Building2 },
  { title: "Construction", href: "/dashboard/construction", icon: Building2 },
  { title: "HSSE", href: "/dashboard/hsse", icon: Building2 },
];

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

  const dashboardActive =
    pathname === "/dashboard" || pathname.startsWith("/dashboard/");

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

              <SheetContent side="left" className="w-80 p-0">
                <SheetHeader className="border-b px-6 py-4 text-left">
                  <SheetTitle asChild>
                    <Link href="/dashboard" className="font-semibold">
                      SPK Dashboard
                    </Link>
                  </SheetTitle>
                </SheetHeader>

                <div className="px-3 py-4">
                  <nav className="grid gap-1">
                    <Collapsible
                      open={dashboardOpen}
                      onOpenChange={setDashboardOpen}
                    >
                      <CollapsibleTrigger
                        className={cn(
                          "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm transition-all hover:bg-muted",
                          dashboardActive
                            ? "bg-muted font-medium text-foreground"
                            : "text-muted-foreground",
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <LayoutDashboard className="h-4 w-4" />
                          <span>Dashboard</span>
                        </div>

                        <ChevronDown
                          className={cn(
                            "h-4 w-4 transition-transform duration-200",
                            dashboardOpen && "rotate-180",
                          )}
                        />
                      </CollapsibleTrigger>

                      <CollapsibleContent className="mt-1 grid gap-1 pl-6">
                        {publicDepartments.map((item) => {
                          const Icon = item.icon;
                          const isActive = pathname === item.href;

                          return (
                            <Link
                              key={item.href}
                              href={item.href}
                              onClick={() => setOpen(false)}
                              className={cn(
                                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-muted",
                                isActive
                                  ? "bg-muted font-medium text-foreground"
                                  : "text-muted-foreground",
                              )}
                            >
                              <Icon className="h-3.5 w-3.5" />
                              <span>{item.title}</span>
                            </Link>
                          );
                        })}
                      </CollapsibleContent>
                    </Collapsible>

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
                        <LogIn className="h-4 w-4" />
                        <span>Login</span>
                      </Link>
                    )}
                  </nav>
                </div>
              </SheetContent>
            </Sheet>
          </div>

          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold">{title}</h1>
            <p className="truncate text-sm text-muted-foreground">{subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" className="rounded-full">
            <Search className="h-4 w-4" />
            <span className="sr-only">Search</span>
          </Button>

          <Button variant="outline" size="icon" className="rounded-full">
            <Bell className="h-4 w-4" />
            <span className="sr-only">Notifications</span>
          </Button>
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
