"use client";

import {
  ArrowCounterClockwiseIcon,
  ChecksIcon,
  FunnelIcon,
  ProhibitIcon,
  TrayIcon,
  WarningCircleIcon,
  XIcon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { ArticleRow } from "@/components/article-row";
import { EmptyState } from "@/components/empty-state";
import { ReaderPanel } from "@/components/reader-panel";
import { Button } from "@/components/ui/button";
import { useSavedArticles } from "@/hooks/use-saved-articles";
import { useSettings } from "@/hooks/use-settings";
import type { Article } from "@/lib/articles";
import { type Category, feedsFor } from "@/lib/feeds";
import { dayKey, dayLabel, isToday } from "@/lib/format";

type DayGroup = { key: string; articles: Article[] };

/** Articles arrive sorted by date, so each day is one contiguous run. */
function groupByDay(articles: Article[]): DayGroup[] {
  const groups: DayGroup[] = [];
  for (const article of articles) {
    const key = dayKey(article.publishedAt);
    const current = groups.at(-1);
    if (current && current.key === key) current.articles.push(article);
    else groups.push({ key, articles: [article] });
  }
  return groups;
}

export function ArticleList({
  articles,
  failed,
  category,
  focusedSource,
  initialArticleId,
}: {
  articles: Article[];
  failed: string[];
  category: Category;
  /** Feed id from /[category]/[source]. */
  focusedSource?: string;
  /** From a shared link. Gone from the feed once it ages out of the window. */
  initialArticleId?: string;
}) {
  const { readIds, disabledSources, markRead, unmarkRead } = useSettings();
  const { savedIds, save, unsave } = useSavedArticles();
  /** Ids of the last bulk mark, so it can be taken back. */
  const [undoable, setUndoable] = useState<string[]>([]);
  /** A copy rather than an id: it stays open if a filter drops it from the list. */
  const [open, setOpen] = useState<Article | null>(
    () => articles.find((article) => article.id === initialArticleId) ?? null,
  );

  // The address bar follows the reader, so it can be copied as is. Replaced
  // rather than pushed: Back leaves the page, it does not replay articles.
  const listPath = focusedSource
    ? `/${category}/${focusedSource}`
    : `/${category}`;

  const openArticle = (article: Article) => {
    markRead(article.id);
    setOpen(article);
    window.history.replaceState(null, "", `${listPath}/${article.id}`);
  };

  const closeArticle = () => {
    setOpen(null);
    window.history.replaceState(null, "", listPath);
  };

  const feeds = feedsFor(category);
  const activeSources = feeds.filter((feed) => !disabledSources.has(feed.id));
  const requested = feeds.find((feed) => feed.id === focusedSource);
  const focused =
    requested && !disabledSources.has(requested.id) ? requested : undefined;
  const visible = articles.filter(
    (article) =>
      !disabledSources.has(article.sourceId) &&
      (focused === undefined || article.sourceId === focused.id),
  );
  const unread = visible.filter((article) => !readIds.has(article.id));

  const markAllRead = () => {
    const ids = unread.map((article) => article.id);
    markRead(...ids);
    setUndoable(ids);
  };

  const undoBulk = () => {
    unmarkRead(...undoable);
    setUndoable([]);
  };

  if (activeSources.length === 0) {
    return (
      <EmptyState
        icon={FunnelIcon}
        title="Aucune source active"
        description="Toutes les sources de cette catégorie sont désactivées, il n'y a donc rien à récupérer."
      >
        <Button asChild variant="outline">
          <Link href="/reglages">Réactiver des sources</Link>
        </Button>
      </EmptyState>
    );
  }

  // The URL asks for a source that is switched off. Saying so beats silently
  // showing the whole category under a heading that names one source.
  if (requested && focused === undefined) {
    return (
      <EmptyState
        icon={ProhibitIcon}
        title={`${requested.name} est coupée`}
        description="Cette source est désactivée dans les réglages, elle n'est donc plus récupérée. Réactive-la pour la filtrer à nouveau."
      >
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button asChild variant="outline">
            <Link href="/reglages">Ouvrir les réglages</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href={`/${category}`}>Voir toute la catégorie</Link>
          </Button>
        </div>
      </EmptyState>
    );
  }

  if (visible.length === 0 && focused) {
    return (
      <EmptyState
        icon={FunnelIcon}
        title={`Rien de ${focused.name}`}
        description="Cette source n'a rien publié dans la fenêtre récupérée."
      >
        <Button asChild variant="outline">
          <Link href={`/${category}`}>Retirer le filtre</Link>
        </Button>
      </EmptyState>
    );
  }

  if (visible.length === 0) {
    return failed.length > 0 ? (
      <EmptyState
        icon={WarningCircleIcon}
        title="Aucun flux n'a répondu"
        description={`Ces sources sont injoignables: ${failed.join(", ")}. Réessaie dans un moment.`}
      />
    ) : (
      <EmptyState
        icon={TrayIcon}
        title="Rien à lire"
        description="Aucune source active de cette catégorie n'a publié récemment."
      />
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 pt-4">
        <p
          role="status"
          aria-live="polite"
          className="font-mono text-xs text-muted-foreground"
        >
          <span className="text-foreground">{unread.length}</span> non lu
          {unread.length > 1 ? "s" : ""} sur {visible.length}
        </p>
        {focused ? (
          <Link
            href={`/${category}`}
            className="inline-flex items-center gap-1 rounded-4xl border border-primary/50 px-2 py-0.5 text-xs text-primary transition-colors duration-200 ease-fluid hover:border-primary focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
          >
            <FunnelIcon className="size-3" aria-hidden />
            <span className="max-w-32 truncate">{focused.name}</span>
            <XIcon className="size-3" aria-hidden />
            <span className="sr-only">Retirer le filtre</span>
          </Link>
        ) : null}
        {/* "Tout marquer comme lu" shortens under sm rather than dropping to
            an icon alone: an icon-only button read as unlabelled, the
            counter plus both buttons just needed the longer form to give way. */}
        <div className="ml-auto flex items-center gap-1">
          {undoable.length > 0 ? (
            <Button variant="ghost" size="sm" onClick={undoBulk}>
              <ArrowCounterClockwiseIcon aria-hidden />
              Annuler ({undoable.length})
            </Button>
          ) : null}
          <Button
            variant="ghost"
            size="sm"
            disabled={unread.length === 0}
            onClick={markAllRead}
          >
            <ChecksIcon aria-hidden />
            <span className="sm:hidden">Tout lu</span>
            <span className="hidden sm:inline">Tout marquer comme lu</span>
          </Button>
        </div>
      </div>

      {failed.length > 0 ? (
        <p
          role="status"
          className="mt-3 flex items-start gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm text-muted-foreground"
        >
          <WarningCircleIcon
            className="mt-0.5 size-4 shrink-0 text-destructive"
            aria-hidden
          />
          Sources injoignables: {failed.join(", ")}.
        </p>
      ) : null}

      {/* -mx-3 lines the group header up with the page title while letting the
          card's hover surface bleed into the gutter. */}
      {groupByDay(visible).map((group) => (
        <section key={group.key} className="-mx-3 mt-6 first:mt-4">
          <div className="flex items-center gap-3 px-3">
            <h2
              suppressHydrationWarning
              className="font-mono text-[0.6875rem] tracking-[0.1em] text-muted-foreground uppercase"
            >
              {dayLabel(group.key)}
              <span className="sr-only"> ({group.articles.length} articles)</span>
            </h2>
            <span className="rule-fade flex-1" aria-hidden />
            <span
              aria-hidden
              className="font-mono text-[0.6875rem] text-muted-foreground"
            >
              {group.articles.length}
            </span>
          </div>

          {/* No dividers: each card paints its own surface on hover, and a rule
              between them would cut through it. */}
          <ul className="mt-1.5 flex flex-col gap-0.5">
            {group.articles.map((article) => (
              <ArticleRow
                key={article.id}
                article={article}
                read={readIds.has(article.id)}
                absoluteTime={!isToday(group.key)}
                onRead={markRead}
                onUnread={unmarkRead}
                saved={savedIds.has(article.id)}
                onToggleSave={(a) =>
                  savedIds.has(a.id) ? unsave(a.id) : save(a)
                }
                active={open?.id === article.id}
                onOpen={openArticle}
              />
            ))}
          </ul>
        </section>
      ))}

      <ReaderPanel
        article={open}
        articles={visible}
        onOpen={openArticle}
        onClose={closeArticle}
      />
    </>
  );
}
