"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Code2,
  FileText,
  LayoutDashboard,
  Menu,
  Mic,
  RotateCcw,
  ShieldCheck,
  X,
} from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/resume", label: "Resume Analyzer", icon: FileText },
  { href: "/coding", label: "Coding Helper", icon: Code2 },
  { href: "/interview", label: "English Interview", icon: Mic },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { state, resetDemo } = useDemoStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = state.studentName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#f8fafc] text-slate-900">
      {/* Mobile Header */}
      <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-slate-200 sticky top-0 z-30">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded bg-[#0a2558] text-white font-bold text-xs">
            CS
          </span>
          <div className="leading-none">
            <div className="text-sm font-bold text-[#0a2558]">campus sutras</div>
            <div className="text-[10px] font-medium text-slate-500 uppercase">
              Career Studio
            </div>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="p-2 rounded border border-slate-200 text-slate-600 hover:bg-slate-50"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Left App Sidebar */}
      <aside
        className={`${
          mobileOpen ? "fixed inset-0 z-40 flex" : "hidden"
        } lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 flex-col bg-white border-r border-slate-200`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded bg-[#0a2558] text-white font-bold text-sm tracking-tight">
              CS
            </span>
            <div className="leading-none">
              <div className="text-base font-bold tracking-tight text-[#0a2558]">
                campus sutras
              </div>
              <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mt-0.5">
                Career Studio
              </div>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded border border-slate-200 text-slate-500 hover:bg-slate-50"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#0a2558] text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-[#0a2558]"
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? "text-[#38bdf8]" : "text-slate-400"}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-2.5">
          <div className="rounded bg-slate-50 p-3 border border-slate-200">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#0a2558]">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Demo Student
              </span>
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded bg-[#0a2558] text-white text-xs font-bold shrink-0">
                {initials}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">{state.studentName}</p>
                <p className="text-[11px] text-slate-500 truncate">{state.targetRole}</p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={resetDemo}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded border border-slate-200 bg-white text-xs font-medium text-slate-600 hover:border-[#0a2558] hover:text-[#0a2558] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 text-emerald-600" />
            Reset Demo Data
          </button>
        </div>
      </aside>

      {/* Main Web App Workspace */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        {children}
      </main>
    </div>
  );
}
