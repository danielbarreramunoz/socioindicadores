"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { BarChart3, Landmark, TriangleAlert } from "lucide-react";
import Sidebar, { NAV_ITEMS } from "@/components/Sidebar";
import type { Tab } from "@/components/Sidebar";
import ThemeToggle from "@/components/ThemeToggle";
import FiltersBar from "@/components/FiltersBar";
import KpiCard from "@/components/KpiCard";
import EvolutionChart from "@/components/EvolutionChart";
import PeriodCompare from "@/components/PeriodCompare";
import CountryCompare from "@/components/CountryCompare";
import PeriodEditor from "@/components/PeriodEditor";
import ExportButtons from "@/components/ExportButtons";
import SourcesPanel from "@/components/SourcesPanel";
import {
  fetchCountries,
  fetchCountryIndicators,
  fetchIndicator,
  FALLBACK_COUNTRIES,
} from "@/services/worldBank";
import {
  INDICATORS,
  INDICATOR_COLORS,
  PILLARS,
  DEFAULT_COUNTRY,
  DEFAULT_YEAR_START,
  CURRENT_YEAR,
  wbIndicatorUrl,
} from "@/data/indicators";
import { getStaticTerms } from "@/data/presidents";
import { isOngoing, lastValid, yearOverYear } from "@/lib/stats";
import { regionLabel } from "@/lib/regions";
import {
  getCustomTermsSnapshot,
  getEffectiveTerms,
  getServerTermsSnapshot,
  saveCustomTerms,
  subscribeTerms,
} from "@/lib/terms";
import type { Country, IndicatorSeries, PresidentPeriod } from "@/types";

const SECTION_META: Record<Tab, { title: string; subtitle: string }> = {
  explorer: {
    title: "Indicadores por pilar",
    subtitle: "Evolución histórica desde 1960 · cobertura variable por indicador",
  },
  periods: {
    title: "Comparativa de mandatos",
    subtitle: "Promedio del periodo, inicial → final y variación neta",
  },
  countries: {
    title: "Comparación entre países",
    subtitle: "Hasta 4 países por indicador, año a año",
  },
  sources: {
    title: "Trazabilidad de datos",
    subtitle: "Enlaces, dataset de origen y fecha de actualización",
  },
};

interface SeriesState {
  country: string;
  map: Record<string, IndicatorSeries>;
}

export default function Dashboard() {
  const [countries, setCountries] = useState<Country[]>(FALLBACK_COUNTRIES);
  const [loadingCountries, setLoadingCountries] = useState(true);
  const [country, setCountry] = useState<string>(DEFAULT_COUNTRY);
  const [yearStart, setYearStart] = useState(DEFAULT_YEAR_START);
  const [yearEnd, setYearEnd] = useState(CURRENT_YEAR);
  const [tab, setTab] = useState<Tab>("explorer");

  const [seriesState, setSeriesState] = useState<SeriesState | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [compareIsos, setCompareIsos] = useState<string[]>(["CHL", "ARG", "PER"]);
  const [compareCode, setCompareCode] = useState<string>(INDICATORS[0].code);
  const [compareData, setCompareData] = useState<Record<string, IndicatorSeries>>({});

  // Países
  useEffect(() => {
    let alive = true;
    fetchCountries()
      .then((list) => {
        if (alive) setCountries(list);
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoadingCountries(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  // Indicadores del país seleccionado (paralelo). El estado de carga se deriva
  // de si los datos guardados corresponden al país actual.
  useEffect(() => {
    let alive = true;
    fetchCountryIndicators(
      country,
      INDICATORS.map((i) => i.code),
    )
      .then((arr) => {
        if (!alive) return;
        const map: Record<string, IndicatorSeries> = {};
        arr.forEach((s) => {
          map[s.code] = s;
        });
        setSeriesState({ country, map });
        setError(null);
      })
      .catch((e) => {
        if (alive) setError(e instanceof Error ? e.message : "Error al cargar indicadores");
      });
    return () => {
      alive = false;
    };
  }, [country]);

  const loadingSeries = seriesState?.country !== country;
  const seriesByCode = useMemo(
    () => (seriesState?.country === country ? seriesState.map : {}),
    [seriesState, country],
  );

  // Mandatos custom desde localStorage vía store externo (sin efectos de sync)
  const customTerms = useSyncExternalStore(
    subscribeTerms,
    useCallback(() => getCustomTermsSnapshot(country), [country]),
    getServerTermsSnapshot,
  );

  const terms = useMemo(
    () => getEffectiveTerms(country, customTerms),
    [country, customTerms],
  );

  // Solo los mandatos que se solapan con el rango de años seleccionado
  const visibleTerms = useMemo(
    () => terms.filter((t) => t.endYear > yearStart && t.startYear <= yearEnd),
    [terms, yearStart, yearEnd],
  );

  const addTerm = useCallback(
    (t: PresidentPeriod) => {
      const current = getCustomTermsSnapshot(country);
      const next = [...current.filter((p) => p.name !== t.name), t].sort(
        (a, b) => a.startYear - b.startYear,
      );
      saveCustomTerms(country, next);
    },
    [country],
  );

  const removeTerm = useCallback(
    (name: string) => {
      const current = getCustomTermsSnapshot(country);
      saveCustomTerms(
        country,
        current.filter((p) => p.name !== name),
      );
    },
    [country],
  );

  // Comparativa de países: se piden solo las combinaciones que faltan.
  const compareNeeded = useMemo(
    () => compareIsos.filter((iso) => !compareData[`${iso}:${compareCode}`]),
    [compareIsos, compareCode, compareData],
  );
  const loadingCompare = compareNeeded.length > 0;

  useEffect(() => {
    if (compareNeeded.length === 0) return;
    let alive = true;
    Promise.allSettled(compareNeeded.map((iso) => fetchIndicator(iso, compareCode))).then(
      (results) => {
        if (!alive) return;
        setCompareData((prev) => {
          const next = { ...prev };
          results.forEach((r, i) => {
            const iso = compareNeeded[i];
            next[`${iso}:${compareCode}`] =
              r.status === "fulfilled"
                ? r.value
                : { code: compareCode, country: iso, points: [] };
          });
          return next;
        });
      },
    );
    return () => {
      alive = false;
    };
  }, [compareNeeded, compareCode]);

  const filteredByCode = useMemo(() => {
    const out: Record<string, IndicatorSeries> = {};
    Object.entries(seriesByCode).forEach(([code, s]) => {
      out[code] = {
        ...s,
        points: s.points.filter((p) => p.year >= yearStart && p.year <= yearEnd),
      };
    });
    return out;
  }, [seriesByCode, yearStart, yearEnd]);

  const csvRows = useMemo(() => {
    const rows: {
      año: number;
      país: string;
      indicador: string;
      código: string;
      valor: number | null;
      fuente: string;
    }[] = [];
    INDICATORS.forEach((def) => {
      filteredByCode[def.code]?.points.forEach((p) => {
        rows.push({
          año: p.year,
          país: country,
          indicador: def.label,
          código: def.code,
          valor: p.value,
          fuente: `Banco Mundial WDI · ${def.sourceName}`,
        });
      });
    });
    return rows;
  }, [filteredByCode, country]);

  const countryName = countries.find((c) => c.id === country)?.name ?? country;
  const region = regionLabel(countries.find((c) => c.id === country)?.regionValue);
  const currentTerm = visibleTerms.find(
    (t) => CURRENT_YEAR >= t.startYear && CURRENT_YEAR < t.endYear,
  );
  const lastDataYear = useMemo(() => {
    let max = 0;
    Object.values(filteredByCode).forEach((s) =>
      s.points.forEach((p) => {
        if (p.value !== null && p.year > max) max = p.year;
      }),
    );
    return max || null;
  }, [filteredByCode]);

  return (
    <div className="min-h-screen lg:flex">
      <Sidebar
        active={tab}
        onChange={setTab}
        countryName={countryName}
        countryCode={country}
        currentTerm={currentTerm}
        lastDataYear={lastDataYear}
      />

      <div className="min-w-0 flex-1">
        {/* Header móvil con navegación horizontal */}
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur lg:hidden dark:border-slate-800 dark:bg-slate-900/90">
          <div className="flex items-center gap-2 px-4 py-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 to-slate-700 text-white shadow-sm dark:from-blue-500 dark:to-blue-700">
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
            <div className="ml-auto">
              <ThemeToggle compact />
            </div>
          </div>
          <nav className="flex gap-1 overflow-x-auto px-2 pb-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === tab;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    isActive
                      ? "bg-slate-900 text-white shadow-sm dark:bg-blue-600"
                      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.short}
                </button>
              );
            })}
          </nav>
        </header>

        <main className="mx-auto w-full max-w-[1500px] px-4 py-4 lg:px-6 lg:py-5">
          <div className="space-y-4">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-white via-white to-slate-50 p-4 shadow-sm sm:p-5 dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900/60">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                    <Landmark className="h-3.5 w-3.5" /> Panorama socioeconómico
                  </p>
                  <h1 className="mt-0.5 truncate text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-slate-100">
                    {countryName}{" "}
                    <span className="align-middle text-sm font-semibold text-slate-400 dark:text-slate-500">
                      ({country})
                    </span>
                  </h1>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {region ? `${region} · ` : ""}
                    {yearStart}–{yearEnd} · {visibleTerms.length} mandatos en rango · Banco
                    Mundial WDI
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {currentTerm && (
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100"
                      style={{ backgroundColor: `${currentTerm.color}55` }}
                    >
                      <span
                        className="h-2 w-2 animate-pulse rounded-full"
                        style={{ backgroundColor: currentTerm.color }}
                      />
                      {currentTerm.name} ·{" "}
                      {isOngoing(currentTerm.startYear, currentTerm.endYear)
                        ? "en curso"
                        : "finalizado"}
                      <span className="font-normal text-slate-600 dark:text-slate-300">
                        {currentTerm.startYear}–{currentTerm.endYear}
                      </span>
                    </span>
                  )}
                  <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                    Último dato: {lastDataYear ?? "s/d"}
                  </span>
                </div>
              </div>
            </div>

            <FiltersBar
              countries={countries}
              selectedIso={country}
              onSelect={setCountry}
              yearStart={yearStart}
              yearEnd={yearEnd}
              onYearChange={(s, e) => {
                setYearStart(s);
                setYearEnd(e);
              }}
              loadingCountries={loadingCountries}
            />

            {error && !loadingSeries && (
              <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-500/10 dark:text-rose-300">
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <p>
                  No se pudieron cargar los datos del Banco Mundial ({error}). Revisa tu conexión e
                  inténtalo de nuevo.
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {SECTION_META[tab].title}
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {SECTION_META[tab].subtitle}
                </p>
              </div>
              {tab !== "sources" && (
                <ExportButtons
                  filenameBase={`socioindicadores_${country}_${yearStart}-${yearEnd}`}
                  csvRows={csvRows}
                  jsonData={{
                    pais: country,
                    rango: [yearStart, yearEnd],
                    fuente: "Banco Mundial API v2 · WDI",
                    indicadores: INDICATORS.map((d) => ({
                      ...d,
                      url: wbIndicatorUrl(d.code),
                      serie: filteredByCode[d.code]?.points ?? [],
                    })),
                  }}
                  disabled={loadingSeries}
                />
              )}
            </div>

            {tab === "explorer" && (
              <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {INDICATORS.map((def) => {
                    const pts = filteredByCode[def.code]?.points ?? [];
                    const last = lastValid(pts);
                    return (
                      <KpiCard
                        key={def.code}
                        label={def.label}
                        unit={def.unit}
                        value={last?.value ?? null}
                        year={last?.year ?? null}
                        yoy={yearOverYear(pts)}
                        decimals={def.decimals}
                        loading={loadingSeries}
                        accent={INDICATOR_COLORS[def.code]}
                        points={pts}
                        sourceUrl={wbIndicatorUrl(def.code)}
                        sourceName={def.sourceName}
                        betterWhen={def.betterWhen}
                      />
                    );
                  })}
                </div>

                <div className="grid gap-4 xl:grid-cols-2">
                  {(Object.keys(PILLARS) as (keyof typeof PILLARS)[]).map((pillarId) => (
                    <EvolutionChart
                      key={pillarId}
                      pillarId={pillarId}
                      countryName={countryName}
                      series={INDICATORS.filter((d) => d.pillar === pillarId)
                        .map((d) => filteredByCode[d.code])
                        .filter(Boolean)}
                      terms={visibleTerms}
                      yearStart={yearStart}
                      yearEnd={yearEnd}
                      loading={loadingSeries}
                    />
                  ))}
                </div>
              </div>
            )}

            {tab === "periods" && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                  <BarChart3 className="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" />
                  <p>
                    Comparando mandatos de <strong>{countryName}</strong> entre {yearStart} y{" "}
                    {yearEnd}. Los promedios ignoran años sin registro y los mandatos en curso se
                    marcan como parciales.
                  </p>
                </div>
                <PeriodCompare
                  key={`${country}-${yearStart}-${yearEnd}`}
                  seriesByCode={filteredByCode}
                  terms={visibleTerms}
                  yearStart={yearStart}
                  yearEnd={yearEnd}
                  loading={loadingSeries}
                />
                <PeriodEditor
                  iso3={country}
                  customTerms={customTerms}
                  hasStatic={getStaticTerms(country).length > 0}
                  onAdd={addTerm}
                  onRemove={removeTerm}
                />
              </div>
            )}

            {tab === "countries" && (
              <CountryCompare
                country={country}
                countries={countries}
                selectedIsos={compareIsos}
                onChange={setCompareIsos}
                indicatorCode={compareCode}
                onIndicatorChange={setCompareCode}
                dataByIso={compareData}
                yearStart={yearStart}
                yearEnd={yearEnd}
                loading={loadingCompare}
              />
            )}

            {tab === "sources" && (
              <SourcesPanel
                country={country}
                countryName={countryName}
                seriesByCode={seriesByCode}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
