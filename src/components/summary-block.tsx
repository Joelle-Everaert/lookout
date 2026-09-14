"use client";

import {
  ArrowClockwiseIcon,
  ArrowUpRightIcon,
  HourglassMediumIcon,
  SparkleIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSettings } from "@/hooks/use-settings";
import { useSummary } from "@/hooks/use-summary";
import type { Article } from "@/lib/articles";
import { MAX_CALLS } from "@/lib/rate-limit";

/** Uneven on purpose: three equal bars read as a table, not as sentences. */
const SKELETON_WIDTHS = ["w-full", "w-11/12", "w-3/4"];

/**
 * Failures a retry cannot fix: the page itself has nothing to read here
 * (paywall, JavaScript shell, anti-bot wall, not HTML). The reader is sent to
 * the article instead, where a browser may still get through.
 */
const UNREADABLE = new Set(["empty", "blocked", "unsupported"]);

const LABEL =
  "font-mono text-[0.6875rem] tracking-[0.1em] text-muted-foreground uppercase";

/**
 * The summary under the article's image. No card: a 2px rule on the left is
 * the only chrome, so it reads as part of the article rather than as a widget
 * dropped into it.
 */
export function SummaryBlock({ article }: { article: Article }) {
  const { settings } = useSettings();
  const { status, bullets, error, reason, rateLimited, start } =
    useSummary(article);

  useEffect(() => {
    if (settings.autoSummarize && status === "idle") start();
  }, [settings.autoSummarize, status, start]);

  // Not summarised yet: one quiet line with the weight of the meta line above
  // the title. Nothing is reserved for a summary that may never be asked for.
  if (status === "idle") {
    return (
      <button
        type="button"
        onClick={start}
        className="group/summary -mx-1.5 mt-4 inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 font-mono text-xs text-muted-foreground transition-colors duration-200 ease-fluid hover:text-primary focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
      >
        <SparkleIcon
          className="size-3.5 text-primary"
          weight="fill"
          aria-hidden
        />
        <span className="underline decoration-input decoration-1 underline-offset-4 group-hover/summary:decoration-primary/60">
          Résumer par IA
        </span>
      </button>
    );
  }

  const failed = status === "error";

  return (
    <section
      aria-label="Résumé IA"
      aria-busy={status === "loading"}
      className={`mt-6 border-l-2 pl-4 ${failed ? "border-input" : "border-primary"}`}
    >
      <p className={`flex items-center gap-1.5 ${LABEL}`}>
        <SparkleIcon
          className={`size-3 ${failed ? "" : "text-primary"}`}
          weight="fill"
          aria-hidden
        />
        Résumé IA
      </p>

      {status === "loading" || status === "done" ? (
        <ul className="mt-2 flex flex-col gap-2">
          {bullets.map((bullet, index) => (
            <li
              // Bullets only ever grow at the end while streaming, so the
              // index is a stable key here.
              key={index}
              className="text-[0.9375rem] leading-relaxed text-pretty text-foreground"
            >
              {bullet}
            </li>
          ))}
          {status === "loading"
            ? SKELETON_WIDTHS.slice(bullets.length).map((width) => (
                // Sized to one line of the bullet text, so the block does not
                // jump as each sentence replaces its bar.
                <li key={width} aria-hidden className="flex h-[1.625em] items-center text-[0.9375rem]">
                  <Skeleton className={`h-3 ${width}`} />
                </li>
              ))
            : null}
        </ul>
      ) : null}

      {failed && rateLimited ? (
        <div className="mt-2 flex flex-col items-start gap-3">
          <p className="flex items-start gap-2 text-sm">
            <HourglassMediumIcon
              className="mt-0.5 size-4 shrink-0 text-primary"
              aria-hidden
            />
            <span>
              Limite de résumés atteinte pour l&apos;instant.
              <span className="mt-1 block text-muted-foreground">
                Pour ne pas épuiser le quota gratuit du service de résumé,
                Lookout s&apos;arrête à {MAX_CALLS} résumés par heure.{" "}
                {rateLimited.retryInMinutes
                  ? `Vous pourrez en demander de nouveaux dans ${rateLimited.retryInMinutes} min.`
                  : "Vous pourrez en demander de nouveaux d'ici une heure."}{" "}
                Les articles déjà résumés restent disponibles.
              </span>
            </span>
          </p>
          <Button variant="outline" size="sm" onClick={start}>
            <ArrowClockwiseIcon aria-hidden />
            Réessayer
          </Button>
        </div>
      ) : failed ? (
        <div className="mt-2 flex flex-col items-start gap-3">
          <p className="flex items-start gap-2 text-sm">
            <WarningCircleIcon
              className="mt-0.5 size-4 shrink-0 text-destructive"
              aria-hidden
            />
            <span>
              Impossible de résumer cet article
              {error ? (
                <span className="text-muted-foreground"> : {error}.</span>
              ) : null}
            </span>
          </p>
          {reason && UNREADABLE.has(reason) ? (
            <Button asChild variant="outline" size="sm">
              <a href={article.url} target="_blank" rel="noopener noreferrer">
                Lire l&apos;article
                <ArrowUpRightIcon data-icon="inline-end" aria-hidden />
                <span className="sr-only"> (nouvel onglet)</span>
              </a>
            </Button>
          ) : (
            <Button variant="outline" size="sm" onClick={start}>
              <ArrowClockwiseIcon aria-hidden />
              Réessayer
            </Button>
          )}
        </div>
      ) : null}
    </section>
  );
}
