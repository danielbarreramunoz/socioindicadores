"use client";

import { Search, ChevronDown } from "lucide-react";
import { useMemo, useState } from "react";
import type { Country } from "@/types";
import { CURRENT_YEAR, MIN_YEAR } from "@/data/indicators";

interface Props {
  countries: Country[];
  selectedIso: string;
  onSelect: (iso: string) => void;
  yearStart: number;
  yearEnd: number;
  onYearChange: (start: number, end: number) => void;
  loadingCountries: boolean;
}

export default function FiltersBar({
  countries,
  selectedIso,
  onSelect,
  yearStart,
  yearEnd,
  onYearChange,
  loadingCountries,
}: Props) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return countries.slice(0, 60);
    return countries
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q),
      )
      .slice(0, 60);
  }, [countries, query]);

  const selected = countries.find((c) => c.id === selectedIso);

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm lg:flex-row lg:items-end lg:gap-6">
      <div className="relative w-full lg:max-w-sm">
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          País
        </label>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-2.5 text-left text-sm font-medium text-slate-900 dark:text-slate-100 hover:border-slate-300 dark:hover:border-slate-600"
        >
          <span className="truncate">
            {loadingCountries
              ? "Cargando países…"
              : (selected
                  ? `${selected.name} (${selected.id})`
                  : "Seleccionar país")}
          </span>
          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" />
        </button>
        {open && (
          <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 px-3 py-2">
              <Search className="h-4 w-4 text-slate-400 dark:text-slate-500" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar país… (ej. Chile, Perú)"
                className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />
            </div>
            <div className="max-h-64 overflow-auto py-1">
              {filtered.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    onSelect(c.id);
                    setOpen(false);
                    setQuery("");
                  }}
                  className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800/60 ${
                    c.id === selectedIso
                      ? "bg-blue-50 dark:bg-blue-500/15 font-semibold text-blue-700 dark:text-blue-300"
                      : "text-slate-700 dark:text-slate-300"
                  }`}
                >
                  <span className="truncate">{c.name}</span>
                  <span className="ml-2 rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    {c.id}
                  </span>
                </button>
              ))}
              {filtered.length === 0 && (
                <p className="px-3 py-4 text-sm text-slate-500 dark:text-slate-400">Sin resultados</p>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="grid flex-1 grid-cols-2 gap-3">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Desde
          </label>
          <input
            type="number"
            min={MIN_YEAR}
            max={yearEnd}
            value={yearStart}
            onChange={(e) =>
              onYearChange(
                Math.max(Math.min(Number(e.target.value) || MIN_YEAR, yearEnd), MIN_YEAR),
                yearEnd,
              )
            }
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-2.5 text-sm font-medium outline-none focus:border-blue-400"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Hasta
          </label>
          <input
            type="number"
            min={yearStart}
            max={CURRENT_YEAR}
            value={yearEnd}
            onChange={(e) =>
              onYearChange(yearStart, Math.max(Number(e.target.value) || CURRENT_YEAR, yearStart))
            }
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-2.5 text-sm font-medium outline-none focus:border-blue-400"
          />
        </div>
      </div>

      <div className="flex gap-2 lg:pb-0.5">
        {[
          [MIN_YEAR, CURRENT_YEAR, "1960–hoy"],
          [CURRENT_YEAR - 10, CURRENT_YEAR, "Última década"],
        ].map(([s, e, label]) => (
          <button
            key={label as string}
            type="button"
            onClick={() => onYearChange(s as number, e as number)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
              yearStart === s && yearEnd === e
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600"
            }`}
          >
            {label as string}
          </button>
        ))}
      </div>
    </div>
  );
}
