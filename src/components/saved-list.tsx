"use client";

import { ArrowCounterClockwiseIcon, BookmarkSimpleIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { ArticleRow } from "@/components/article-row";
import { EmptyState } from "@/components/empty-state";
import { ReaderPanel } from "@/components/reader-panel";
import { Button } from "@/components/ui/button";
import { type SavedArticle, useSavedArticles } from "@/hooks/use-saved-articles";
import { useSettings } from "@/hooks/use-settings";
import type { Article } from "@/lib/articles";

export function SavedList() {
  const { readIds, markRead, unmarkRead } = useSettings();
  const { saved, restore, unsave } = useSavedArticles();
  /** On this page a tap on the bookmark makes the row vanish, so it can be taken back. */
  const [removed, setRemoved] = useState<SavedArticle>();
  const [open, setOpen] = useState<Article | null>(null);

  const openArticle = (article: Article) => {
    markRead(article.id);
    setOpen(article);
  };

  const remove = (id: string) => {
    setRemoved(saved.find((article) => article.id === id));
    unsave(id);
  };

  const undo = () => {
    if (removed) restore(removed);
    setRemoved(undefined);
  };

  return (
    <>
      <div className="flex min-h-10 flex-wrap items-center gap-2 pt-4">
        <p
          role="status"
          aria-live="polite"
          className="font-mono text-xs text-muted-foreground"
        >
          <span className="text-foreground">{saved.length}</span> article
          {saved.length > 1 ? "s" : ""} gardé{saved.length > 1 ? "s" : ""}
        </p>
        {removed ? (
          <Button variant="ghost" size="sm" className="ml-auto" onClick={undo}>
            <ArrowCounterClockwiseIcon aria-hidden />
            <span className="max-w-48 truncate">Remettre « {removed.title} »</span>
          </Button>
        ) : null}
      </div>

      {saved.length === 0 ? (
        <EmptyState
          icon={BookmarkSimpleIcon}
          title="Rien de côté"
          description="Touchez le signet d'un article pour le garder ici. Il y reste tant que vous ne le retirez pas, bien après avoir quitté son flux."
        />
      ) : (
        <ul className="-mx-3 mt-4 flex flex-col gap-0.5">
          {saved.map((article) => (
            <ArticleRow
              key={article.id}
              article={article}
              read={readIds.has(article.id)}
              absoluteTime={false}
              onRead={markRead}
              onUnread={unmarkRead}
              saved
              onToggleSave={(a) => remove(a.id)}
              active={open?.id === article.id}
              onOpen={openArticle}
            />
          ))}
        </ul>
      )}

      <ReaderPanel
        article={open}
        articles={saved}
        onOpen={openArticle}
        onClose={() => setOpen(null)}
      />
    </>
  );
}
