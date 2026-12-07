"use client";

import { useMemo, useRef, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  LabelList,
} from "recharts";
import { ArrowDown, ArrowUp, CalendarClock, Info, Table2, Trophy } from "lucide-react";
import type { IndicatorSeries, PresidentPeriod } from "@/types";
import { INDICATORS, INDICATOR_MAP, wbIndicatorUrl } from "@/data/indicators";
import { barDomain, formatNumber, isOngoing, periodStats } from "@/lib/stats";

interface Props {
  seriesByCode: Record<string, IndicatorSeries>;
  terms: PresidentPeriod[];
  yearStart: number;
  yearEnd: number;
  loading?: boolean;
}

interface BarDatum {
  name: string;
  color: string;
  ongoing: boolean;
  avg: number | null;
  firstYear: number | null;
  firstValue: number | null;
  lastYear: number | null;
  lastValue: number | null;
  min: { year: number; value: number } | null;
  max: { year: number; value: number } | null;
  net: number | null;
  count: number;
}

interface BarTipProps {
  active?: boolean;
  payload?: { payload?: BarDatum }[];
  decimals: number;
  unit: string;
}

function directionText(def: { betterWhen: "higher" | "lower" }) {
  return def.betterWhen === "higher" ? "Más alto = mejor" : "Más bajo = mejor";
}

function BarTooltip({ active, payload, decimals, unit }: BarTipProps) {
  const d = payload?.[0]?.payload;
  if (!active || !d) return null;
  return (
    <div className="min-w-[190px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 px-3 py-2 text-xs shadow-xl backdrop-blur">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-slate-100">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: d.color }} />
          {d.name}
        </p>
        {d.ongoing && (
          <span className="rounded-full bg-amber-100 dark:bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
            en curso
          </span>
        )}
      </div>
      {d.avg === null ? (
        <p className="mt-1 text-slate-500 dark:text-slate-400">Sin registro en el periodo</p>
      ) : (
        <div className="mt-1.5 space-y-1 text-slate-600 dark:text-slate-300">
          <p className="flex justify-between gap-4">
            <span>Promedio</span>
            <strong className="tabular-nums text-slate-900 dark:text-slate-100">
              {formatNumber(d.avg, decimals)} {unit}
            </strong>
          </p>
          <p className="flex justify-between gap-4">
            <span>
              {d.firstYear} → {d.lastYear}
            </span>
            <span className="tabular-nums">
              {formatNumber(d.firstValue, decimals)} → {formatNumber(d.lastValue, decimals)}
            </span>
          </p>
          <p className="flex justify-between gap-4">
            <span>Variación neta</span>
            <strong className="tabular-nums text-slate-900 dark:text-slate-100">
              {formatNumber(d.net, decimals)} {unit}
            </strong>
          </p>
          {d.min && d.max && (
            <p className="flex justify-between gap-4">
              <span>Rango anual</span>
              <span className="tabular-nums">
                {formatNumber(d.min.value, decimals)} ({d.min.year}) –{" "}
                {formatNumber(d.max.value, decimals)} ({d.max.year})
              </span>
            </p>
          )}
          <p className="border-t border-slate-100 dark:border-slate-800 pt-1 text-[10px] text-slate-400 dark:text-slate-500">
            {d.count} año(s) con dato
          </p>
        </div>
      )}
    </div>
  );
}

export default function PeriodCompare({
  seriesByCode,
  terms,
  yearStart,
  yearEnd,
  loading,
}: Props) {
  const [selected, setSelected] = useState<string[]>(terms.slice(-3).map((t) => t.name));
  const [indicatorCode, setIndicatorCode] = useState<string>(INDICATORS[0].code);
  const [detailName, setDetailName] = useState<string | null>(null);
  const detailRef = useRef<HTMLDivElement>(null);

  const openDetail = (name: string) => {
    setDetailName(name);
    requestAnimationFrame(() => {
      detailRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  };

  const effectiveSelected = useMemo(
    () => terms.filter((t) => selected.includes(t.name)),
    [terms, selected],
  );

  const detailTerm = useMemo(
    () =>
      effectiveSelected.find((t) => t.name === detailName) ??
      effectiveSelected[0] ??
      null,
    [effectiveSelected, detailName],
  );

  const detailRows = useMemo(() => {
    if (!detailTerm) return [];
    const from = Math.max(detailTerm.startYear, yearStart);
    const to = Math.min(detailTerm.endYear - 1, yearEnd);
    const rows: { year: number; values: Record<string, number | null> }[] = [];
    for (let year = from; year <= to; year++) {
      const values: Record<string, number | null> = {};
      INDICATORS.forEach((def) => {
        values[def.code] =
          seriesByCode[def.code]?.points.find((p) => p.year === year)?.value ?? null;
      });
      rows.push({ year, values });
    }
    return rows;
  }, [detailTerm, seriesByCode, yearStart, yearEnd]);

  const activeDef = INDICATOR_MAP[indicatorCode];

  const barData = useMemo<BarDatum[]>(() => {
    const s = seriesByCode[indicatorCode];
    return effectiveSelected.map((t) => {
      const st = s ? periodStats(s.points, t.startYear, t.endYear) : null;
      return {
        name: t.name,
        color: t.color,
        ongoing: isOngoing(t.startYear, t.endYear),
        avg: st?.avg ?? null,
        firstYear: st?.first?.year ?? null,
        firstValue: st?.first?.value ?? null,
        lastYear: st?.last?.year ?? null,
        lastValue: st?.last?.value ?? null,
        min: st?.min ?? null,
        max: st?.max ?? null,
        net: st?.net ?? null,
        count: st?.count ?? 0,
      };
    });
  }, [effectiveSelected, seriesByCode, indicatorCode]);

  const domain = useMemo(
    () => barDomain(barData.map((d) => d.avg ?? NaN)),
    [barData],
  );

  const ongoingWithoutData = barData
    .filter((d) => d.ongoing && d.avg === null)
    .map((d) => d.name);

  const volatility = useMemo(() => {
    let best: {
      name: string;
      min: { year: number; value: number };
      max: { year: number; value: number };
      spread: number;
    } | null = null;
    for (const d of barData) {
      if (!d.min || !d.max) continue;
      const spread = d.max.value - d.min.value;
      if (spread <= 0) continue;
      if (!best || spread > best.spread) {
        best = { name: d.name, min: d.min, max: d.max, spread };
      }
    }
    return best;
  }, [barData]);

  const table = useMemo(() => {
    return INDICATORS.map((def) => {
      const s = seriesByCode[def.code];
      const cols = effectiveSelected.map((t) => {
        const st = s ? periodStats(s.points, t.startYear, t.endYear) : null;
        return {
          ...(st ?? {
            avg: null,
            first: null,
            last: null,
            min: null,
            max: null,
            net: null,
            count: 0,
          }),
          term: t,
        };
      });
      const avgs = cols.map((c) => c.avg).filter((v): v is number => v !== null);
      const best =
        avgs.length > 1
          ? def.betterWhen === "higher"
            ? Math.max(...avgs)
            : Math.min(...avgs)
          : null;
      return { def, cols, best };
    });
  }, [seriesByCode, effectiveSelected]);

  const lastYear = useMemo(() => {
    let max = 0;
    Object.values(seriesByCode).forEach((s) =>
      s.points.forEach((p) => {
        if (p.value !== null && p.year > max) max = p.year;
      }),
    );
    return max || null;
  }, [seriesByCode]);

  const toggle = (name: string) => {
    setSelected((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name],
    );
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
        <div className="h-4 w-1/2 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
        <div className="mt-4 h-64 animate-pulse rounded-xl bg-slate-50 dark:bg-slate-800/60" />
      </div>
    );
  }

  if (terms.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
        No hay mandatos dentro del rango de años seleccionado. Amplía el rango o agrega un mandato
        personalizado más abajo.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            1 · Elige 2 o más mandatos
          </p>
          <span className="text-[11px] text-slate-400 dark:text-slate-500">
            {effectiveSelected.length} seleccionado(s)
          </span>
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {terms.map((t) => {
            const active = selected.includes(t.name);
            const ongoing = isOngoing(t.startYear, t.endYear);
            return (
              <button
                key={t.name}
                type="button"
                onClick={() => toggle(t.name)}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? "border-slate-900 dark:border-blue-500 bg-slate-900 dark:bg-blue-600 text-white shadow-sm"
                    : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800/60"
                }`}
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: t.color }} />
                {t.name}
                <span className={active ? "text-white/60" : "text-slate-400 dark:text-slate-500"}>
                  {t.startYear}–{t.endYear}
                </span>
                {ongoing && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                      active ? "bg-white/20 text-white" : "bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300"
                    }`}
                  >
                    en curso
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Promedio por mandato</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Compara el promedio del periodo para el indicador elegido
            </p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={indicatorCode}
              onChange={(e) => setIndicatorCode(e.target.value)}
              className="max-w-[320px] rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-2 text-sm font-medium outline-none focus:border-blue-400"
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
              title={`Fuente: ${activeDef?.sourceName ?? "Banco Mundial"}`}
              aria-label="Ver fuente del indicador"
            >
              <Info className="h-4 w-4" />
            </a>
          </div>
        </div>

        {effectiveSelected.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Selecciona al menos un mandato para ver el gráfico.
          </div>
        ) : (
          <>
            <div className="mt-3 h-[360px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={barData}
                  margin={{ top: 24, right: 12, bottom: 4, left: 0 }}
                  barCategoryGap="28%"
                >
                  <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--chart-grid)" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12, fill: "var(--chart-axis)" }}
                    tickLine={false}
                    axisLine={{ stroke: "var(--chart-grid)" }}
                    interval={0}
                    height={44}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "var(--chart-axis)" }}
                    tickLine={false}
                    axisLine={false}
                    width={56}
                    domain={domain}
                    tickFormatter={(v: number) =>
                      new Intl.NumberFormat("es-CL", {
                        notation: Math.abs(v) >= 10000 ? "compact" : "standard",
                        maximumFractionDigits: 1,
                      }).format(v)
                    }
                  />
                  <Tooltip
                    content={
                      <BarTooltip
                        decimals={activeDef?.decimals ?? 1}
                        unit={activeDef?.unit ?? ""}
                      />
                    }
                    cursor={{ fill: "var(--chart-hover)", stroke: "none" }}
                  />
                  <ReferenceLine y={0} stroke="var(--chart-grid)" />
                  <Bar dataKey="avg" radius={[6, 6, 0, 0]} maxBarSize={72}>
                    {barData.map((d) => (
                      <Cell
                        key={d.name}
                        fill={d.color}
                        stroke={detailTerm?.name === d.name ? "var(--foreground)" : "transparent"}
                        strokeWidth={detailTerm?.name === d.name ? 2 : 0}
                        onClick={() => openDetail(d.name)}
                        className="cursor-pointer"
                      />
                    ))}
                    <LabelList
                      dataKey="avg"
                      position="top"
                      formatter={(value) =>
                        typeof value === "number"
                          ? formatNumber(value, activeDef?.decimals ?? 1)
                          : "s/d"
                      }
                      style={{ fontSize: 11, fontWeight: 700, fill: "var(--foreground)" }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
              Unidad: {activeDef?.unit} · {activeDef?.sourceName} · el eje parte en cero para que
              todas las barras sean visibles.{" "}
              {lastYear ? `Datos disponibles hasta ${lastYear}.` : ""} Haz clic en una barra para
              ver el detalle anual.
            </p>
            {ongoingWithoutData.length > 0 && (
              <p className="mt-1 rounded-lg bg-amber-50 px-2 py-1 text-[11px] text-amber-700 dark:bg-amber-500/15 dark:text-amber-200">
                {ongoingWithoutData.join(", ")} está en curso y aún no tiene dato anual publicado
                para este indicador; aparecerá cuando el Banco Mundial lo actualice.
              </p>
            )}
            {volatility && (
              <p className="mt-1 flex items-start gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                <Info className="mt-0.5 h-3 w-3 shrink-0" />
                <span>
                  El promedio puede ocultar crisis y rebotes:{" "}
                  <strong className="font-semibold text-slate-700 dark:text-slate-200">
                    {volatility.name}
                  </strong>{" "}
                  tuvo un rango anual de{" "}
                  <strong className="font-semibold text-slate-700 dark:text-slate-200">
                    {formatNumber(volatility.min.value, activeDef?.decimals ?? 1)} ({volatility.min.year})
                  </strong>{" "}
                  a{" "}
                  <strong className="font-semibold text-slate-700 dark:text-slate-200">
                    {formatNumber(volatility.max.value, activeDef?.decimals ?? 1)} ({volatility.max.year})
                  </strong>{" "}
                  {activeDef?.unit}. Haz clic en su barra para ver el detalle año a año.
                </span>
              </p>
            )}
          </>
        )}
      </div>

      {detailTerm && (
        <div
          ref={detailRef}
          className="scroll-mt-24 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-slate-100">
                <Table2 className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                Detalle anual · {detailTerm.name}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {detailTerm.partyOrCoalition ? `${detailTerm.partyOrCoalition} · ` : ""}
                {detailTerm.startYear}–{detailTerm.endYear} · {detailRows.length} año(s) en el
                rango seleccionado
              </p>
            </div>
            {effectiveSelected.length > 1 && (
              <select
                value={detailTerm.name}
                onChange={(e) => setDetailName(e.target.value)}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-2 text-sm font-medium outline-none focus:border-blue-400"
                aria-label="Elegir mandato para el detalle anual"
              >
                {effectiveSelected.map((t) => (
                  <option key={t.name} value={t.name}>
                    {t.name} ({t.startYear}–{t.endYear})
                  </option>
                ))}
              </select>
            )}
          </div>

          {detailRows.length === 0 ? (
            <p className="mt-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No hay años de este mandato dentro del rango seleccionado.
            </p>
          ) : (
            <div className="mt-3 max-h-[380px] overflow-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full min-w-[980px] text-xs">
                <thead className="sticky top-0 z-20">
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-right text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <th className="sticky left-0 z-30 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-left">
                      Año
                    </th>
                    {INDICATORS.map((def) => (
                      <th
                        key={def.code}
                        className="px-3 py-2"
                        title={`${def.label} · ${def.unit} · ${directionText(def)} · ${def.sourceName}`}
                        aria-label={`${def.label}. ${directionText(def)}`}
                      >
                        {def.shortLabel}
                        <span className="block text-[9px] font-normal text-slate-400 dark:text-slate-500">
                          {def.unit} · {def.betterWhen === "higher" ? "↑ mejor" : "↓ mejor"}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {detailRows.map((row) => (
                    <tr
                      key={row.year}
                      className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60 dark:border-slate-800/60 dark:hover:bg-slate-800/40"
                    >
                      <td className="sticky left-0 z-10 bg-white dark:bg-slate-900 px-3 py-2 font-semibold text-slate-900 dark:text-slate-100">
                        {row.year}
                      </td>
                      {INDICATORS.map((def) => {
                        const value = row.values[def.code];
                        return (
                          <td
                            key={def.code}
                            className={`px-3 py-2 text-right tabular-nums ${
                              value === null
                                ? "text-slate-300 dark:text-slate-600"
                                : "text-slate-700 dark:text-slate-300"
                            }`}
                            title={
                              value === null
                                ? "Sin registro"
                                : `${def.label}: ${formatNumber(value, def.decimals)} ${def.unit}`
                            }
                          >
                            {value === null ? "—" : formatNumber(value, def.decimals)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="pt-2 text-[10px] text-slate-400 dark:text-slate-500">
            — = sin registro · ↑ más alto es mejor · ↓ más bajo es mejor · pasa el cursor sobre un
            encabezado para ver el nombre completo · haz clic en otra barra o usa el selector para
            cambiar de mandato.
          </p>
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-left text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
              <th className="px-4 py-3">Indicador</th>
              {effectiveSelected.map((t) => (
                <th
                  key={t.name}
                  className="px-4 py-3"
                  title={`${t.name}${
                    t.partyOrCoalition ? ` · ${t.partyOrCoalition}` : ""
                  } · ${t.startYear}–${t.endYear}`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full" style={{ background: t.color }} />
                    {t.name}
                    {isOngoing(t.startYear, t.endYear) && (
                      <span className="rounded-full bg-amber-100 dark:bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-bold normal-case text-amber-700 dark:text-amber-300">
                        en curso
                      </span>
                    )}
                  </span>
                  <span className="block text-[11px] font-normal normal-case">
                    {t.startYear}–{t.endYear}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.map(({ def, cols, best }) => (
              <tr key={def.code} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60 dark:border-slate-800/60 dark:hover:bg-slate-800/40">
                <td className="px-4 py-3">
                  <a
                    href={wbIndicatorUrl(def.code)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-slate-800 dark:text-slate-200 hover:text-blue-700"
                    title={`${def.label} · ${directionText(def)} · ${def.sourceName}`}
                    aria-label={`${def.label}. ${directionText(def)}. Fuente: ${def.sourceName}`}
                  >
                    {def.shortLabel}
                  </a>
                  <p className="mt-0.5 flex items-center gap-1 text-[10px] text-slate-400 dark:text-slate-500">
                    <span>{def.unit}</span>
                    <span aria-hidden>·</span>
                    {def.betterWhen === "higher" ? (
                      <ArrowUp className="h-2.5 w-2.5" aria-hidden />
                    ) : (
                      <ArrowDown className="h-2.5 w-2.5" aria-hidden />
                    )}
                    <span>{directionText(def)}</span>
                  </p>
                </td>
                {cols.map((c) => {
                  const isBest = best !== null && c.avg === best;
                  const netImproves =
                    c.net === null || c.net === 0
                      ? null
                      : def.betterWhen === "higher"
                        ? c.net > 0
                        : c.net < 0;
                  return (
                    <td key={c.term.name} className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                      {c.avg === null ? (
                        <span className="text-slate-400 dark:text-slate-500">
                          {isOngoing(c.term.startYear, c.term.endYear)
                            ? "Sin dato anual aún"
                            : "Sin registro"}
                        </span>
                      ) : (
                        <span className="block space-y-0.5">
                          <span className="flex items-center gap-1 text-sm font-bold text-slate-900 dark:text-slate-100">
                            {formatNumber(c.avg, def.decimals)}
                            {isBest && <Trophy className="h-3 w-3 text-amber-500" />}
                          </span>
                          <span className="block">
                            {c.first && c.last
                              ? `${formatNumber(c.first.value, def.decimals)} (${c.first.year}) → ${formatNumber(
                                  c.last.value,
                                  def.decimals,
                                )} (${c.last.year})`
                              : "—"}
                          </span>
                          <span
                            className={`inline-block rounded-full px-1.5 py-0.5 font-semibold ${
                              netImproves === null
                                ? "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                                : netImproves
                                  ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                  : "bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300"
                            }`}
                          >
                            neta {formatNumber(c.net, def.decimals)}
                          </span>
                          {c.term && isOngoing(c.term.startYear, c.term.endYear) && (
                            <span className="ml-1 inline-flex items-center gap-0.5 text-[10px] text-amber-600 dark:text-amber-400">
                              <CalendarClock className="h-3 w-3" /> parcial
                            </span>
                          )}
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="px-4 py-2 text-[11px] text-slate-400 dark:text-slate-500">
          Promedio del periodo (ignora nulos) · inicial = primer dato no nulo del mandato · final =
          último dato no nulo · neta = final − inicial · trofeo = mejor promedio según la dirección
          del indicador · rangos [inicio, fin): el año de traspaso cuenta para el mandato entrante ·
          si un mandato se solapa parcialmente con el rango, el promedio usa solo los años visibles.
        </p>
      </div>
    </div>
  );
}
