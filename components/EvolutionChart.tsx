"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceArea,
} from "recharts";
import { ExternalLink, Sparkles } from "lucide-react";
import type { IndicatorSeries, PresidentPeriod } from "@/types";
import {
  INDICATOR_MAP,
  INDICATOR_COLORS,
  PILLARS,
  wbIndicatorUrl,
} from "@/data/indicators";
import { formatNumber, isOngoing } from "@/lib/stats";
import TermTimeline from "@/components/TermTimeline";

interface Props {
  pillarId: keyof typeof PILLARS;
  countryName: string;
  series: IndicatorSeries[];
  terms: PresidentPeriod[];
  yearStart: number;
  yearEnd: number;
  loading?: boolean;
}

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
  terms: PresidentPeriod[];
}

function ChartTooltip({ active, payload, label, terms }: TipProps) {
  if (!active || !payload?.length) return null;
  const year = Number(label);
  const term = terms.find((t) => year >= t.startYear && year <= t.endYear);
  return (
    <div className="min-w-[200px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 px-3 py-2 text-xs shadow-xl backdrop-blur">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{year}</p>
        {term && (
          <span
            className="rounded-full px-2 py-0.5 text-[10px] font-semibold text-slate-800 dark:text-slate-200"
            style={{ backgroundColor: `${term.color}55` }}
          >
            {term.name}
          </span>
        )}
      </div>
      <div className="mt-1.5 space-y-1">
        {payload.map((p) => {
          const def = INDICATOR_MAP[String(p.dataKey)];
          const value = p.value;
          return (
            <div key={String(p.dataKey)} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: p.color }}
                />
                {def?.shortLabel ?? p.name}
              </span>
              <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {value === null || value === undefined
                  ? "Sin registro"
                  : `${formatNumber(value, def?.decimals ?? 1)} ${def?.unit ?? ""}`}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function EvolutionChart({
  pillarId,
  countryName,
  series,
  terms,
  yearStart,
  yearEnd,
  loading,
}: Props) {
  const pillar = PILLARS[pillarId];
  const defs = series.map((s) => INDICATOR_MAP[s.code]).filter(Boolean);

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
        <div className="h-4 w-1/3 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
        <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-slate-50 dark:bg-slate-800/60" />
        <div className="mt-4 h-8 animate-pulse rounded-lg bg-slate-50 dark:bg-slate-800/60" />
        <div className="mt-3 h-64 animate-pulse rounded-xl bg-slate-50 dark:bg-slate-800/60" />
      </div>
    );
  }

  const years: number[] = [];
  for (let y = yearStart; y <= yearEnd; y++) years.push(y);

  const byCodeYear = new Map<string, Map<number, number | null>>();
  series.forEach((s) => {
    const m = new Map<number, number | null>();
    s.points.forEach((p) => m.set(p.year, p.value));
    byCodeYear.set(s.code, m);
  });

  const data = years.map((year) => {
    const row: Record<string, number | null> = { year };
    series.forEach((s) => {
      row[s.code] = byCodeYear.get(s.code)?.get(year) ?? null;
    });
    return row;
  });

  const visibleTerms = terms.filter(
    (t) => t.endYear >= yearStart && t.startYear <= yearEnd,
  );

  // Si un pilar mezcla USD con porcentajes, el PIB per cápita usa eje derecho
  const usdCodes = new Set(
    series.filter((s) => INDICATOR_MAP[s.code]?.unit === "USD").map((s) => s.code),
  );
  const hasRightAxis = usdCodes.size > 0 && usdCodes.size < series.length;

  const lastUpdated = series
    .map((s) => s.lastUpdated)
    .filter(Boolean)
    .sort()
    .at(-1);

  const coverage = series
    .map((s) => {
      const valid = s.points.filter((p) => p.value !== null);
      const first = valid[0]?.year;
      const last = valid.at(-1)?.year;
      return `${INDICATOR_MAP[s.code]?.shortLabel ?? s.code}: ${
        first ?? "s/d"
      }–${last ?? "s/d"}`;
    })
    .join(" · ");

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
            {pillar.title}
            <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
              {countryName}
            </span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">{pillar.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {defs.map((d) => (
            <a
              key={d.code}
              href={wbIndicatorUrl(d.code)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 dark:border-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:text-slate-300 hover:border-blue-300 hover:text-blue-700"
              title={`${d.label} · ${d.sourceName}`}
            >
              {d.shortLabel}
              <ExternalLink className="h-2.5 w-2.5" />
            </a>
          ))}
        </div>
      </div>

      <div className="mt-3">
        <TermTimeline terms={terms} yearStart={yearStart} yearEnd={yearEnd} />
      </div>

      <div className="mt-2 h-[340px] w-full xl:h-[400px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: hasRightAxis ? 4 : 12, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--chart-grid)" />
            <XAxis
              dataKey="year"
              tick={{ fontSize: 11, fill: "var(--chart-axis)" }}
              tickLine={false}
              axisLine={{ stroke: "var(--chart-grid)" }}
              tickMargin={8}
              minTickGap={26}
            />
            <YAxis
              yAxisId="left"
              tick={{ fontSize: 11, fill: "var(--chart-axis)" }}
              tickLine={false}
              axisLine={false}
              width={48}
              domain={["auto", "auto"]}
            />
            {hasRightAxis && (
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={{ fontSize: 11, fill: "#059669" }}
                tickLine={false}
                axisLine={false}
                width={52}
                domain={["auto", "auto"]}
                tickFormatter={(v: number) =>
                  new Intl.NumberFormat("es-CL", {
                    notation: "compact",
                    maximumFractionDigits: 1,
                  }).format(v)
                }
              />
            )}
            <Tooltip
              content={<ChartTooltip terms={terms} />}
              cursor={{ stroke: "var(--chart-cursor)", strokeDasharray: "4 4" }}
            />
            <Legend
              iconType="plainline"
              wrapperStyle={{ fontSize: 11, paddingTop: 4, color: "var(--chart-axis)" }}
            />
            {visibleTerms.map((t) => {
              const ongoing = isOngoing(t.startYear, t.endYear);
              const x2 = Math.min(t.endYear, yearEnd) + (ongoing ? 0.6 : 0);
              return (
                <ReferenceArea
                  key={t.name}
                  yAxisId="left"
                  x1={Math.max(t.startYear, yearStart)}
                  x2={x2}
                  fill={t.color}
                  fillOpacity={ongoing ? 0.1 : 0.06}
                  strokeOpacity={0}
                />
              );
            })}
            {series.map((s) => {
              const def = INDICATOR_MAP[s.code];
              const right = usdCodes.has(s.code) && hasRightAxis;
              return (
                <Line
                  key={s.code}
                  yAxisId={right ? "right" : "left"}
                  type="monotone"
                  dataKey={s.code}
                  name={def?.shortLabel ?? s.code}
                  stroke={INDICATOR_COLORS[s.code] ?? "#2563eb"}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, strokeWidth: 2, fill: "#fff" }}
                  connectNulls
                />
              );
            })}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-1 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-2 text-[10px] text-slate-400 dark:text-slate-500">
        <span className="inline-flex items-center gap-1">
          <Sparkles className="h-3 w-3" />
          Bandas = mandatos (pasa el cursor para ver el nombre) · línea continua interpola años sin
          registro
        </span>
        <span>
          Banco Mundial · WDI{lastUpdated ? ` · actualizado ${lastUpdated}` : ""}
          {hasRightAxis ? " · eje derecho en USD" : ""}
        </span>
      </div>
      <p className="mt-0.5 text-[10px] text-slate-400 dark:text-slate-500">
        Cobertura disponible: {coverage}
      </p>
    </div>
  );
}
