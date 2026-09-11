"use client";

import { WarningCircleIcon } from "@phosphor-icons/react";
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
export function SourceToggleList({
  category,
  failed = [],
}: {
  category: Category;
  /** Names of the sources that did not answer on the last fetch. */
  failed?: string[];
}) {
  const { disabledSources, toggleSource } = useSettings();
  const feeds = feedsFor(category);
  const unreachable = new Set(failed);

  return (
    <ul className="divide-y divide-border/60">
      {feeds.map((feed) => {
        const inputId = `source-${feed.id}`;
        const off = disabledSources.has(feed.id);
        // A source that is switched off was never fetched, so its silence
        // says nothing about its health.
        const broken = !off && unreachable.has(feed.name);

        return (
          <li key={feed.id} className="flex items-center gap-3 py-2.5">
            <label htmlFor={inputId} className="min-w-0 flex-1 cursor-pointer">
              <span className="block truncate text-sm">{feed.name}</span>
              <span className="mt-0.5 flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                {broken ? (
                  <>
                    <WarningCircleIcon
                      className="size-3.5 shrink-0 text-destructive"
                      aria-hidden
                    />
                    <span className="text-destructive">injoignable</span>
                    <span aria-hidden>·</span>
                  </>
                ) : null}
                <span className="truncate">
                  {CADENCE_LABELS[feed.cadence]} · {host(feed.url)}
                </span>
              </span>
            </label>
            <Switch
              id={inputId}
              checked={!off}
              onCheckedChange={() => toggleSource(feed.id)}
            />
          </li>
        );
      })}
    </ul>
  );
}
