"use client";

import Link from "next/link";
import { Bell, FileText, Menu, Search } from "lucide-react";
import { useState } from "react";

import { MobileSidebarNav } from "@/components/dashboard/dashboard-sidebar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";

export function DashboardHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center border-b bg-background px-4 md:px-6">
      <div className="flex w-full items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="md:hidden">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Open menu</span>
                </Button>
              </SheetTrigger>

              <SheetContent side="left" className="w-72 p-0">
                <SheetHeader className="border-b px-6 py-4 text-left">
                  <SheetTitle asChild>
                    <Link
                      href="/dashboard"
                      className="flex items-center gap-2 font-semibold"
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg border">
                        <FileText className="h-4 w-4" />
                      </div>
                      <span>SPK Dashboard</span>
                    </Link>
                  </SheetTitle>
                </SheetHeader>

                <div className="py-4">
                  <MobileSidebarNav onNavigate={() => setOpen(false)} />
                </div>
              </SheetContent>
            </Sheet>
          </div>

          <div>
            <h1 className="text-base font-semibold md:text-lg">
              SPK Dashboard
            </h1>
            <p className="text-xs text-muted-foreground md:text-sm">
              Monitor SPK data, progress, and users
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon">
            <Search className="h-4 w-4" />
            <span className="sr-only">Search</span>
          </Button>

          <Button variant="outline" size="icon">
            <Bell className="h-4 w-4" />
            <span className="sr-only">Notifications</span>
          </Button>

          <Separator orientation="vertical" className="hidden h-6 md:block" />

          <div className="hidden text-right md:block">
            <p className="text-sm font-medium">Bagus</p>
            <p className="text-xs text-muted-foreground">Super Admin</p>
          </div>

          <div className="flex h-9 w-9 items-center justify-center rounded-full border text-sm font-medium">
            B
          </div>
        </div>
      </div>
    </header>
  );
}
