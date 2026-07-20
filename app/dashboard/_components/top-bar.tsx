"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { ChevronDown, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import type { Business } from "@prisma/client";

export function TopBar({
  userName,
  businesses,
}: {
  userName: string;
  businesses: Business[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentId = searchParams.get("biz") ?? businesses[0]?.id ?? "";
  const current = businesses.find((b) => b.id === currentId) ?? businesses[0];

  const [open, setOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  function selectBusiness(id: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("biz", id);
    router.push(`${pathname}?${params.toString()}`);
    router.refresh();
    setOpen(false);
    setMobileOpen(false);
  }

  return (
    <div className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 md:hidden"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <div className="hidden md:block">
            {current ? (
              <div className="relative inline-block">
                <button
                  onClick={() => setOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50"
                >
                  <div className="text-left">
                    <div className="font-semibold">{current.name}</div>
                    <div className="text-xs text-slate-500">{current.city ?? "—"}, {current.region ?? "—"}</div>
                  </div>
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                </button>
                {open && (
                  <div className="absolute left-0 top-full z-20 mt-2 w-80 rounded-3xl border border-slate-200 bg-white shadow-xl">
                    <div className="max-h-80 overflow-y-auto py-2">
                      {businesses.map((b) => (
                        <button
                          key={b.id}
                          onClick={() => selectBusiness(b.id)}
                          className={`block w-full px-4 py-3 text-left text-sm hover:bg-slate-50 ${b.id === current.id ? "bg-brand-50" : ""}`}
                        >
                          <div className="font-medium text-slate-900">{b.name}</div>
                          <div className="text-xs text-slate-500">{b.category} · {b.city ?? "—"}</div>
                        </button>
                      ))}
                    </div>
                    <div className="border-t border-slate-200 p-3">
                      <button
                        onClick={() => router.push("/dashboard/onboarding")}
                        className="block w-full rounded-2xl bg-brand-50 px-4 py-3 text-left text-sm font-medium text-brand-700 hover:bg-brand-100"
                      >
                        + Add a location
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button onClick={() => router.push("/dashboard/onboarding")} className="btn-primary">Add your first business</button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:block">
            <button
              onClick={() => router.push("/dashboard/settings")}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-100 px-4 py-2 text-sm text-slate-800 hover:bg-slate-200"
            >
              {userName}
              <ChevronDown className="h-4 w-4 text-slate-500" />
            </button>
          </div>
          <div className="md:hidden">
            <button
              onClick={() => setUserOpen((v) => !v)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 text-slate-800 hover:bg-slate-200"
            >
              <ChevronDown className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {userOpen && (
        <div className="absolute right-4 top-16 z-20 w-44 rounded-3xl border border-slate-200 bg-white shadow-xl">
          <a href="/auth/logout" className="flex items-center gap-2 px-4 py-3 text-sm text-slate-700 hover:bg-slate-50">
            <LogOut className="h-4 w-4" /> Sign out
          </a>
        </div>
      )}

      {mobileOpen && (
        <div className="md:hidden">
          <div className="space-y-1 border-t border-slate-200 bg-white px-4 py-4">
            {businesses.map((b) => (
              <button
                key={b.id}
                onClick={() => selectBusiness(b.id)}
                className={
                  `block w-full rounded-2xl px-4 py-3 text-left text-sm font-medium ${b.id === current?.id ? "bg-brand-50 text-brand-700" : "text-slate-700 hover:bg-slate-100"}`
                }
              >
                <div className="font-semibold">{b.name}</div>
                <div className="text-xs text-slate-500">{b.category} · {b.city ?? "—"}</div>
              </button>
            ))}
            <button
              onClick={() => router.push("/dashboard/onboarding")}
              className="mt-2 w-full rounded-2xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Add a location
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
