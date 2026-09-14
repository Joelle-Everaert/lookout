import { workspace } from "@/workspaces";

export type Theme = "dark" | "light" | "system";

/** "original" keeps the article's own language: no translation at all. */
export const SUMMARY_LANGUAGES = ["fr", "en", "original"] as const;
export type SummaryLanguage = (typeof SUMMARY_LANGUAGES)[number];

export function isSummaryLanguage(value: unknown): value is SummaryLanguage {
  return SUMMARY_LANGUAGES.some((language) => language === value);
}

export type Settings = {
  readIds: string[];
  disabledSources: string[];
  theme: Theme;
  /** Summarise an article as soon as the reading panel opens it. */
  autoSummarize: boolean;
  summaryLanguage: SummaryLanguage;
  /** Set once the AI summary announcement has been dismissed, so it shows only once. */
  aiAnnouncementSeen: boolean;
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
  // On: opening an article is asking about it. The server caches every
  // summary for 30 days and caps each address at 60 an hour, which is what
  // keeps this from draining the free tier.
  autoSummarize: true,
  summaryLanguage: "fr",
  aiAnnouncementSeen: false,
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
