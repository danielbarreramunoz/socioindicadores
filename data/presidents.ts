import type { PresidentPeriod } from "@/types";

/**
 * Periodos presidenciales precargados.
 * Extensible: agrega un nuevo ISO3 con el mismo formato.
 * Convención anual: [startYear, endYear) — el año de término es el de traspaso
 * y se asigna al mandato entrante (ej. Boric 2022–2026 cubre 2022–2025;
 * Kast 2026–2030 cubre 2026 en adelante).
 * Los periodos custom del usuario (localStorage) se fusionan en tiempo de ejecución.
 */
export const PRESIDENT_TERMS: Record<string, PresidentPeriod[]> = {
  CHL: [
    { name: "Alessandri", shortName: "Alessandri", partyOrCoalition: "Independiente / derecha", startYear: 1958, endYear: 1964, color: "#facc15" },
    { name: "Frei Montalva", shortName: "Frei M.", partyOrCoalition: "Democracia Cristiana", startYear: 1964, endYear: 1970, color: "#22d3ee" },
    { name: "Allende", shortName: "Allende", partyOrCoalition: "Unidad Popular", startYear: 1970, endYear: 1973, color: "#f87171" },
    { name: "Pinochet", shortName: "Pinochet", partyOrCoalition: "Régimen militar", startYear: 1973, endYear: 1990, color: "#94a3b8" },
    { name: "Aylwin", partyOrCoalition: "Concertación / PDC", startYear: 1990, endYear: 1994, color: "#38bdf8" },
    { name: "Frei Ruiz-Tagle", shortName: "Frei", partyOrCoalition: "Concertación / PDC", startYear: 1994, endYear: 2000, color: "#818cf8" },
    { name: "Lagos", partyOrCoalition: "Concertación / PPD-PS", startYear: 2000, endYear: 2006, color: "#f472b6" },
    { name: "Bachelet I", partyOrCoalition: "Concertación", startYear: 2006, endYear: 2010, color: "#fb7185" },
    { name: "Piñera I", partyOrCoalition: "Coalición por el Cambio", startYear: 2010, endYear: 2014, color: "#fbbf24" },
    { name: "Bachelet II", partyOrCoalition: "Nueva Mayoría", startYear: 2014, endYear: 2018, color: "#f97316" },
    { name: "Piñera II", partyOrCoalition: "Chile Vamos", startYear: 2018, endYear: 2022, color: "#34d399" },
    { name: "Boric", partyOrCoalition: "Apruebo Dignidad", startYear: 2022, endYear: 2026, color: "#a78bfa" },
    { name: "Kast", partyOrCoalition: "Partido Republicano", startYear: 2026, endYear: 2030, color: "#14b8a6" },
  ],
  ARG: [
    { name: "Menem", partyOrCoalition: "PJ", startYear: 1989, endYear: 1999, color: "#38bdf8" },
    { name: "De la Rúa", partyOrCoalition: "Alianza", startYear: 1999, endYear: 2001, color: "#fbbf24" },
    { name: "Duhalde", partyOrCoalition: "PJ", startYear: 2002, endYear: 2003, color: "#94a3b8" },
    { name: "N. Kirchner", shortName: "Kirchner", partyOrCoalition: "Frente para la Victoria", startYear: 2003, endYear: 2007, color: "#f472b6" },
    { name: "C. Fernández I", shortName: "CFK I", partyOrCoalition: "FPV", startYear: 2007, endYear: 2011, color: "#fb7185" },
    { name: "C. Fernández II", shortName: "CFK II", partyOrCoalition: "FPV", startYear: 2011, endYear: 2015, color: "#f97316" },
    { name: "Macri", partyOrCoalition: "Cambiemos", startYear: 2015, endYear: 2019, color: "#fbbf24" },
    { name: "A. Fernández", shortName: "Fernández", partyOrCoalition: "Frente de Todos", startYear: 2019, endYear: 2023, color: "#34d399" },
    { name: "Milei", partyOrCoalition: "La Libertad Avanza", startYear: 2023, endYear: 2027, color: "#a78bfa" },
  ],
  USA: [
    { name: "Bush Sr.", partyOrCoalition: "Republicano", startYear: 1989, endYear: 1993, color: "#fbbf24" },
    { name: "Clinton", partyOrCoalition: "Demócrata", startYear: 1993, endYear: 2001, color: "#38bdf8" },
    { name: "Bush Jr.", partyOrCoalition: "Republicano", startYear: 2001, endYear: 2009, color: "#f97316" },
    { name: "Obama", partyOrCoalition: "Demócrata", startYear: 2009, endYear: 2017, color: "#818cf8" },
    { name: "Trump I", partyOrCoalition: "Republicano", startYear: 2017, endYear: 2021, color: "#ef4444" },
    { name: "Biden", partyOrCoalition: "Demócrata", startYear: 2021, endYear: 2025, color: "#34d399" },
    { name: "Trump II", partyOrCoalition: "Republicano", startYear: 2025, endYear: 2029, color: "#f472b6" },
  ],
  PER: [
    { name: "Fujimori", partyOrCoalition: "Cambio 90", startYear: 1990, endYear: 2000, color: "#fbbf24" },
    { name: "Toledo", partyOrCoalition: "Perú Posible", startYear: 2001, endYear: 2006, color: "#38bdf8" },
    { name: "García II", partyOrCoalition: "APRA", startYear: 2006, endYear: 2011, color: "#f472b6" },
    { name: "Humala", partyOrCoalition: "Gana Perú", startYear: 2011, endYear: 2016, color: "#fb7185" },
    { name: "Kuczynski / Vizcarra", shortName: "Kuczynski", partyOrCoalition: "PPK", startYear: 2016, endYear: 2020, color: "#34d399" },
    { name: "Castillo / Boluarte", shortName: "Castillo", partyOrCoalition: "Transición", startYear: 2021, endYear: 2026, color: "#a78bfa" },
  ],
  MEX: [
    { name: "Salinas", partyOrCoalition: "PRI", startYear: 1988, endYear: 1994, color: "#94a3b8" },
    { name: "Zedillo", partyOrCoalition: "PRI", startYear: 1994, endYear: 2000, color: "#38bdf8" },
    { name: "Fox", partyOrCoalition: "PAN", startYear: 2000, endYear: 2006, color: "#818cf8" },
    { name: "Calderón", partyOrCoalition: "PAN", startYear: 2006, endYear: 2012, color: "#fbbf24" },
    { name: "Peña Nieto", partyOrCoalition: "PRI", startYear: 2012, endYear: 2018, color: "#f97316" },
    { name: "López Obrador", shortName: "AMLO", partyOrCoalition: "Morena", startYear: 2018, endYear: 2024, color: "#f472b6" },
    { name: "Sheinbaum", partyOrCoalition: "Morena", startYear: 2024, endYear: 2030, color: "#34d399" },
  ],
};

export function getStaticTerms(iso3: string): PresidentPeriod[] {
  return PRESIDENT_TERMS[iso3] ?? [];
}
