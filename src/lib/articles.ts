import { createHash } from "node:crypto";
import Parser from "rss-parser";
// Relative with the extension so `node --test` can load this module directly.
import { type Category, type Feed, feedsFor } from "./feeds.ts";

export type Article = {
  id: string;
  title: string;
  url: string;
  source: string;
  sourceId: string;
  category: Category;
  publishedAt: string;
  excerpt?: string;
};

export type FeedResult = {
  articles: Article[];
  /** Names of the sources that did not answer, for the inline banner. */
  failed: string[];
};

/** 30 min of Vercel caching, matching the /api/feed response headers. */
export const REVALIDATE_SECONDS = 1800;
/** Tag dropped by the refresh button. */
export const FEEDS_TAG = "feeds";
const MAX_ARTICLES = 100;
/** Ceiling per feed, so no single source floods a category. */
const MAX_PER_SOURCE = 15;
const FETCH_TIMEOUT_MS = 8000;
const MAX_EXCERPT = 240;

const parser = new Parser();

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&nbsp;": " ",
};

function toExcerpt(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const text = raw
    .replace(/<[^>]*>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, (entity) => ENTITIES[entity.toLowerCase()] ?? " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 0 ? text.slice(0, MAX_EXCERPT) : undefined;
}

function articleId(url: string): string {
  return createHash("sha1").update(url).digest("hex").slice(0, 16);
}

async function fetchFeed(feed: Feed): Promise<Article[]> {
  const response = await fetch(feed.url, {
    next: { revalidate: REVALIDATE_SECONDS, tags: [FEEDS_TAG] },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    headers: {
      "user-agent": "Lookout/1.0 (personal RSS reader)",
      accept:
        "application/rss+xml, application/atom+xml, application/xml, text/xml, */*",
    },
  });
  if (!response.ok) {
    throw new Error(`${feed.id}: HTTP ${response.status}`);
  }

  const parsed = await parser.parseString(await response.text());

  return parsed.items.flatMap((item) => {
    const url = item.link?.trim();
    const title = item.title?.trim();
    const date = item.isoDate ?? item.pubDate;
    const time = date ? Date.parse(date) : Number.NaN;
    if (!url || !title || Number.isNaN(time)) return [];
    if (feed.titleMatch && !feed.titleMatch.test(title)) return [];

    return [
      {
        id: articleId(url),
        title,
        url,
        source: feed.name,
        sourceId: feed.id,
        category: feed.category,
        publishedAt: new Date(time).toISOString(),
        excerpt: toExcerpt(item.contentSnippet ?? item.content),
      },
    ];
  });
}

/**
 * Dedupes by URL, sorts newest first, then caps each feed before capping the
 * whole list: without the per feed cap one chatty changelog takes most of the
 * slots and quieter sources never show up.
 */
export function selectArticles(all: Article[]): Article[] {
  const byUrl = new Map<string, Article>();
  for (const article of all) {
    if (!byUrl.has(article.url)) byUrl.set(article.url, article);
  }

  const sorted = [...byUrl.values()].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt),
  );

  const perSource = new Map<string, number>();
  const selected: Article[] = [];
  for (const article of sorted) {
    const used = perSource.get(article.sourceId) ?? 0;
    if (used >= MAX_PER_SOURCE) continue;
    perSource.set(article.sourceId, used + 1);
    selected.push(article);
    if (selected.length === MAX_ARTICLES) break;
  }
  return selected;
}

export async function getArticles(category?: Category): Promise<FeedResult> {
  const feeds = feedsFor(category);
  const results = await Promise.allSettled(feeds.map(fetchFeed));

  const all: Article[] = [];
  const failed: string[] = [];

  results.forEach((result, index) => {
    if (result.status === "rejected") failed.push(feeds[index].name);
    else all.push(...result.value);
  });

  return { articles: selectArticles(all), failed };
}
