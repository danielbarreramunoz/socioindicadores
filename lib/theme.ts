export type Theme = "light" | "dark";

const listeners = new Set<() => void>();

export function getTheme(): Theme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function getServerTheme(): Theme {
  return "light";
}

export function subscribeTheme(callback: () => void) {
  listeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== "theme") return;
    const next: Theme = e.newValue === "dark" ? "dark" : "light";
    document.documentElement.classList.toggle("dark", next === "dark");
    listeners.forEach((l) => l());
  };
  const onSystem = (e: MediaQueryListEvent) => {
    try {
      if (localStorage.getItem("theme")) return;
    } catch {
      // sin acceso a storage: sigue el sistema
    }
    document.documentElement.classList.toggle("dark", e.matches);
    listeners.forEach((l) => l());
  };
  window.addEventListener("storage", onStorage);
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", onSystem);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
    media.removeEventListener("change", onSystem);
  };
}

export function setTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // ignorar
  }
  listeners.forEach((l) => l());
}
