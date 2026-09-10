"use client";

import { useCallback, useEffect, useMemo } from "react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import {
  applyTheme,
  DEFAULT_SETTINGS,
  SETTINGS_KEY,
  type Settings,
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

  return { settings, write, setTheme };
}
