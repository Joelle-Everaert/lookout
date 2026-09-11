// Relative with the extension so `node --test` can load this module directly.
import { workspace } from "../workspaces/index.ts";

/**
 * Open rather than a union: two workspaces (dev, archi) have disjoint
 * category sets, so nothing outside src/workspaces/ can enumerate them at
 * the type level. isCategory() below is the runtime check that replaces it.
 */
export type Category = string;

/** How a feed publishes. Releases are actionable, the rest is reading. */
export type Cadence = "release" | "daily" | "weekly" | "blog";

/** Drives how many items a day a feed may take in a category. */
export type Priority = "high" | "normal" | "low";

export type Feed = {
  id: string;
  name: string;
  url: string;
  category: Category;
  cadence: Cadence;
  /** Defaults to "normal". */
  priority?: Priority;
  /** When set, only items whose title matches are kept. Never use the g flag. */
  titleMatch?: RegExp;
  /**
   * Overrides the per-day cap this feed would otherwise get from `priority`,
   * for an outlet that publishes enough to still flood a single day at the
   * default cap.
   */
  dailyCap?: number;
  /** Defaults to true. A source a workspace ships switched off until the reader opts in. */
  enabledByDefault?: boolean;
};

/**
 * `icon` is a lookup key (see NAV_ICONS in nav-items.ts), not a component
 * reference: this file sits in the server-side import graph (articles.ts,
 * layout.tsx's THEME_SCRIPT), and a phosphor-icons component pulled in there
 * crashes the RSC build on module load. Only the client-only nav resolves it.
 */
export type WorkspaceCategory = { id: Category; label: string; icon: string };

export type Workspace = {
  id: string;
  name: string;
  /** The <meta name="description"> tag; also what a shared link preview shows. */
  description: string;
  categories: WorkspaceCategory[];
  feeds: Feed[];
};

/** Items per day a single feed may take in a category, by priority. */
export const PRIORITY_CAPS: Record<Priority, number> = {
  high: 15,
  normal: 10,
  low: 5,
};

const BY_ID = new Map(workspace.feeds.map((feed) => [feed.id, feed]));

export function feedById(id: string): Feed | undefined {
  return BY_ID.get(id);
}

export function capFor(sourceId: string): number {
  return PRIORITY_CAPS[BY_ID.get(sourceId)?.priority ?? "normal"];
}

/** The feed's `dailyCap`, when it has one. */
export function dailyCapFor(sourceId: string): number | undefined {
  return BY_ID.get(sourceId)?.dailyCap;
}

export function isCategory(value: string): value is Category {
  return workspace.categories.some((c) => c.id === value);
}

export function feedsFor(category?: Category): Feed[] {
  return category
    ? workspace.feeds.filter((f) => f.category === category)
    : workspace.feeds;
}
