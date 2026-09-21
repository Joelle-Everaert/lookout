import { Suspense } from "react";
import { ArticleList } from "@/components/article-list";
import { ArticleListSkeleton } from "@/components/article-list-skeleton";
import { DevSwitch, isDevCategory } from "@/components/dev-switch";
import { PullToRefresh } from "@/components/pull-to-refresh";
import { RefreshButton } from "@/components/refresh-button";
import { SavedLink } from "@/components/saved-link";
import { SourceFilterSheet } from "@/components/source-filter-sheet";
import { getArticles } from "@/lib/articles";
import { type Category, feedsFor } from "@/lib/feeds";
import { workspace } from "@/workspaces";

async function Feed({
  category,
  source,
  articleId,
}: {
  category: Category;
  source?: string;
  articleId?: string;
}) {
  const { articles, failed } = await getArticles(category);
  return (
    <ArticleList
      articles={articles}
      failed={failed}
      category={category}
      focusedSource={source}
      initialArticleId={articleId}
    />
  );
}

/** Shared by /[category], /[category]/[source] and the article links under them. */
export function CategoryView({
  category,
  source,
  articleId,
}: {
  category: Category;
  source?: string;
  /** Opened in the reader on arrival. */
  articleId?: string;
}) {
  const label = workspace.categories.find((c) => c.id === category)?.label ?? category;
  // Deliberately not naming the focused source here: this is a server
  // component, it cannot see which sources are switched off, and it would
  // happily title the page after a source the list has filtered out. The
  // filter chip in ArticleList knows and is the only thing that claims it.
  const feeds = feedsFor(category);

  return (
    <div className="mx-auto w-full max-w-page px-4 pb-10 md:px-8">
      <PullToRefresh />
      <header className="sticky top-0 z-30 -mx-4 flex flex-wrap items-baseline gap-3 border-b border-border bg-background/80 px-4 py-4 backdrop-blur-xl md:-mx-8 md:px-8">
        {/* Under md the two Dev categories share a tab, so the title names the
            tab and the switch below says which half is showing. */}
        <h1 className="text-2xl font-medium tracking-[-0.02em]">
          {isDevCategory(category) ? (
            <>
              <span className="md:hidden">Dev</span>
              <span className="hidden md:inline">{label}</span>
            </>
          ) : (
            label
          )}
        </h1>
        <p className="font-mono text-xs text-muted-foreground">
          {feeds.length} sources
        </p>
        <div className="ml-auto flex items-center gap-2">
          <SourceFilterSheet category={category} />
          <SavedLink />
          <RefreshButton />
        </div>
        <DevSwitch category={category} />
      </header>

      <Suspense key={category} fallback={<ArticleListSkeleton />}>
        <Feed category={category} source={source} articleId={articleId} />
      </Suspense>
    </div>
  );
}
