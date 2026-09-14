"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Article } from "@/lib/articles";
import { parseBullets } from "@/lib/format";

export type SummaryState = {
  status: "idle" | "loading" | "done" | "error";
  bullets: string[];
  /** The short reason after "Impossible de résumer cet article", when known. */
  error?: string;
  /** The route's SummaryFailure code, for choosing what to offer next. */
  reason?: string;
  /** Set when the hourly limit refused the request: it gets its own message. */
  rateLimited?: { retryInMinutes?: number };
};

const IDLE: SummaryState = { status: "idle", bullets: [] };

/**
 * Keyed by article id, in memory for the session: a summary survives closing
 * the panel or changing category, not a reload. The server cache makes asking
 * again after a reload free.
 */
const summaries = new Map<string, SummaryState>();
const listeners = new Set<() => void>();

function update(id: string, state: SummaryState) {
  summaries.set(id, state);
  for (const listener of listeners) listener();
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
}

/** Keyed by the route's SummaryFailure codes. */
const REASONS: Partial<Record<string, string>> = {
  blocked: "l'accès est bloqué (paywall ou protection anti-robot)",
  empty:
    "presque aucun texte lisible (paywall, page chargée en JavaScript ou article très court)",
  timeout: "délai dépassé",
  unreachable: "la page est injoignable",
  unsupported: "ce n'est pas une page web",
  invalid: "adresse refusée",
  provider: "le service de résumé est indisponible",
  // rate_limited is not here: a 429 gets its own message, with the wait.
};

async function requestSummary(article: Article) {
  if (summaries.get(article.id)?.status === "loading") return;
  update(article.id, { status: "loading", bullets: [] });

  try {
    const response = await fetch("/api/summary", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ url: article.url }),
    });
    if (response.status === 429) {
      const seconds = Number(response.headers.get("retry-after"));
      update(article.id, {
        status: "error",
        bullets: [],
        rateLimited: {
          retryInMinutes: seconds > 0 ? Math.ceil(seconds / 60) : undefined,
        },
      });
      return;
    }
    if (!response.ok || !response.body) {
      const body = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      update(article.id, {
        status: "error",
        bullets: [],
        error: body?.error ? REASONS[body.error] : undefined,
        reason: body?.error,
      });
      return;
    }

    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    let text = "";
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      text += value;
      update(article.id, { status: "loading", bullets: parseBullets(text) });
    }

    const bullets = parseBullets(text);
    update(
      article.id,
      bullets.length > 0
        ? { status: "done", bullets }
        : { status: "error", bullets: [], error: "le modèle n'en a rien tiré" },
    );
  } catch {
    // Offline, or the stream cut short after the first bullets.
    update(article.id, {
      status: "error",
      bullets: [],
      error: "la connexion a été interrompue",
    });
  }
}

export function useSummary(article: Article) {
  const state = useSyncExternalStore(
    subscribe,
    () => summaries.get(article.id) ?? IDLE,
    () => IDLE,
  );
  const start = useCallback(() => {
    void requestSummary(article);
  }, [article]);
  return { ...state, start };
}
