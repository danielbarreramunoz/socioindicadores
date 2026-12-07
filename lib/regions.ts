const REGION_LABELS: Record<string, string> = {
  "Latin America & Caribbean": "América Latina y el Caribe",
  "North America": "Norteamérica",
  "Europe & Central Asia": "Europa y Asia Central",
  "East Asia & Pacific": "Asia Oriental y el Pacífico",
  "South Asia": "Asia Meridional",
  "Sub-Saharan Africa": "África Subsahariana",
  "Middle East & North Africa": "Oriente Medio y Norte de África",
};

export function regionLabel(value?: string): string {
  if (!value) return "";
  return REGION_LABELS[value.trim()] ?? value;
}
