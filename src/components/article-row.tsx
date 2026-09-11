"use client";

import { ArrowUpRightIcon, TagIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import type { Article } from "@/lib/articles";
import { relativeTime } from "@/lib/format";

export function ArticleRow({
  article,
  read,
  onRead,
}: {
  article: Article;
  read: boolean;
  onRead: (id: string) => void;
}) {
  return (
    <li>
      <a
        href={article.url}
        target="_blank"
        rel="noopener noreferrer"
        data-read={read || undefined}
        onClick={() => onRead(article.id)}
        className="group grid grid-cols-[auto_1fr_auto] items-start gap-x-2.5 rounded-xl py-3 pr-3 pl-2 transition-all duration-200 ease-fluid hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:translate-y-px data-read:opacity-45 data-read:hover:opacity-70"
      >
        <span className="mt-2 flex size-1.5 shrink-0 items-center justify-center">
          {read ? null : (
            <>
              <span className="size-1.5 rounded-full bg-foreground" aria-hidden />
              <span className="sr-only">Non lu</span>
            </>
          )}
        </span>

        <div className="min-w-0">
          {/* Releases are things to act on, so they read louder than reading
              material. */}
          {article.cadence === "release" ? (
            <Badge variant="secondary" className="max-w-full font-normal">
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

          <h3 className="mt-1.5 text-base leading-snug font-medium text-pretty decoration-input decoration-1 underline-offset-4 group-hover:underline">
            {article.title}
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
            {relativeTime(article.publishedAt)}
          </time>
          <ArrowUpRightIcon
            className="size-3.5 text-muted-foreground opacity-0 transition-opacity duration-200 ease-fluid group-hover:opacity-100"
            aria-hidden
          />
        </span>
      </a>
    </li>
  );
}
