"use client";

import { Switch } from "@/components/ui/switch";
import { useSettings } from "@/hooks/use-settings";
import { type Cadence, type Category, feedsFor } from "@/lib/feeds";

const host = (url: string) => new URL(url).hostname.replace(/^www\./, "");

const CADENCE_LABELS: Record<Cadence, string> = {
  release: "releases",
  daily: "quotidien",
  weekly: "hebdo",
  blog: "blog",
};

// Takes the category rather than the feeds: a Feed can carry a RegExp, which a
// server component cannot pass across the boundary.
export function SourceToggleList({ category }: { category: Category }) {
  const { disabledSources, toggleSource } = useSettings();
  const feeds = feedsFor(category);

  return (
    <ul className="divide-y divide-border/60">
      {feeds.map((feed) => {
        const inputId = `source-${feed.id}`;
        return (
          <li key={feed.id} className="flex items-center gap-3 py-2.5">
            <label htmlFor={inputId} className="min-w-0 flex-1 cursor-pointer">
              <span className="block truncate text-sm">{feed.name}</span>
              <span className="mt-0.5 block truncate font-mono text-xs text-muted-foreground">
                {CADENCE_LABELS[feed.cadence]} · {host(feed.url)}
              </span>
            </label>
            <Switch
              id={inputId}
              checked={!disabledSources.has(feed.id)}
              onCheckedChange={() => toggleSource(feed.id)}
            />
          </li>
        );
      })}
    </ul>
  );
}
