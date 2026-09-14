"use client";

import {
  ArrowUpRightIcon,
  BookmarkSimpleIcon,
  TagIcon,
} from "@phosphor-icons/react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import type { Article } from "@/lib/articles";
import { clockTime, monogram, relativeTime } from "@/lib/format";

export function ArticleRow({
  article,
  read,
  absoluteTime,
  onRead,
  onUnread,
  saved,
  onToggleSave,
}: {
  article: Article;
  read: boolean;
  saved: boolean;
  onToggleSave: (article: Article) => void;
  /** Outside today's group, where "hier" only repeats the day header. */
  absoluteTime: boolean;
  onRead: (id: string) => void;
  onUnread: (id: string) => void;
}) {
  // Feeds ship broken and hotlink-blocked image URLs often enough that a
  // plain <img> isn't safe to trust; fall back to the monogram plate rather
  // than let the browser show its own broken-image glyph.
  const [broken, setBroken] = useState(false);
  const showImage = article.thumbnail !== undefined && !broken;

  return (
    // The link is stretched over the whole card rather than wrapping it, so the
    // read toggle can be a real button instead of a control nested in an <a>.
    <li
      style={read ? { opacity: "var(--read-opacity)" } : undefined}
      // items-center: the thumbnail's height comes from its own aspect-ratio,
      // not from the row, so without this it sits pinned to the top instead
      // of centering against the (usually taller) text block beside it.
      className="group relative grid grid-cols-[6rem_minmax(0,1fr)] items-center gap-x-4 rounded-xl px-3 py-3.5 transition-[background-color,box-shadow] duration-200 ease-fluid focus-within:bg-card focus-within:ring-1 focus-within:ring-border hover:bg-card hover:ring-1 hover:ring-border sm:grid-cols-[7rem_minmax(0,1fr)]"
    >
      <span
        aria-hidden
        className="grid aspect-[4/3] place-items-center overflow-hidden rounded-lg bg-[image:var(--thumb)] text-lg font-medium tracking-tight text-primary sm:text-xl"
      >
        {showImage ? (
          // Arbitrary external hosts from ~20 unrelated RSS feeds: not a set
          // next/image's remotePatterns allowlist could ever enumerate.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={article.thumbnail}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setBroken(true)}
            className="size-full object-cover"
          />
        ) : (
          monogram(article.source)
        )}
      </span>

      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-pressed={!read}
            onClick={() => (read ? onUnread(article.id) : onRead(article.id))}
            // before: widens the 6px dot to a 26px target without moving the row.
            className="relative z-10 flex size-1.5 shrink-0 items-center justify-center rounded-full before:absolute before:-inset-2.5 before:rounded-full focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
          >
            <span
              className={`size-1.5 rounded-full ${read ? "ring-1 ring-input ring-inset" : "bg-primary"}`}
              aria-hidden
            />
            <span className="sr-only">
              {read ? "Marquer comme non lu" : "Marquer comme lu"}
            </span>
          </button>

          {/* Releases are things to act on, so they read louder than reading
              material. */}
          {article.cadence === "release" ? (
            <Badge
              variant="secondary"
              className="min-w-0 bg-release/10 font-normal text-release"
            >
              <TagIcon aria-hidden />
              <span className="truncate">{article.source}</span>
            </Badge>
          ) : (
            <Badge
              variant="secondary"
              className="min-w-0 truncate bg-accent font-normal text-muted-foreground transition-colors duration-200 ease-fluid group-hover:text-foreground"
            >
              {article.source}
            </Badge>
          )}

          <time
            dateTime={article.publishedAt}
            suppressHydrationWarning
            className="ml-auto flex items-center gap-1.5 font-mono text-xs whitespace-nowrap text-muted-foreground"
          >
            {absoluteTime
              ? clockTime(article.publishedAt)
              : relativeTime(article.publishedAt)}
            <ArrowUpRightIcon
              className="size-3.5 opacity-0 transition-opacity duration-200 ease-fluid group-hover:opacity-100 group-focus-within:opacity-100"
              aria-hidden
            />
          </time>

          <button
            type="button"
            aria-pressed={saved}
            onClick={() => onToggleSave(article)}
            className={`relative z-10 -my-1 -mr-1 flex size-7 shrink-0 items-center justify-center rounded-full transition-[color,scale] duration-200 ease-fluid hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none active:scale-90 ${
              saved ? "text-primary" : "text-muted-foreground"
            }`}
          >
            <BookmarkSimpleIcon
              className="size-4"
              weight={saved ? "fill" : "regular"}
              aria-hidden
            />
            <span className="sr-only">
              {saved ? "Retirer de À lire" : "Garder pour plus tard"}
            </span>
          </button>
        </div>

        <h3
          className={`text-base leading-snug font-medium tracking-[-0.01em] text-pretty ${read ? "text-muted-foreground" : ""}`}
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
          <p className="line-clamp-2 text-[0.8125rem] leading-relaxed text-muted-foreground">
            {article.excerpt}
          </p>
        ) : null}
      </div>
    </li>
  );
}
