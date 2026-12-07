"use client";

import { BookOpen, Database, ExternalLink } from "lucide-react";
import type { IndicatorSeries } from "@/types";
import { INDICATORS, PILLARS, wbApiUrl, wbIndicatorUrl } from "@/data/indicators";
import type { PillarId } from "@/types";

interface Props {
  country: string;
  countryName: string;
  seriesByCode: Record<string, IndicatorSeries>;
}

const API_DOCS =
  "https://datahelpdesk.worldbank.org/knowledgebase/articles/889392-about-the-indicators-api-documentation";

export default function SourcesPanel({ country, countryName, seriesByCode }: Props) {
  const lastUpdated = Object.values(seriesByCode)
    .map((s) => s.lastUpdated)
    .filter(Boolean)
    .sort()
    .at(-1);

  return (
    <section
      id="fuentes"
      className="scroll-mt-24 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Fuentes y metodología</h2>
        </div>
        <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
          {lastUpdated ? `Datos actualizados ${lastUpdated}` : "Banco Mundial · API v2"}
        </span>
      </div>

      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        Todos los indicadores provienen del Banco Mundial (World Development Indicators) vía API v2,
        sin API key. {countryName} ({country}). Los valores pueden diferir de las fuentes nacionales
        por revisiones, cobertura o metodología.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {(Object.keys(PILLARS) as PillarId[]).map((pillarId) => {
          const defs = INDICATORS.filter((d) => d.pillar === pillarId);
          return (
            <div key={pillarId} className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 p-3">
              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {PILLARS[pillarId].title}
              </p>
              <ul className="mt-2 space-y-1.5">
                {defs.map((d) => (
                  <li key={d.code} className="text-xs">
                    <a
                      href={wbIndicatorUrl(d.code)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-start gap-1 font-medium text-slate-700 dark:text-slate-300 hover:text-blue-700"
                    >
                      <span>{d.shortLabel}</span>
                      <ExternalLink className="mt-0.5 h-3 w-3 shrink-0 text-slate-400 dark:text-slate-500 group-hover:text-blue-600" />
                    </a>
                    <span className="block text-[10px] text-slate-400 dark:text-slate-500">{d.sourceName}</span>
                    <code className="block truncate text-[10px] text-slate-400 dark:text-slate-500" title={d.code}>
                      {d.code}
                    </code>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 dark:border-slate-800 pt-3 text-[11px] text-slate-500 dark:text-slate-400">
        <a
          href={wbIndicatorUrl("NY.GDP.MKTP.KD.ZG")}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 hover:text-blue-700 dark:hover:text-blue-300"
        >
          <Database className="h-3.5 w-3.5" /> Portal de datos del Banco Mundial
        </a>
        <a
          href={wbApiUrl(country, "NY.GDP.MKTP.KD.ZG")}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 hover:text-blue-700 dark:hover:text-blue-300"
        >
          <ExternalLink className="h-3.5 w-3.5" /> Ejemplo de respuesta API v2
        </a>
        <a
          href={API_DOCS}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 hover:text-blue-700 dark:hover:text-blue-300"
        >
          <ExternalLink className="h-3.5 w-3.5" /> Documentación de la API
        </a>
        <span className="ml-auto">Licencia: CC BY 4.0</span>
      </div>
    </section>
  );
}
