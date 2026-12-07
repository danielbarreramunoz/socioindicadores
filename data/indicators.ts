import type { IndicatorDef, PillarId } from "@/types";

export const PILLARS: Record<
  PillarId,
  { id: PillarId; title: string; subtitle: string }
> = {
  economia: {
    id: "economia",
    title: "Economía",
    subtitle: "Crecimiento, precios y nivel de ingreso",
  },
  empleo: {
    id: "empleo",
    title: "Empleo",
    subtitle: "Desempleo y calidad del empleo",
  },
  educacion: {
    id: "educacion",
    title: "Educación",
    subtitle: "Gasto y finalización secundaria",
  },
  seguridad: {
    id: "seguridad",
    title: "Seguridad y desarrollo social",
    subtitle: "Homicidios y desigualdad",
  },
};

export const INDICATORS: IndicatorDef[] = [
  {
    code: "NY.GDP.MKTP.KD.ZG",
    label: "Crecimiento del PIB (% anual)",
    shortLabel: "PIB %",
    unit: "%",
    pillar: "economia",
    decimals: 1,
    description: "Tasa de crecimiento anual del PIB a precios de mercado.",
    sourceName: "Cuentas nacionales · WDI",
    betterWhen: "higher",
  },
  {
    code: "FP.CPI.TOTL.ZG",
    label: "Inflación, precios al consumidor (% anual)",
    shortLabel: "Inflación",
    unit: "%",
    pillar: "economia",
    decimals: 1,
    description: "Inflación anual medida por el IPC.",
    sourceName: "FMI WEO / WDI",
    betterWhen: "lower",
  },
  {
    code: "NY.GDP.PCAP.CD",
    label: "PIB per cápita (USD actuales)",
    shortLabel: "PIB pc",
    unit: "USD",
    pillar: "economia",
    decimals: 0,
    description: "PIB dividido por la población, en dólares corrientes.",
    sourceName: "Cuentas nacionales · WDI",
    betterWhen: "higher",
  },
  {
    code: "SL.UEM.TOTL.ZS",
    label: "Tasa de desempleo total (% fuerza laboral)",
    shortLabel: "Desempleo",
    unit: "%",
    pillar: "empleo",
    decimals: 1,
    description: "Porcentaje de la fuerza laboral sin trabajo.",
    sourceName: "OIT · WDI",
    betterWhen: "lower",
  },
  {
    code: "SL.EMP.VULN.ZS",
    label: "Empleo vulnerable (% del empleo total)",
    shortLabel: "Empleo vuln.",
    unit: "%",
    pillar: "empleo",
    decimals: 1,
    description: "Trabajadores familiares y por cuenta propia.",
    sourceName: "OIT · WDI",
    betterWhen: "lower",
  },
  {
    code: "SE.XPD.TOTL.GD.ZS",
    label: "Gasto público en educación (% del PIB)",
    shortLabel: "Gasto educ.",
    unit: "% PIB",
    pillar: "educacion",
    decimals: 1,
    description: "Gasto corriente y de capital en educación.",
    sourceName: "UNESCO UIS · WDI",
    betterWhen: "higher",
  },
  {
    code: "SE.SEC.CMPT.LO.ZS",
    label: "Finalización de secundaria (% cohorte)",
    shortLabel: "Fin. secund.",
    unit: "%",
    pillar: "educacion",
    decimals: 1,
    description: "Tasa de finalización del ciclo secundario bajo.",
    sourceName: "UNESCO UIS · WDI",
    betterWhen: "higher",
  },
  {
    code: "VC.IHR.PSRC.P5",
    label: "Homicidios intencionales (por 100.000 hab.)",
    shortLabel: "Homicidios",
    unit: "c/100k",
    pillar: "seguridad",
    decimals: 1,
    description: "Homicidios intencionales por cada 100.000 habitantes.",
    sourceName: "UNODC · WDI",
    betterWhen: "lower",
  },
  {
    code: "SI.POV.GINI",
    label: "Índice de Gini (desigualdad)",
    shortLabel: "Gini",
    unit: "índice",
    pillar: "seguridad",
    decimals: 1,
    description: "0 = igualdad perfecta, 100 = desigualdad máxima.",
    sourceName: "Encuestas de hogares · WDI",
    betterWhen: "lower",
  },
];

export const INDICATOR_MAP: Record<string, IndicatorDef> = Object.fromEntries(
  INDICATORS.map((i) => [i.code, i]),
);

export const INDICATOR_COLORS: Record<string, string> = {
  "NY.GDP.MKTP.KD.ZG": "#2563eb",
  "FP.CPI.TOTL.ZG": "#dc2626",
  "NY.GDP.PCAP.CD": "#059669",
  "SL.UEM.TOTL.ZS": "#d97706",
  "SL.EMP.VULN.ZS": "#7c3aed",
  "SE.XPD.TOTL.GD.ZS": "#0891b2",
  "SE.SEC.CMPT.LO.ZS": "#4d7c0f",
  "VC.IHR.PSRC.P5": "#be123c",
  "SI.POV.GINI": "#475569",
};

export function wbIndicatorUrl(code: string) {
  return `https://data.worldbank.org/indicator/${code}`;
}

export function wbApiUrl(iso3: string, code: string) {
  return `https://api.worldbank.org/v2/country/${iso3}/indicator/${code}?format=json&per_page=100`;
}

export const DEFAULT_COUNTRY = "CHL";
export const MIN_YEAR = 1960;
export const DEFAULT_YEAR_START = MIN_YEAR;
export { CURRENT_YEAR } from "@/lib/stats";
