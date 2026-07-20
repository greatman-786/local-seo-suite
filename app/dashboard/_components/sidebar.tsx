"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  MapPin,
  Star,
  Link2,
  Search,
  Sparkles,
  BarChart3,
  Settings,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/keywords", label: "AI Keyword Research", icon: Sparkles },
  { href: "/dashboard/gbp", label: "GBP Audit", icon: MapPin },
  { href: "/dashboard/reviews", label: "Reviews", icon: Star },
  { href: "/dashboard/citations", label: "Citations", icon: Link2 },
  { href: "/dashboard/rankings", label: "Rank Tracking", icon: Search },
  { href: "/dashboard/competitors", label: "Competitors", icon: Users },
  { href: "/dashboard/reports", label: "Reports", icon: BarChart3 },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:fixed md:inset-y-0 md:flex md:w-72 md:flex-col border-r border-slate-200 bg-white shadow-sm">
      <div className="flex h-20 items-center gap-3 border-b border-slate-200 px-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-3xl bg-brand-600 text-white text-lg font-bold">L</div>
        <div>
          <p className="text-base font-semibold text-slate-900">Local SEO Suite</p>
          <p className="text-xs text-slate-500">Local search intelligence</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 px-4 py-5">
        {nav.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition",
                active
                  ? "bg-brand-50 text-brand-700 shadow-sm"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-slate-200 p-5">
        <div className="rounded-3xl bg-slate-100 p-4 text-sm text-slate-700">
          <p className="font-semibold text-slate-900">Free trial active</p>
          <p className="mt-1 text-xs text-slate-500">Upgrade to unlock agency features and unlimited locations.</p>
          <Link href="/dashboard/settings/billing" className="mt-3 inline-flex w-full items-center justify-center rounded-2xl bg-brand-600 px-3 py-2 text-white hover:bg-brand-700">Upgrade plan</Link>
        </div>
      </div>
    </aside>
  );
}
