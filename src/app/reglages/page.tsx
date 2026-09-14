import type { Metadata } from "next";
import { Suspense } from "react";
import { AutoSummarySetting } from "@/components/auto-summary-setting";
import { SourceToggleList } from "@/components/source-toggle-list";
import { ThemeToggle } from "@/components/theme-toggle";
import { Skeleton } from "@/components/ui/skeleton";
import { getArticles } from "@/lib/articles";
import { feedsFor } from "@/lib/feeds";
import { workspace } from "@/workspaces";

export const metadata: Metadata = { title: "Réglages" };

function Section({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-4 rounded-2xl border border-border bg-card px-4 py-2">
      <h3 className="pt-2 font-mono text-xs tracking-wide text-muted-foreground uppercase">
        {label}
      </h3>
      {children}
    </section>
  );
}

/** Fetches every feed once to tell a dead source from a quiet one. */
async function SourceSections() {
  const { failed } = await getArticles();

  return workspace.categories.map((category) => (
    <Section key={category.id} label={category.label}>
      <SourceToggleList category={category.id} failed={failed} />
    </Section>
  ));
}

/** Same shape as the real list, so the page does not jump when health lands. */
function SourceSectionsSkeleton() {
  return workspace.categories.map((category) => (
    <Section key={category.id} label={category.label}>
      <ul className="divide-y divide-border/60" aria-hidden>
        {feedsFor(category.id).map((feed) => (
          <li key={feed.id} className="flex items-center gap-3 py-2.5">
            <div className="min-w-0 flex-1">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="mt-1.5 h-3 w-44" />
            </div>
            <Skeleton className="h-5 w-9 rounded-4xl" />
          </li>
        ))}
      </ul>
    </Section>
  ));
}

export default function SettingsPage() {
  return (
    <div className="mx-auto w-full max-w-page px-4 pb-10 md:px-8">
      <header className="sticky top-0 z-30 -mx-4 flex items-baseline gap-3 border-b border-border bg-background/80 px-4 py-4 backdrop-blur-xl md:-mx-8 md:px-8">
        <h1 className="text-2xl font-medium tracking-[-0.02em]">Réglages</h1>
        <p className="font-mono text-xs text-muted-foreground">
          {workspace.feeds.length} sources
        </p>
      </header>

      <section className="mt-6 rounded-2xl border border-border bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-sm font-medium">Thème</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Sombre par défaut, clair, ou aligné sur le système.
            </p>
          </div>
          <ThemeToggle />
        </div>
      </section>

      <AutoSummarySetting />

      <h2 className="mt-8 text-sm font-medium">Sources</h2>
      <p className="mt-0.5 text-sm text-muted-foreground">
        Une source désactivée disparaît de sa catégorie et n’est plus
        récupérée.
      </p>

      <Suspense fallback={<SourceSectionsSkeleton />}>
        <SourceSections />
      </Suspense>
    </div>
  );
}
