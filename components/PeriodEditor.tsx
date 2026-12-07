"use client";

import { useState } from "react";
import { Plus, Trash2, PencilLine } from "lucide-react";
import type { PresidentPeriod } from "@/types";
import { TERM_PALETTE } from "@/lib/terms";

interface Props {
  iso3: string;
  customTerms: PresidentPeriod[];
  hasStatic: boolean;
  onAdd: (term: PresidentPeriod) => void;
  onRemove: (name: string) => void;
}

export default function PeriodEditor({ iso3, customTerms, hasStatic, onAdd, onRemove }: Props) {
  const [name, setName] = useState("");
  const [party, setParty] = useState("");
  const [start, setStart] = useState(2010);
  const [end, setEnd] = useState(2014);
  const [color, setColor] = useState(TERM_PALETTE[0]);

  const submit = () => {
    const clean = name.trim();
    if (!clean) return;
    if (end <= start) return;
    onAdd({
      name: clean,
      partyOrCoalition: party.trim() || undefined,
      startYear: start,
      endYear: end,
      color,
    });
    setName("");
    setParty("");
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
      <div className="flex items-center gap-2">
        <PencilLine className="h-4 w-4 text-slate-500 dark:text-slate-400" />
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Mandatos personalizados · {iso3}
        </h3>
      </div>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        {hasStatic
          ? "Este país ya trae periodos precargados. Los que agregues se suman y se guardan en tu navegador (localStorage)."
          : "Este país no tiene periodos precargados. Agrega mandatos para activar las bandas presidenciales y la comparativa."}
      </p>
      <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
        Rango [inicio, fin): el año de fin es el de traspaso y no se incluye en los promedios
        (ej. 2026–2030 cubre 2026 a 2029).
      </p>

      <div className="mt-3 grid gap-2 md:grid-cols-5">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nombre (ej. Gobierno X)"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-2 text-sm outline-none focus:border-blue-400 md:col-span-2"
        />
        <input
          value={party}
          onChange={(e) => setParty(e.target.value)}
          placeholder="Partido / coalición (opcional)"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-2 text-sm outline-none focus:border-blue-400 md:col-span-1"
        />
        <div className="flex gap-2">
          <input
            type="number"
            value={start}
            onChange={(e) => setStart(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-2 text-sm outline-none"
            placeholder="Inicio"
            aria-label="Año inicio"
          />
          <input
            type="number"
            value={end}
            onChange={(e) => setEnd(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-2 text-sm outline-none"
            placeholder="Fin"
            aria-label="Año fin (traspaso)"
            title="Año de traspaso (no incluido en el promedio del mandato)"
          />
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="h-9 w-10 shrink-0 cursor-pointer rounded-lg border border-slate-200 dark:border-slate-800"
            aria-label="Color"
          />
        </div>
        <button
          type="button"
          onClick={submit}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 dark:bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-700 dark:hover:bg-blue-500"
        >
          <Plus className="h-4 w-4" /> Agregar
        </button>
      </div>

      {customTerms.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {customTerms.map((t) => (
            <span
              key={t.name}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: t.color }} />
              {t.name} ({t.startYear}–{t.endYear})
              <button
                type="button"
                onClick={() => onRemove(t.name)}
                className="text-slate-400 dark:text-slate-500 hover:text-rose-600"
                aria-label={`Eliminar ${t.name}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
        </div>
      ) : (
        <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">Aún no agregaste mandatos para {iso3}.</p>
      )}
    </div>
  );
}
