import React, { useState } from "react";
import { cn } from "../utils/cn";
import { useStore } from "../store";
import {
  IconBell,
  IconBox,
  IconCalendar,
  IconChart,
  IconDashboard,
  IconLogout,
  IconMenu,
  IconReceipt,
  IconSearch,
  IconSettings,
  IconStethoscope,
  IconTooth,
  IconUsers,
} from "./Icon";

export type PageKey =
  | "dashboard"
  | "appointments"
  | "patients"
  | "staff"
  | "treatments"
  | "billing"
  | "inventory"
  | "reports"
  | "settings";

const NAV: { key: PageKey; label: string; Icon: React.FC<{ className?: string }> }[] = [
  { key: "dashboard", label: "Dashboard", Icon: IconDashboard },
  { key: "appointments", label: "Appointments", Icon: IconCalendar },
  { key: "patients", label: "Patients", Icon: IconUsers },
  { key: "staff", label: "Staff / Dentists", Icon: IconStethoscope },
  { key: "treatments", label: "Treatments", Icon: IconTooth },
  { key: "billing", label: "Billing", Icon: IconReceipt },
  { key: "inventory", label: "Inventory", Icon: IconBox },
  { key: "reports", label: "Reports", Icon: IconChart },
  { key: "settings", label: "Settings", Icon: IconSettings },
];

export function Layout({
  page,
  setPage,
  onSwitchToWebsite,
  onSwitchToSpecs,
  children,
}: {
  page: PageKey;
  setPage: (p: PageKey) => void;
  onSwitchToWebsite?: () => void;
  onSwitchToSpecs?: () => void;
  children: React.ReactNode;
}) {
  const { currentUser, settings, appointments, inventory } = useStore();
  const [open, setOpen] = useState(false);

  const today = new Date().toISOString().slice(0, 10);
  const todaysCount = appointments.filter((a) => a.date === today && a.status !== "Cancelled").length;
  const lowStock = inventory.filter((i) => i.stock <= i.minStock).length;
  const notifCount = todaysCount + lowStock;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-40 h-screen w-64 bg-white border-r border-slate-200 transition-transform lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-emerald-500 text-white shadow-md">
            <IconTooth className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-slate-800 truncate">Perfect Dental</div>
            <div className="text-[11px] text-slate-500 truncate">Care Center Pokhara</div>
          </div>
        </div>
        <nav className="px-3 py-4 space-y-0.5">
          {NAV.map(({ key, label, Icon }) => {
            const active = page === key;
            return (
              <button
                key={key}
                onClick={() => {
                  setPage(key);
                  setOpen(false);
                }}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition",
                  active
                    ? "bg-sky-50 text-sky-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <Icon className={cn("w-5 h-5", active ? "text-sky-600" : "text-slate-400")} />
                {label}
              </button>
            );
          })}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 border-t border-slate-200 p-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-gradient-to-br from-sky-500 to-violet-500 text-white flex items-center justify-center text-sm font-semibold">
              {currentUser.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium text-slate-800 truncate">{currentUser.name}</div>
              <div className="text-[11px] text-slate-500 capitalize truncate">{currentUser.role.replace("_", " ")}</div>
            </div>
            <button className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50" title="Logout">
              <IconLogout className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Overlay */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-30 bg-slate-900/40" onClick={() => setOpen(false)} />
      )}

      {/* Main */}
      <div className="lg:pl-64">
        {/* Header */}
        <header className="sticky top-0 z-20 bg-white/80 backdrop-blur border-b border-slate-200">
          <div className="h-16 px-4 md:px-6 flex items-center gap-4">
            <button
              className="lg:hidden p-2 rounded-lg hover:bg-slate-100"
              onClick={() => setOpen(true)}
            >
              <IconMenu className="w-5 h-5" />
            </button>
            <div className="flex-1 max-w-md hidden sm:block relative">
              <IconSearch className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search patients, appointments..."
                className="w-full pl-9 pr-3 py-2 bg-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:bg-white"
              />
            </div>
            <div className="ml-auto flex items-center gap-3">
              {onSwitchToSpecs && (
                <button
                  onClick={onSwitchToSpecs}
                  className="bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm flex items-center gap-1.5 transition"
                  title="View Option A Specifications Hub"
                >
                  📑 Option A Specs
                </button>
              )}
              {onSwitchToWebsite && (
                <button
                  onClick={onSwitchToWebsite}
                  className="bg-gradient-to-r from-sky-600 to-emerald-600 hover:from-sky-700 hover:to-emerald-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm flex items-center gap-1.5 transition"
                  title="View Public Customer Website"
                >
                  <IconTooth className="w-4 h-4" /> View Website 🌐
                </button>
              )}
              <div className="hidden md:block text-right border-l border-slate-200 pl-3">
                <div className="text-xs font-semibold text-slate-700">{settings.name}</div>
                <div className="text-[11px] text-slate-400">{new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}</div>
              </div>
              <button className="relative p-2 rounded-lg hover:bg-slate-100 text-slate-600">
                <IconBell className="w-5 h-5" />
                {notifCount > 0 && (
                  <span className="absolute top-1 right-1 h-4 min-w-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {notifCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>

        <main className="p-4 md:p-6 max-w-[1600px] mx-auto">{children}</main>
      </div>
    </div>
  );
}
