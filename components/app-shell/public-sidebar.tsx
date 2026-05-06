// "use client";

// import Link from "next/link";
// import { usePathname } from "next/navigation";
// import {
//   ChevronDown,
//   Building2,
//   LayoutDashboard,
//   Users,
//   FileText,
// } from "lucide-react";
// import { useState } from "react";

// import { cn } from "@/lib/utils";
// import {
//   Collapsible,
//   CollapsibleContent,
//   CollapsibleTrigger,
// } from "@/components/ui/collapsible";

// const fields = [
//   {
//     title: "All Fields",
//     href: "/dashboard",
//     icon: LayoutDashboard,
//   },
//   {
//     title: "OSF Zona 7",
//     href: "/dashboard/field/osf",
//     icon: Building2,
//   },
//   {
//     title: "Field Subang",
//     href: "/dashboard/field/subang",
//     icon: Building2,
//   },
//   {
//     title: "Field Jatibarang",
//     href: "/dashboard/field/jatibarang",
//     icon: Building2,
//   },
//   {
//     title: "Field OGT",
//     href: "/dashboard/field/ogt",
//     icon: Building2,
//   },
//   {
//     title: "Field Tambun",
//     href: "/dashboard/field/tambun",
//     icon: Building2,
//   },
// ];

// export function PublicSidebar() {
//   const pathname = usePathname();
//   const dashboardActive =
//     pathname === "/dashboard" || pathname.startsWith("/dashboard/");
//   const [open, setOpen] = useState(dashboardActive);

//   return (
//     <aside className="hidden h-screen border-r bg-background md:sticky md:top-0 md:flex md:w-70 md:flex-col">
//       <div className="flex h-16 items-center border-b px-6">
//         <Link href="/dashboard" className="font-semibold">
//           SPK Dashboard
//         </Link>
//       </div>

//       <div className="flex-1 overflow-y-auto px-3 py-4">
//         <nav className="grid gap-1">
//           <Collapsible open={open} onOpenChange={setOpen}>
//             <CollapsibleTrigger
//               className={cn(
//                 "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm transition-all hover:bg-muted",
//                 dashboardActive
//                   ? "bg-muted font-medium text-foreground"
//                   : "text-muted-foreground",
//               )}
//             >
//               <div className="flex items-center gap-3">
//                 <LayoutDashboard className="h-4 w-4" />
//                 <span>Dashboard</span>
//               </div>

//               <ChevronDown
//                 className={cn(
//                   "h-4 w-4 transition-transform duration-200",
//                   open && "rotate-180",
//                 )}
//               />
//             </CollapsibleTrigger>

//             <CollapsibleContent className="mt-1 grid gap-1 pl-6">
//               {fields.map((item) => {
//                 const Icon = item.icon;
//                 const isActive = pathname === item.href;

//                 return (
//                   <Link
//                     key={item.href}
//                     href={item.href}
//                     className={cn(
//                       "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-muted",
//                       isActive
//                         ? "bg-muted font-medium text-foreground"
//                         : "text-muted-foreground",
//                     )}
//                   >
//                     <Icon className="h-3.5 w-3.5" />
//                     <span>{item.title}</span>
//                   </Link>
//                 );
//               })}
//             </CollapsibleContent>
//           </Collapsible>

//           <Link
//             href="/spk"
//             className={cn(
//               "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all hover:bg-muted",
//               pathname === "/spk"
//                 ? "bg-muted font-medium text-foreground"
//                 : "text-muted-foreground",
//             )}
//           >
//             <FileText className="h-4 w-4" />
//             <span>SPK</span>
//           </Link>

//           <Link
//             href="/users"
//             className={cn(
//               "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all hover:bg-muted",
//               pathname === "/users" || pathname.startsWith("/users/")
//                 ? "bg-muted font-medium text-foreground"
//                 : "text-muted-foreground",
//             )}
//           >
//             <Users className="h-4 w-4" />
//             <span>Users</span>
//           </Link>
//         </nav>
//       </div>
//     </aside>
//   );
// }
