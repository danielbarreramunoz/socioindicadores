"use client";

import { BarChart3, BookOpen, Compass, Flag, Globe2 } from "lucide-react";
import type { PresidentPeriod } from "@/types";
import ThemeToggle from "@/components/ThemeToggle";

export type Tab = "explorer" | "periods" | "countries" | "sources";

export const NAV_ITEMS: {
  id: Tab;
  label: string;
  short: string;
  icon: typeof Compass;
}[] = [
  { id: "explorer", label: "Explorador", short: "Explorar", icon: Compass },
  { id: "periods", label: "Mandatos", short: "Mandatos", icon: Flag },
  { id: "countries", label: "Comparar países", short: "Países", icon: Globe2 },
  { id: "sources", label: "Fuentes", short: "Fuentes", icon: BookOpen },
];

interface Props {
  active: Tab;
  onChange: (tab: Tab) => void;
  countryName: string;
  countryCode: string;
  currentTerm?: PresidentPeriod;
  lastDataYear: number | null;
}

export default function Sidebar({
  active,
  onChange,
  countryName,
  countryCode,
  currentTerm,
  lastDataYear,
}: Props) {
  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto border-r border-slate-200 bg-white px-4 py-5 lg:flex dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 to-slate-700 text-white shadow-sm dark:from-blue-500 dark:to-blue-700">
          <BarChart3 className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold leading-tight text-slate-900 dark:text-slate-100">
            SocioIndicadores
          </p>
          <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
            Banco Mundial · API v2
          </p>
        </div>
      </div>

      <nav className="mt-8 space-y-1">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
          Analizar
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.id === active;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              title={item.label}
              className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${
                isActive
                  ? "bg-slate-900 text-white shadow-sm dark:bg-blue-600 dark:text-white"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
              {item.id === "sources" && (
                <span
                  className={`ml-auto rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                  }`}
                >
                  9
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="mt-auto space-y-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-800/50">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
            País activo
          </p>
          <p className="mt-1 truncate text-sm font-bold text-slate-900 dark:text-slate-100">
            {countryName}
          </p>
          <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] dark:bg-slate-900">
              {countryCode}
            </span>
            <span>Dato {lastDataYear ?? "s/d"}</span>
          </div>
          {currentTerm && (
            <div
              className="mt-2 rounded-lg px-2 py-1.5 text-[10px] font-semibold text-slate-800 dark:text-slate-100"
              style={{ backgroundColor: `${currentTerm.color}55` }}
            >
              <span className="flex items-center gap-1.5">
                <span
                  className="h-1.5 w-1.5 animate-pulse rounded-full"
                  style={{ backgroundColor: currentTerm.color }}
                />
                Mandato actual: {currentTerm.name}
              </span>
              <span className="mt-0.5 block pl-3 font-normal text-slate-600 dark:text-slate-300">
                {currentTerm.startYear}–{currentTerm.endYear}
              </span>
            </div>
          )}
        </div>

        <ThemeToggle />

        <p className="flex items-center gap-1.5 px-1 text-[10px] text-slate-400 dark:text-slate-500">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          API v2 en vivo · sin key
        </p>
      </div>
    </aside>
  );
}
