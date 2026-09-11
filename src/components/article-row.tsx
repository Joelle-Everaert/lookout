"use client";

import { ArrowUpRightIcon, TagIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import type { Article } from "@/lib/articles";
import { clockTime, relativeTime } from "@/lib/format";

export function ArticleRow({
  article,
  read,
  absoluteTime,
  onRead,
  onUnread,
}: {
  article: Article;
  read: boolean;
  /** Outside today's group, where "hier" only repeats the day header. */
  absoluteTime: boolean;
  onRead: (id: string) => void;
  onUnread: (id: string) => void;
}) {
  return (
    // The link is stretched over the whole row rather than wrapping it, so the
    // read toggle can be a real button instead of a control nested in an <a>.
    <li className="group relative grid grid-cols-[auto_1fr_auto] items-start gap-x-2.5 rounded-xl py-3 pr-3 pl-2 transition-colors duration-200 ease-fluid hover:bg-muted/50 focus-within:bg-muted/50">
      <button
        type="button"
        aria-pressed={!read}
        onClick={() => (read ? onUnread(article.id) : onRead(article.id))}
        // before: widens the 6px dot to a 26px target without moving the grid.
        className="relative z-10 mt-2 flex size-1.5 items-center justify-center rounded-full before:absolute before:-inset-2.5 before:rounded-full focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
      >
        <span
          className={`size-1.5 rounded-full ${read ? "border border-input" : "bg-foreground"}`}
          aria-hidden
        />
        <span className="sr-only">
          {read ? "Marquer comme non lu" : "Marquer comme lu"}
        </span>
      </button>

      <div className="min-w-0">
        {/* Releases are things to act on, so they read louder than reading
            material. */}
        {article.cadence === "release" ? (
          <Badge
            variant="secondary"
            className="max-w-full bg-release/10 font-normal text-release"
          >
            <TagIcon aria-hidden />
            <span className="truncate">{article.source}</span>
          </Badge>
        ) : (
          <Badge
            variant="outline"
            className="max-w-full truncate border-border/70 font-normal text-muted-foreground transition-colors duration-200 ease-fluid group-hover:border-input group-hover:text-foreground"
          >
            {article.source}
          </Badge>
        )}

        <h3
          className={`mt-1.5 text-base leading-snug font-medium text-pretty ${read ? "text-muted-foreground" : ""}`}
        >
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onRead(article.id)}
            className="decoration-input decoration-1 underline-offset-4 after:absolute after:inset-0 after:rounded-xl group-hover:underline focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
          >
            {article.title}
            <span className="sr-only"> (nouvel onglet)</span>
          </a>
        </h3>

        {article.excerpt ? (
          <p className="mt-1 truncate text-sm text-muted-foreground">
            {article.excerpt}
          </p>
        ) : null}
      </div>

      <span className="flex items-center gap-1.5 pt-0.5">
        <time
          dateTime={article.publishedAt}
          suppressHydrationWarning
          className="font-mono text-xs whitespace-nowrap text-muted-foreground"
        >
          {absoluteTime
            ? clockTime(article.publishedAt)
            : relativeTime(article.publishedAt)}
        </time>
        <ArrowUpRightIcon
          className="size-3.5 text-muted-foreground opacity-0 transition-opacity duration-200 ease-fluid group-hover:opacity-100 group-focus-within:opacity-100"
          aria-hidden
        />
      </span>
    </li>
  );
}
