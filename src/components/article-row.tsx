"use client";

import { ArrowSquareOutIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import type { Article } from "@/lib/articles";
import { relativeTime } from "@/lib/format";

export function ArticleRow({ article }: { article: Article }) {
  return (
    <li>
      <a
        href={article.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group block rounded-xl px-3 py-3 transition-colors duration-200 ease-fluid hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:translate-y-px"
      >
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="max-w-40 truncate text-muted-foreground"
          >
            {article.source}
          </Badge>
          <time
            dateTime={article.publishedAt}
            suppressHydrationWarning
            className="font-mono text-xs text-muted-foreground"
          >
            {relativeTime(article.publishedAt)}
          </time>
          <ArrowSquareOutIcon
            className="ml-auto size-4 text-muted-foreground opacity-0 transition-opacity duration-200 ease-fluid group-hover:opacity-100"
            aria-hidden
          />
        </div>

        <h2 className="mt-1.5 text-base leading-snug font-medium">
          {article.title}
        </h2>

        {article.excerpt ? (
          <p className="mt-1 truncate text-sm text-muted-foreground">
            {article.excerpt}
          </p>
        ) : null}
      </a>
    </li>
  );
}
