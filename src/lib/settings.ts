export type Theme = "dark" | "light" | "system";

export type Settings = {
  readIds: string[];
  disabledSources: string[];
  theme: Theme;
};

export const SETTINGS_KEY = "veille.settings";

export const DEFAULT_SETTINGS: Settings = {
  readIds: [],
  disabledSources: [],
  theme: "dark",
};

/** On ne garde que les 1000 derniers articles lus. */
export const MAX_READ_IDS = 1000;

export function prefersDark(theme: Theme): boolean {
  if (theme === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  return theme === "dark";
}

export function applyTheme(theme: Theme): void {
  document.documentElement.classList.toggle("dark", prefersDark(theme));
}

/**
 * Exécuté en bloquant avant le premier paint pour éviter le flash de thème.
 * Doit rester en ES5 et sans dépendance.
 */
export const THEME_SCRIPT = `try{var s=JSON.parse(localStorage.getItem("${SETTINGS_KEY}")||"{}");var t=s.theme||"${DEFAULT_SETTINGS.theme}";var d=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){document.documentElement.classList.add("dark")}`;
