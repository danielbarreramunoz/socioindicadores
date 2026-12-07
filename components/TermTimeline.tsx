"use client";

import type { PresidentPeriod } from "@/types";
import { isOngoing } from "@/lib/stats";

interface Props {
  terms: PresidentPeriod[];
  yearStart: number;
  yearEnd: number;
}

/** Franja proporcional de mandatos: da contexto temporal inmediato arriba del gráfico. */
export default function TermTimeline({ terms, yearStart, yearEnd }: Props) {
  const span = Math.max(1, yearEnd - yearStart + 1);
  const visible = terms.filter(
    (t) => t.endYear > yearStart && t.startYear <= yearEnd,
  );
  if (visible.length === 0) return null;

  return (
    <div className="space-y-1">
      <div className="flex h-7 w-full overflow-hidden rounded-lg ring-1 ring-slate-200 dark:ring-slate-700">
        {visible.map((t) => {
          const start = Math.max(t.startYear, yearStart);
          const end = Math.min(t.endYear, yearEnd + 1);
          const width = ((end - start) / span) * 100;
          const ongoing = isOngoing(t.startYear, t.endYear);
          return (
            <div
              key={t.name}
              style={{ width: `${width}%`, backgroundColor: t.color }}
              className="group relative flex items-center justify-center overflow-hidden border-r border-white/50 dark:border-slate-900/60 last:border-r-0"
              title={`${t.name} (${t.startYear}–${t.endYear})${ongoing ? " · en curso" : ""}${
                t.partyOrCoalition ? ` · ${t.partyOrCoalition}` : ""
              }`}
            >
              {width > 8 && (
                <span className="truncate px-0.5 text-[9px] font-semibold text-slate-900/75">
                  {t.shortName ?? t.name}
                </span>
              )}
              {ongoing && (
                <span
                  className="pointer-events-none absolute inset-0 opacity-50"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(255,255,255,.55) 4px, rgba(255,255,255,.55) 8px)",
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
      <div className="flex justify-between text-[10px] font-medium text-slate-400 dark:text-slate-500">
        <span>{yearStart}</span>
        <span>{yearEnd}</span>
      </div>
    </div>
  );
}
