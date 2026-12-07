import type { Country, IndicatorSeries } from "@/types";

const BASE = "https://api.worldbank.org/v2";

// Caché en memoria + sessionStorage para evitar peticiones duplicadas
const memoryCache = new Map<string, IndicatorSeries>();
let countriesCache: Country[] | null = null;

function cacheKey(iso3: string, code: string) {
  return `wb:v2:${iso3}:${code}`;
}

function readSession(key: string): IndicatorSeries | null {
  try {
    if (typeof window === "undefined" || !window.sessionStorage) return null;
    const raw = window.sessionStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as IndicatorSeries;
  } catch {
    return null;
  }
}

function writeSession(key: string, value: IndicatorSeries) {
  try {
    if (typeof window === "undefined" || !window.sessionStorage) return;
    window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // cuota llena o storage bloqueado: se ignora, queda memoria
  }
}

interface WBRecord {
  date: string;
  value: number | null;
  country?: { id: string; value: string };
}

interface WBMetadata {
  page?: number;
  pages?: number;
  total?: number;
  lastupdated?: string;
}

export async function fetchIndicator(
  iso3: string,
  code: string,
): Promise<IndicatorSeries> {
  const key = cacheKey(iso3, code);
  if (memoryCache.has(key)) return memoryCache.get(key)!;
  const fromSession = readSession(key);
  if (fromSession) {
    memoryCache.set(key, fromSession);
    return fromSession;
  }

  const url = `${BASE}/country/${iso3}/indicator/${code}?format=json&per_page=100`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Error ${res.status} al consultar ${iso3}/${code}`);
  const json: unknown = await res.json();

  // La API devuelve tupla [metadata, dataArray]
  const metadata: WBMetadata =
    Array.isArray(json) && json[0] && typeof json[0] === "object"
      ? (json[0] as WBMetadata)
      : {};
  const dataArray: WBRecord[] | null | undefined = Array.isArray(json)
    ? (json[1] as WBRecord[] | null)
    : null;

  const points = (Array.isArray(dataArray) ? dataArray : [])
    .filter((d) => d && typeof d.date !== "undefined")
    .map((d) => ({
      year: Number.parseInt(String(d.date), 10),
      value: typeof d.value === "number" ? d.value : null,
    }))
    .filter((p) => Number.isFinite(p.year))
    .sort((a, b) => a.year - b.year);

  const series: IndicatorSeries = {
    code,
    country: iso3,
    points,
    lastUpdated: metadata.lastupdated,
  };
  memoryCache.set(key, series);
  writeSession(key, series);
  return series;
}

export async function fetchCountryIndicators(
  iso3: string,
  codes: string[],
): Promise<IndicatorSeries[]> {
  const results = await Promise.all(
    codes.map((code) =>
      fetchIndicator(iso3, code).catch(
        (): IndicatorSeries => ({ code, country: iso3, points: [] }),
      ),
    ),
  );
  return results;
}

interface WBCountry {
  id: string;
  name: string;
  capitalCity?: string;
  region?: { id: string; value: string };
}

export const FALLBACK_COUNTRIES: Country[] = [
  { id: "CHL", iso3: "CHL", name: "Chile", regionId: "LCN", regionValue: "Latin America & Caribbean" },
  { id: "ARG", iso3: "ARG", name: "Argentina", regionId: "LCN", regionValue: "Latin America & Caribbean" },
  { id: "PER", iso3: "PER", name: "Peru", regionId: "LCN", regionValue: "Latin America & Caribbean" },
  { id: "MEX", iso3: "MEX", name: "Mexico", regionId: "LCN", regionValue: "Latin America & Caribbean" },
  { id: "USA", iso3: "USA", name: "United States", regionId: "NAC", regionValue: "North America" },
  { id: "ESP", iso3: "ESP", name: "Spain", regionId: "ECS", regionValue: "Europe & Central Asia" },
  { id: "BRA", iso3: "BRA", name: "Brazil", regionId: "LCN", regionValue: "Latin America & Caribbean" },
  { id: "COL", iso3: "COL", name: "Colombia", regionId: "LCN", regionValue: "Latin America & Caribbean" },
];

export async function fetchCountries(): Promise<Country[]> {
  if (countriesCache) return countriesCache;
  try {
    if (typeof window !== "undefined") {
      const raw = window.sessionStorage.getItem("wb:v2:countries");
      if (raw) {
        countriesCache = JSON.parse(raw) as Country[];
        return countriesCache;
      }
    }
  } catch {
    // ignorar
  }

  try {
    const res = await fetch(`${BASE}/country?format=json&per_page=300`);
    if (!res.ok) throw new Error(`Error ${res.status}`);
    const json: unknown = await res.json();
    const arr: WBCountry[] | null = Array.isArray(json) ? (json[1] as WBCountry[]) : null;
    const list: Country[] = (Array.isArray(arr) ? arr : [])
      .filter((c) => c && c.id && c.region?.id !== "NA")
      .map((c) => ({
        id: c.id,
        iso3: c.id,
        name: c.name,
        capital: c.capitalCity,
        regionId: c.region?.id ?? "",
        regionValue: c.region?.value ?? "",
      }))
      .sort((a, b) => a.name.localeCompare(b.name, "es"));
    if (list.length === 0) throw new Error("Lista vacía");
    countriesCache = list;
    try {
      if (typeof window !== "undefined")
        window.sessionStorage.setItem("wb:v2:countries", JSON.stringify(list));
    } catch {
      // ignorar
    }
    return list;
  } catch {
    countriesCache = FALLBACK_COUNTRIES;
    return FALLBACK_COUNTRIES;
  }
}
