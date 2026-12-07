"use client";

import { useMemo } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from "recharts";
import { ExternalLink, Globe2, Plus, X } from "lucide-react";
import type { Country, IndicatorSeries } from "@/types";
import { INDICATORS, INDICATOR_MAP, wbIndicatorUrl } from "@/data/indicators";
import { formatNumber } from "@/lib/stats";

interface Props {
  country: string;
  countries: Country[];
  selectedIsos: string[];
  onChange: (isos: string[]) => void;
  indicatorCode: string;
  onIndicatorChange: (code: string) => void;
  dataByIso: Record<string, IndicatorSeries>;
  yearStart: number;
  yearEnd: number;
  loading?: boolean;
}

const LINE_COLORS = ["#2563eb", "#dc2626", "#059669", "#d97706"];

interface TipItem {
  name?: string | number;
  value?: number | null;
  color?: string;
  dataKey?: string | number;
}

interface TipProps {
  active?: boolean;
  payload?: TipItem[];
  label?: string | number;
  unit: string;
  decimals: number;
}

function ChartTooltip({ active, payload, label, unit, decimals }: TipProps) {
  if (!active || !payload?.length) return null;
  const sorted = [...payload].sort((a, b) => (b.value ?? -Infinity) - (a.value ?? -Infinity));
  return (
    <div className="min-w-[190px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 px-3 py-2 text-xs shadow-xl backdrop-blur">
      <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{label}</p>
      <div className="mt-1.5 space-y-1">
        {sorted.map((p) => (
          <div key={String(p.dataKey)} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.color }} />
              {p.name}
            </span>
            <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {p.value === null || p.value === undefined
                ? "Sin registro"
                : `${formatNumber(p.value, decimals)} ${unit}`}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CountryCompare({
  country,
  countries,
  selectedIsos,
  onChange,
  indicatorCode,
  onIndicatorChange,
  dataByIso,
  yearStart,
  yearEnd,
  loading,
}: Props) {
  const def = INDICATOR_MAP[indicatorCode];

  const rows = useMemo(() => {
    const out: { year: number; [iso: string]: number | null | number }[] = [];
    for (let y = yearStart; y <= yearEnd; y++) {
      const row: { year: number; [iso: string]: number | null | number } = { year: y };
      selectedIsos.forEach((iso) => {
        const s = dataByIso[`${iso}:${indicatorCode}`];
        row[iso] = s?.points.find((p) => p.year === y)?.value ?? null;
      });
      out.push(row);
    }
    return out;
  }, [selectedIsos, dataByIso, indicatorCode, yearStart, yearEnd]);

  const toggle = (iso: string) => {
    if (selectedIsos.includes(iso)) {
      onChange(selectedIsos.filter((s) => s !== iso));
    } else if (selectedIsos.length < 4) {
      onChange([...selectedIsos, iso]);
    }
  };

  const nameOf = (iso: string) => countries.find((c) => c.id === iso)?.name ?? iso;
  const presets = ["CHL", "ARG", "PER", "MEX", "BRA", "COL", "USA", "ESP"];
  const lastUpdated = selectedIsos
    .map((iso) => dataByIso[`${iso}:${indicatorCode}`]?.lastUpdated)
    .filter(Boolean)
    .sort()
    .at(-1);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              <Globe2 className="h-3.5 w-3.5" /> Países (máx. 4)
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {selectedIsos.map((iso, i) => (
                <span
                  key={iso}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: LINE_COLORS[i % LINE_COLORS.length] }}
                  />
                  {nameOf(iso)} <span className="text-slate-400 dark:text-slate-500">({iso})</span>
                  <button
                    type="button"
                    onClick={() => toggle(iso)}
                    className="text-slate-400 dark:text-slate-500 hover:text-rose-600"
                    aria-label={`Quitar ${iso}`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
              {selectedIsos.length < 4 && (
                <label className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 focus-within:border-blue-400">
                  <Plus className="h-3.5 w-3.5" />
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) toggle(e.target.value);
                    }}
                    className="max-w-[160px] bg-transparent outline-none"
                    aria-label="Agregar país"
                  >
                    <option value="">Agregar país…</option>
                    {countries
                      .filter((c) => !selectedIsos.includes(c.id))
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.id})
                        </option>
                      ))}
                  </select>
                </label>
              )}
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Indicador
            </label>
            <div className="flex items-center gap-2">
              <select
                value={indicatorCode}
                onChange={(e) => onIndicatorChange(e.target.value)}
                className="max-w-[300px] rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-2 text-sm font-medium outline-none focus:border-blue-400"
              >
                {INDICATORS.map((d) => (
                  <option key={d.code} value={d.code}>
                    {d.label}
                  </option>
                ))}
              </select>
              <a
                href={wbIndicatorUrl(indicatorCode)}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-2 text-slate-500 dark:text-slate-400 hover:border-blue-300 hover:text-blue-700"
                title={`Fuente: ${def?.sourceName ?? "Banco Mundial"}`}
                aria-label="Ver fuente del indicador"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {presets.map((iso) => (
            <button
              key={iso}
              type="button"
              disabled={!selectedIsos.includes(iso) && selectedIsos.length >= 4}
              onClick={() => toggle(iso)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
                selectedIsos.includes(iso)
                  ? "border-blue-600 bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300"
                  : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600"
              }`}
            >
              {nameOf(iso)}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Trayectorias año a año</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">{def?.label}</p>
          </div>
          <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
            {def?.sourceName}
          </span>
        </div>
        <div className="mt-3 h-[420px]">
          {loading ? (
            <div className="h-full animate-pulse rounded-xl bg-slate-50 dark:bg-slate-800/60" />
          ) : selectedIsos.length === 0 ? (
            <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-sm text-slate-400 dark:text-slate-500">
              Agrega al menos un país para comparar
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rows} margin={{ top: 12, right: 12, bottom: 4, left: 0 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--chart-grid)" />
                <XAxis
                  dataKey="year"
                  tick={{ fontSize: 11, fill: "var(--chart-axis)" }}
                  tickLine={false}
                  axisLine={{ stroke: "var(--chart-grid)" }}
                  minTickGap={26}
                  tickMargin={8}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "var(--chart-axis)" }}
                  tickLine={false}
                  axisLine={false}
                  width={56}
                  domain={["auto", "auto"]}
                  tickFormatter={(v: number) =>
                    new Intl.NumberFormat("es-CL", {
                      notation: Math.abs(v) >= 10000 ? "compact" : "standard",
                      maximumFractionDigits: 1,
                    }).format(v)
                  }
                />
                <Tooltip
                  content={
                    <ChartTooltip decimals={def?.decimals ?? 1} unit={def?.unit ?? ""} />
                  }
                  cursor={{ stroke: "var(--chart-cursor)", strokeDasharray: "4 4" }}
                />
                <Legend iconType="plainline" wrapperStyle={{ fontSize: 11, paddingTop: 4, color: "var(--chart-axis)" }} />
                <ReferenceLine y={0} stroke="var(--chart-grid)" />
                {selectedIsos.map((iso, i) => (
                  <Line
                    key={iso}
                    type="monotone"
                    dataKey={iso}
                    name={`${nameOf(iso)} (${iso})`}
                    stroke={LINE_COLORS[i % LINE_COLORS.length]}
                    strokeWidth={2.4}
                    dot={false}
                    activeDot={{ r: 4.5, strokeWidth: 2, fill: "#fff" }}
                    connectNulls
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
        <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
          Línea continua interpola años sin registro ·{" "}
          {lastUpdated ? `Banco Mundial actualizado ${lastUpdated}` : "Banco Mundial API v2"} ·{" "}
          <a
            href={wbIndicatorUrl(indicatorCode)}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-blue-600 dark:hover:text-blue-300"
          >
            ver definición y fuente
          </a>
        </p>
      </div>

      <p className="text-xs text-slate-400 dark:text-slate-500">
        País de referencia: {nameOf(country)} ({country}) · rango {yearStart}–{yearEnd}.
      </p>
    </div>
  );
}
