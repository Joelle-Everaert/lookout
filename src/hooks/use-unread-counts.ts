"use client";

import { useEffect, useState } from "react";
import { useSettings } from "@/hooks/use-settings";
import { CATEGORIES, type Category } from "@/lib/feeds";

type Entry = { id: string; sourceId: string };
type Index = Partial<Record<Category, Entry[]>>;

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
export function useUnreadCounts(): Partial<Record<Category, number>> {
  const { readIds, disabledSources } = useSettings();
  const [index, setIndex] = useState<Index>({});

  useEffect(() => {
    const controller = new AbortController();

    Promise.all(
      CATEGORIES.map(async ({ id }) => {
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

  const counts: Partial<Record<Category, number>> = {};
  for (const { id } of CATEGORIES) {
    const entries = index[id];
    if (entries === undefined) continue;
    counts[id] = entries.filter(
      (entry) => !readIds.has(entry.id) && !disabledSources.has(entry.sourceId),
    ).length;
  }
  return counts;
}
