"use client";

import {
  CheckCircleIcon,
  ChecksIcon,
  FunnelIcon,
  TrayIcon,
  WarningCircleIcon,
  XIcon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { ArticleRow } from "@/components/article-row";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { useSettings } from "@/hooks/use-settings";
import type { Article } from "@/lib/articles";
import { type Category, feedsFor } from "@/lib/feeds";
import { dayKey, dayLabel } from "@/lib/format";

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
}: {
  articles: Article[];
  failed: string[];
  category: Category;
  /** Feed id from /[category]/[source]. Ignored when that source is off. */
  focusedSource?: string;
}) {
  const { readIds, disabledSources, markRead } = useSettings();
  const [readShown, setReadShown] = useState(false);

  const activeSources = feedsFor(category).filter(
    (feed) => !disabledSources.has(feed.id),
  );
  const focused = activeSources.find((feed) => feed.id === focusedSource);
  const visible = articles.filter(
    (article) =>
      !disabledSources.has(article.sourceId) &&
      (focused === undefined || article.sourceId === focused.id),
  );
  const unread = visible.filter((article) => !readIds.has(article.id));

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
        description={`Ces sources sont injoignables : ${failed.join(", ")}. Réessayez dans un moment.`}
      />
    ) : (
      <EmptyState
        icon={TrayIcon}
        title="Rien à lire"
        description="Aucune source active de cette catégorie n'a publié récemment."
      />
    );
  }

  if (unread.length === 0 && !readShown) {
    return (
      <EmptyState
        icon={CheckCircleIcon}
        title="Tout est lu"
        description={
          focused
            ? `Les ${visible.length} articles de ${focused.name} sont marqués comme lus.`
            : `Les ${visible.length} articles de cette catégorie sont marqués comme lus. Le prochain rafraîchissement ramènera les nouveautés.`
        }
      >
        <Button variant="outline" onClick={() => setReadShown(true)}>
          Afficher les articles lus
        </Button>
      </EmptyState>
    );
  }

  return (
    <>
      <div className="flex items-center gap-2 pt-3">
        <p className="font-mono text-xs text-muted-foreground">
          {unread.length} non lu{unread.length > 1 ? "s" : ""} sur{" "}
          {visible.length}
        </p>
        {focused ? (
          <Link
            href={`/${category}`}
            className="inline-flex items-center gap-1 rounded-4xl border border-border px-2 py-0.5 text-xs text-muted-foreground transition-colors duration-200 ease-fluid hover:border-input hover:text-foreground"
          >
            <FunnelIcon className="size-3" aria-hidden />
            <span className="max-w-32 truncate">{focused.name}</span>
            <XIcon className="size-3" aria-hidden />
            <span className="sr-only">Retirer le filtre</span>
          </Link>
        ) : null}
        <Button
          variant="ghost"
          size="sm"
          className="ml-auto"
          disabled={unread.length === 0}
          onClick={() => markRead(...unread.map((article) => article.id))}
        >
          <ChecksIcon aria-hidden />
          Tout marquer comme lu
        </Button>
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
          Sources injoignables : {failed.join(", ")}.
        </p>
      ) : null}

      {/* -mx-2 lines the row text up with the page title while letting the
          hover background bleed into the gutter. */}
      {groupByDay(visible).map((group) => (
        <section key={group.key} className="-mx-2 mt-5 first:mt-3">
          <div className="flex items-center gap-3 px-2">
            <h2
              suppressHydrationWarning
              className="text-xs font-medium tracking-wide text-muted-foreground uppercase"
            >
              {dayLabel(group.key)}
            </h2>
            <span className="h-px flex-1 bg-border" aria-hidden />
            <span className="font-mono text-xs text-muted-foreground/70">
              {group.articles.length}
            </span>
          </div>

          <ul className="mt-1 divide-y divide-border/60">
            {group.articles.map((article) => (
              <ArticleRow
                key={article.id}
                article={article}
                read={readIds.has(article.id)}
                onRead={markRead}
              />
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
