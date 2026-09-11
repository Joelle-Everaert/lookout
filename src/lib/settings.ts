import { workspace } from "@/workspaces";

export type Theme = "dark" | "light" | "system";

export type Settings = {
  readIds: string[];
  disabledSources: string[];
  theme: Theme;
};

export const SETTINGS_KEY = "lookout.settings";

export const DEFAULT_SETTINGS: Settings = {
  readIds: [],
  // A workspace can ship a source switched off (archi's more niche optional
  // outlets); the reader opts in from Réglages rather than starting flooded.
  disabledSources: workspace.feeds
    .filter((feed) => feed.enabledByDefault === false)
    .map((feed) => feed.id),
  theme: "dark",
};

/** Only the 1000 most recently read articles are kept. */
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
 * Runs blocking before the first paint to avoid a theme flash.
 * Must stay ES5 and dependency free.
 */
export const THEME_SCRIPT = `try{var s=JSON.parse(localStorage.getItem("${SETTINGS_KEY}")||"{}");var t=s.theme||"${DEFAULT_SETTINGS.theme}";var d=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){document.documentElement.classList.add("dark")}`;
