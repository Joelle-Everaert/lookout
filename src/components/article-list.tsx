"use client";

import { TrayIcon, WarningCircleIcon } from "@phosphor-icons/react";
import { ArticleRow } from "@/components/article-row";
import { EmptyState } from "@/components/empty-state";
import type { Article } from "@/lib/articles";

export function ArticleList({
  articles,
  failed,
}: {
  articles: Article[];
  failed: string[];
}) {
  if (articles.length === 0) {
    return failed.length > 0 ? (
      <EmptyState
        icon={WarningCircleIcon}
        title="Aucun flux n'a répondu"
        description={`Ces sources sont injoignables : ${failed.join(", ")}. Réessayez dans un moment.`}
      />
    ) : (
      <EmptyState
        icon={TrayIcon}
        title="Rien à lire"
        description="Aucune source de cette catégorie n'a publié récemment."
      />
    );
  }

  return (
    <>
      {failed.length > 0 ? (
        <p
          role="status"
          className="mb-2 flex items-start gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm text-muted-foreground"
        >
          <WarningCircleIcon
            className="mt-0.5 size-4 shrink-0 text-destructive"
            aria-hidden
          />
          Sources injoignables : {failed.join(", ")}.
        </p>
      ) : null}

      <ul className="-mx-3 divide-y divide-border">
        {articles.map((article) => (
          <ArticleRow key={article.id} article={article} />
        ))}
      </ul>
    </>
  );
}
