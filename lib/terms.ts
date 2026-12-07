import { getStaticTerms } from "@/data/presidents";
import type { PresidentPeriod } from "@/types";

function key(iso3: string) {
  return `terms:${iso3}`;
}

// Cache estable por país para useSyncExternalStore
const cache = new Map<string, PresidentPeriod[]>();
const listeners = new Set<() => void>();
export const EMPTY_TERMS: PresidentPeriod[] = [];

function emit() {
  listeners.forEach((l) => l());
}

export function loadCustomTerms(iso3: string): PresidentPeriod[] {
  try {
    if (typeof window === "undefined") return [];
    const raw = window.localStorage.getItem(key(iso3));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as PresidentPeriod[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getCustomTermsSnapshot(iso3: string): PresidentPeriod[] {
  const cached = cache.get(iso3);
  if (cached) return cached;
  const loaded = loadCustomTerms(iso3);
  cache.set(iso3, loaded);
  return loaded;
}

export function getServerTermsSnapshot(): PresidentPeriod[] {
  return EMPTY_TERMS;
}

export function subscribeTerms(callback: () => void) {
  listeners.add(callback);
  let onStorage: ((e: StorageEvent) => void) | null = null;
  if (typeof window !== "undefined") {
    onStorage = (e: StorageEvent) => {
      if (!e.key || e.key.startsWith("terms:")) {
        cache.clear();
        emit();
      }
    };
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(callback);
    if (typeof window !== "undefined" && onStorage) {
      window.removeEventListener("storage", onStorage);
    }
  };
}

export function saveCustomTerms(iso3: string, terms: PresidentPeriod[]) {
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(key(iso3), JSON.stringify(terms));
    }
    cache.set(iso3, terms);
    emit();
  } catch {
    // ignorar
  }
}

export function getEffectiveTerms(iso3: string, custom?: PresidentPeriod[]): PresidentPeriod[] {
  const customs = custom ?? loadCustomTerms(iso3);
  const statics = getStaticTerms(iso3);
  const merged = [...statics, ...customs].sort((a, b) => a.startYear - b.startYear);
  return merged;
}

export const TERM_PALETTE = [
  "#38bdf8",
  "#818cf8",
  "#f472b6",
  "#fb7185",
  "#fbbf24",
  "#f97316",
  "#34d399",
  "#a78bfa",
  "#22d3ee",
  "#94a3b8",
];
