export type ISO3 = string;

export type PillarId = "economia" | "empleo" | "educacion" | "seguridad";

export interface Country {
  id: ISO3;
  iso3: ISO3;
  name: string;
  capital?: string;
  regionId: string;
  regionValue: string;
}

export interface IndicatorPoint {
  year: number;
  value: number | null;
}

export interface IndicatorSeries {
  code: string;
  country: ISO3;
  points: IndicatorPoint[]; // ordenado asc por año
  lastUpdated?: string;
}

export interface PresidentPeriod {
  name: string;
  shortName?: string;
  partyOrCoalition?: string;
  startYear: number;
  endYear: number;
  color: string;
}

export interface IndicatorDef {
  code: string;
  label: string;
  shortLabel: string;
  unit: string;
  pillar: PillarId;
  decimals: number;
  description: string;
  sourceName: string;
  betterWhen: "higher" | "lower";
}

export interface PeriodStat {
  termName: string;
  avg: number | null;
  first: { year: number; value: number } | null;
  last: { year: number; value: number } | null;
  min: { year: number; value: number } | null;
  max: { year: number; value: number } | null;
  net: number | null;
  count: number;
}
