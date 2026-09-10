"use client";

import { useCallback, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
/** Mémoïse le parse par clé : getSnapshot doit rendre une référence stable. */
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
      // Entrée illisible : on reste sur la valeur par défaut.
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
 * localStorage typé, branché sur useSyncExternalStore : rend `initialValue` au
 * rendu serveur puis la valeur stockée après l'hydratation, sans flash.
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
        // Quota plein ou stockage refusé : l'état ne survit pas au rechargement.
      }
      for (const listener of listeners) listener();
    },
    [key, initialValue],
  );

  return [value, update] as const;
}
