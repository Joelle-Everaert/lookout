"use client";

import {
  ArrowUpRightIcon,
  BookmarkSimpleIcon,
  TagIcon,
} from "@phosphor-icons/react";
import { ArticleThumbnail } from "@/components/article-thumbnail";
import { Badge } from "@/components/ui/badge";
import type { Article } from "@/lib/articles";
import { clockTime, relativeTime } from "@/lib/format";

export function ArticleRow({
  article,
  read,
  absoluteTime,
  onRead,
  onUnread,
  saved,
  onToggleSave,
  active,
  onOpen,
}: {
  article: Article;
  /**
   * Left out by a list with no read notion of its own (À lire): the row then
   * drops the dot and always renders at full strength, like an unread one.
   */
  read?: boolean;
  /** Outside today's group, where "hier" only repeats the day header. */
  absoluteTime: boolean;
  onRead?: (id: string) => void;
  onUnread?: (id: string) => void;
  saved: boolean;
  onToggleSave: (article: Article) => void;
  /** The article currently open in the reading panel. */
  active: boolean;
  onOpen: (article: Article) => void;
}) {
  return (
    // The open button is stretched over the whole card rather than wrapping
    // it, so the read toggle, the bookmark and the external link can be real
    // controls instead of ones nested in another.
    <li
      style={read && !active ? { opacity: "var(--read-opacity)" } : undefined}
      // items-center: the thumbnail's height comes from its own aspect-ratio,
      // not from the row, so without this it sits pinned to the top instead
      // of centering against the (usually taller) text block beside it.
      className={`group relative grid grid-cols-[6rem_minmax(0,1fr)] items-center gap-x-4 rounded-xl px-3 py-3.5 transition-[background-color,box-shadow] duration-200 ease-fluid focus-within:bg-card focus-within:ring-1 focus-within:ring-border hover:bg-card hover:ring-1 hover:ring-border sm:grid-cols-[7rem_minmax(0,1fr)] ${
        active ? "bg-accent ring-1 ring-border" : ""
      }`}
    >
      <ArticleThumbnail
        article={article}
        className="aspect-[4/3] rounded-lg text-lg sm:text-xl"
      />

      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex items-center gap-2">
          {onRead && onUnread ? (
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
          ) : null}

          {/* Releases are things to act on, so they read louder than reading
              material. */}
          {article.cadence === "release" ? (
            <Badge
              variant="secondary"
              className="min-w-0 shrink bg-release/10 font-normal text-release"
            >
              <TagIcon aria-hidden />
              <span className="truncate">{article.source}</span>
            </Badge>
          ) : (
            <Badge
              variant="secondary"
              className="min-w-0 shrink bg-accent font-normal text-muted-foreground transition-colors duration-200 ease-fluid group-hover:text-foreground"
            >
              <span className="truncate">{article.source}</span>
            </Badge>
          )}

          <time
            dateTime={article.publishedAt}
            suppressHydrationWarning
            className="ml-auto font-mono text-xs whitespace-nowrap text-muted-foreground"
          >
            {absoluteTime
              ? clockTime(article.publishedAt)
              : relativeTime(article.publishedAt)}
          </time>

          <div className="relative z-10 -my-1 -mr-1 flex items-center">
            {/* The one way straight to the site now that the card opens the
                reading panel. */}
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onRead?.(article.id)}
              title="Ouvrir l'article original"
              className="flex size-7 items-center justify-center rounded-full text-muted-foreground transition-[color,scale] duration-200 ease-fluid hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none active:scale-90"
            >
              <ArrowUpRightIcon className="size-4" aria-hidden />
              <span className="sr-only">
                Ouvrir l&apos;article original (nouvel onglet)
              </span>
            </a>

            <button
              type="button"
              aria-pressed={saved}
              onClick={() => onToggleSave(article)}
              className={`flex size-7 items-center justify-center rounded-full transition-[color,scale] duration-200 ease-fluid hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none active:scale-90 ${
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
        </div>

        <h3
          className={`text-base leading-snug font-medium tracking-[-0.01em] text-pretty ${read && !active ? "text-muted-foreground" : ""}`}
        >
          <button
            type="button"
            aria-expanded={active}
            onClick={() => onOpen(article)}
            className="text-left decoration-input decoration-1 underline-offset-4 after:absolute after:inset-0 after:rounded-xl group-hover:underline focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
          >
            {article.title}
          </button>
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
