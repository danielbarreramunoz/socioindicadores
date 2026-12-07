import type { IndicatorPoint, PeriodStat } from "@/types";

export function lastValid(points: IndicatorPoint[]) {
  for (let i = points.length - 1; i >= 0; i--) {
    if (points[i].value !== null) return points[i] as { year: number; value: number };
  }
  return null;
}

export function previousValid(points: IndicatorPoint[], beforeYear: number) {
  const candidates = points.filter((p) => p.year < beforeYear && p.value !== null);
  if (candidates.length === 0) return null;
  const p = candidates[candidates.length - 1];
  return p as { year: number; value: number };
}

export function yearOverYear(points: IndicatorPoint[]): number | null {
  const last = lastValid(points);
  if (!last) return null;
  const prev = previousValid(points, last.year);
  if (!prev || prev.value === 0) return null;
  return ((last.value - prev.value) / Math.abs(prev.value)) * 100;
}

export function periodStats(
  points: IndicatorPoint[],
  startYear: number,
  endYear: number,
): PeriodStat {
  // Convención [startYear, endYear): el año de traspaso pertenece al mandato entrante
  const inRange = points.filter(
    (p) => p.year >= startYear && p.year < endYear && p.value !== null,
  ) as { year: number; value: number }[];

  if (inRange.length === 0) {
    return {
      termName: "",
      avg: null,
      first: null,
      last: null,
      min: null,
      max: null,
      net: null,
      count: 0,
    };
  }
  const sum = inRange.reduce((acc, p) => acc + p.value, 0);
  const first = inRange[0];
  const last = inRange[inRange.length - 1];
  let min = first;
  let max = first;
  for (const p of inRange) {
    if (p.value < min.value) min = p;
    if (p.value > max.value) max = p;
  }
  return {
    termName: "",
    avg: sum / inRange.length,
    first,
    last,
    min,
    max,
    net: last.value - first.value,
    count: inRange.length,
  };
}

export function formatNumber(value: number | null, decimals = 1, fallback = "Sin registro") {
  if (value === null || value === undefined || Number.isNaN(value)) return fallback;
  return new Intl.NumberFormat("es-CL", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatSigned(value: number | null, decimals = 1) {
  if (value === null || Number.isNaN(value)) return "—";
  const sign = value > 0 ? "+" : "";
  return `${sign}${formatNumber(value, decimals)}`;
}

export function formatCompact(value: number) {
  if (!Number.isFinite(value)) return "—";
  if (Math.abs(value) >= 1000) {
    return new Intl.NumberFormat("es-CL", {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(value);
  }
  return new Intl.NumberFormat("es-CL", {
    maximumFractionDigits: Math.abs(value) < 10 ? 1 : 0,
  }).format(value);
}

/** Año de referencia de la app. Actualizar al cambiar de año. */
export const CURRENT_YEAR = 2026;

/** Un mandato está en curso si el año actual cae en [startYear, endYear). */
export function isOngoing(
  startYear: number,
  endYear: number,
  currentYear = CURRENT_YEAR,
) {
  return currentYear >= startYear && currentYear < endYear;
}

/** Dominio de eje Y para barras: incluye el cero y agrega aire para que
 *  ninguna barra quede con altura cero. */
export function barDomain(values: number[]): [number, number] {
  const finite = values.filter((v) => Number.isFinite(v));
  if (finite.length === 0) return [0, 1];
  const min = Math.min(0, ...finite);
  const max = Math.max(0, ...finite);
  const span = max - min || Math.abs(max) || 1;
  const pad = span * 0.18;
  return [min < 0 ? min - pad : 0, max + pad];
}
