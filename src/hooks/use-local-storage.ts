"use client";

import { useCallback, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
/** Memoises the parse per key: getSnapshot must return a stable reference. */
const cache = new Map<string, { raw: string | null; parsed: unknown }>();

function read<T>(key: string, fallback: T): T {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    return fallback;
  }
  const entry = cache.get(key);
  if (entry && entry.raw === raw) return entry.parsed as T;

  let parsed = fallback;
  if (raw !== null) {
    try {
      parsed = JSON.parse(raw) as T;
    } catch {
      // Unreadable entry: keep the default value.
    }
  }
  cache.set(key, { raw, parsed });
  return parsed;
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

/**
 * Typed localStorage on top of useSyncExternalStore: returns `initialValue`
 * during server render, then the stored value after hydration, with no flash.
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
  const value = useSyncExternalStore(
    subscribe,
    () => read(key, initialValue),
    () => initialValue,
  );

  const update = useCallback(
    (next: T | ((previous: T) => T)) => {
      const previous = read(key, initialValue);
      const resolved =
        typeof next === "function" ? (next as (p: T) => T)(previous) : next;
      const raw = JSON.stringify(resolved);
      cache.set(key, { raw, parsed: resolved });
      try {
        window.localStorage.setItem(key, raw);
      } catch {
        // Quota full or storage denied: the state will not survive a reload.
      }
      for (const listener of listeners) listener();
    },
    [key, initialValue],
  );

  return [value, update] as const;
}
