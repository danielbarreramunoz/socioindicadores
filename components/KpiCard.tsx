"use client";

import { useId } from "react";
import { ExternalLink, Minus, TrendingDown, TrendingUp } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import type { IndicatorPoint } from "@/types";
import { formatNumber, formatSigned } from "@/lib/stats";

interface Props {
  label: string;
  unit: string;
  value: number | null;
  year: number | null;
  yoy: number | null;
  decimals: number;
  loading?: boolean;
  accent: string;
  points?: IndicatorPoint[];
  sourceUrl?: string;
  sourceName?: string;
  betterWhen?: "higher" | "lower";
}

export default function KpiCard({
  label,
  unit,
  value,
  year,
  yoy,
  decimals,
  loading,
  accent,
  points = [],
  sourceUrl,
  sourceName,
  betterWhen = "higher",
}: Props) {
  const gradientId = `spark-${useId().replace(/:/g, "")}`;
  const spark = points
    .filter((p) => p.value !== null)
    .slice(-14)
    .map((p) => ({ year: p.year, value: p.value as number }));

  if (loading) {
    return (
      <div className="animate-pulse rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="h-3 w-2/3 rounded bg-slate-100 dark:bg-slate-800" />
        <div className="mt-3 h-7 w-1/2 rounded bg-slate-100 dark:bg-slate-800" />
        <div className="mt-2 h-3 w-1/3 rounded bg-slate-100 dark:bg-slate-800" />
      </div>
    );
  }

  const Icon = yoy === null ? Minus : yoy > 0 ? TrendingUp : yoy < 0 ? TrendingDown : Minus;
  const improves =
    yoy === null || yoy === 0 ? null : betterWhen === "higher" ? yoy > 0 : yoy < 0;
  const tone =
    improves === null
      ? "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
      : improves
        ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
        : "bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300";

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 dark:hover:border-slate-600 hover:shadow-md">
      <span
        className="absolute inset-x-0 top-0 h-0.5 opacity-70"
        style={{ background: accent }}
      />
      <div className="flex min-w-0 items-center gap-1.5">
        <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: accent }} />
        <p className="truncate text-xs font-medium text-slate-500 dark:text-slate-400" title={label}>
          {label}
        </p>
      </div>

      <div className="mt-1.5 flex items-end justify-between gap-2">
        <div>
          <p className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {value === null ? (
              <span className="text-base font-medium text-slate-400 dark:text-slate-500">Sin registro</span>
            ) : (
              <>
                {formatNumber(value, decimals)}{" "}
                <span className="text-sm font-medium text-slate-400 dark:text-slate-500">{unit}</span>
              </>
            )}
          </p>
          <div className="mt-1.5 flex items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${tone}`}
              title="Variación porcentual respecto al dato anterior disponible; el color indica si el indicador mejora o empeora"
            >
              <Icon className="h-3 w-3" />
              {yoy === null ? "s/d" : `${formatSigned(yoy, 1)} %`}
            </span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500">
              {year ? `dato ${year}` : "sin año válido"}
            </span>
          </div>
        </div>

        {spark.length > 1 && (
          <div className="h-9 w-16 shrink-0" aria-hidden="true">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={spark} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={accent} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={accent} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={accent}
                  strokeWidth={1.8}
                  fill={`url(#${gradientId})`}
                  connectNulls
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="mt-2 flex items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-2 text-[10px]">
        <span
          className="min-w-0 truncate text-slate-400 dark:text-slate-500"
          title={`Fuente: ${sourceName ?? "Banco Mundial"}`}
        >
          Fuente: {sourceName ?? "Banco Mundial"}
        </span>
        {sourceUrl && (
          <a
            href={sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-700"
            aria-label={`Ir a la fuente de ${label}`}
          >
            Ir a la fuente
            <ExternalLink className="h-2.5 w-2.5" />
          </a>
        )}
      </div>
    </div>
  );
}
