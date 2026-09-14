"use client";

import { useCallback, useEffect, useMemo } from "react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import {
  applyTheme,
  DEFAULT_SETTINGS,
  MAX_READ_IDS,
  SETTINGS_KEY,
  type Settings,
  type SummaryLanguage,
  type Theme,
} from "@/lib/settings";

export function useSettings() {
  const [stored, write] = useLocalStorage<Partial<Settings>>(
    SETTINGS_KEY,
    DEFAULT_SETTINGS,
  );

  const settings = useMemo<Settings>(
    () => ({ ...DEFAULT_SETTINGS, ...stored }),
    [stored],
  );

  const theme = settings.theme;

  useEffect(() => {
    applyTheme(theme);
    if (theme !== "system") return;
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => applyTheme("system");
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, [theme]);

  const setTheme = useCallback(
    (next: Theme) => write((previous) => ({ ...previous, theme: next })),
    [write],
  );

  /** Lookups over up to 1000 ids, so keep them out of the render path. */
  const readIds = useMemo(() => new Set(settings.readIds), [settings.readIds]);
  const disabledSources = useMemo(
    () => new Set(settings.disabledSources),
    [settings.disabledSources],
  );

  const markRead = useCallback(
    (...ids: string[]) =>
      write((previous) => {
        const current = previous.readIds ?? [];
        const known = new Set(current);
        const added = ids.filter((id) => !known.has(id));
        if (added.length === 0) return previous;
        // Oldest ids fall off the front once past the cap.
        return {
          ...previous,
          readIds: [...current, ...added].slice(-MAX_READ_IDS),
        };
      }),
    [write],
  );

  const unmarkRead = useCallback(
    (...ids: string[]) =>
      write((previous) => {
        const current = previous.readIds ?? [];
        const removing = new Set(ids);
        const next = current.filter((id) => !removing.has(id));
        if (next.length === current.length) return previous;
        return { ...previous, readIds: next };
      }),
    [write],
  );

  const toggleSource = useCallback(
    (sourceId: string) =>
      write((previous) => {
        const current = previous.disabledSources ?? [];
        return {
          ...previous,
          disabledSources: current.includes(sourceId)
            ? current.filter((id) => id !== sourceId)
            : [...current, sourceId],
        };
      }),
    [write],
  );

  const setAutoSummarize = useCallback(
    (next: boolean) =>
      write((previous) => ({ ...previous, autoSummarize: next })),
    [write],
  );

  const markAiAnnouncementSeen = useCallback(
    () =>
      write((previous) =>
        previous.aiAnnouncementSeen
          ? previous
          : { ...previous, aiAnnouncementSeen: true },
      ),
    [write],
  );

  const setSummaryLanguage = useCallback(
    (next: SummaryLanguage) =>
      write((previous) => ({ ...previous, summaryLanguage: next })),
    [write],
  );

  return {
    settings,
    readIds,
    disabledSources,
    setTheme,
    setAutoSummarize,
    setSummaryLanguage,
    markAiAnnouncementSeen,
    markRead,
    unmarkRead,
    toggleSource,
  };
}
