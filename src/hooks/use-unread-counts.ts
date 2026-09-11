"use client";

import { useEffect, useState } from "react";
import { useSettings } from "@/hooks/use-settings";
import type { Category } from "@/lib/feeds";
import { workspace } from "@/workspaces";

type Entry = { id: string; sourceId: string };
type Index = Partial<Record<Category, Entry[]>>;

export type UnreadCounts = {
  /** Absent while the index is still loading, never zero-by-default. */
  categories: Partial<Record<Category, number>>;
  /** Keyed by feed id, for the sidebar's source list. */
  sources: Record<string, number>;
};

/**
 * Article ids per category, fetched once after hydration so the sidebar can
 * show real unread counts instead of a fixed number of feeds.
 *
 * The counts are deliberately client side: pulling them on the server would
 * make every page wait on all 32 feeds instead of the six it actually renders.
 *
 * ponytail: one request per category, each answered from the same 30 minute
 * cache the pages use. Move it to a single endpoint if the feed list grows
 * enough for the request count to matter.
 */
export function useUnreadCounts(): UnreadCounts {
  const { readIds, disabledSources } = useSettings();
  const [index, setIndex] = useState<Index>({});

  useEffect(() => {
    const controller = new AbortController();

    Promise.all(
      workspace.categories.map(async ({ id }) => {
        const response = await fetch(`/api/feed?cat=${id}&ids=1`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`${id}: HTTP ${response.status}`);
        const { ids } = (await response.json()) as { ids: Entry[] };
        return [id, ids] as const;
      }),
    )
      .then((entries) => setIndex(Object.fromEntries(entries)))
      // An unreachable feed endpoint leaves the counters absent, which reads
      // as "unknown" rather than as a wrong number.
      .catch(() => undefined);

    return () => controller.abort();
  }, []);

  const categories: Partial<Record<Category, number>> = {};
  const sources: Record<string, number> = {};
  for (const { id } of workspace.categories) {
    const entries = index[id];
    if (entries === undefined) continue;
    const live = entries.filter(
      (entry) => !readIds.has(entry.id) && !disabledSources.has(entry.sourceId),
    );
    categories[id] = live.length;
    for (const entry of live) {
      sources[entry.sourceId] = (sources[entry.sourceId] ?? 0) + 1;
    }
  }
  return { categories, sources };
}
