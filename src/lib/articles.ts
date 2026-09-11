import { createHash } from "node:crypto";
import Parser from "rss-parser";
// Relative with the extension so `node --test` can load this module directly.
import {
  type Cadence,
  capFor,
  type Category,
  dailyCapFor,
  type Feed,
  feedsFor,
} from "./feeds.ts";
import { dayKey, dayKeyBefore } from "./format.ts";
import { feedThumbnail, type MediaFields, scrapeThumbnail } from "./thumbnail.ts";

export type Article = {
  id: string;
  title: string;
  url: string;
  source: string;
  sourceId: string;
  category: Category;
  cadence: Cadence;
  publishedAt: string;
  excerpt?: string;
  thumbnail?: string;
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
/** Nothing older than this many days (including today) is ever selected. */
const SELECTION_WINDOW_DAYS = 4;
const FETCH_TIMEOUT_MS = 8000;
const MAX_EXCERPT = 240;

const parser = new Parser<Record<string, never>, MediaFields>({
  customFields: { item: ["media:content", "media:thumbnail"] },
});

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&nbsp;": " ",
};

/**
 * hnrss puts the item's plumbing in the description ("Article URL: ...
 * Comments URL: ... Points: 112 # Comments: 20"), which is the least readable
 * line in the list. Keep the two numbers that carry signal, drop the URLs.
 */
function fromHackerNews(text: string): string | undefined {
  if (!text.includes("Comments URL:")) return text;
  const points = text.match(/Points:\s*(\d+)/)?.[1];
  const comments = text.match(/#\s*Comments:\s*(\d+)/)?.[1];
  const parts = [
    points === undefined ? undefined : `${points} points`,
    comments === undefined ? undefined : `${comments} commentaires`,
  ].filter((part) => part !== undefined);
  return parts.length > 0 ? parts.join(" · ") : undefined;
}

export function toExcerpt(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const text = raw
    .replace(/<[^>]*>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, (entity) => ENTITIES[entity.toLowerCase()] ?? " ")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length === 0) return undefined;
  return fromHackerNews(text)?.slice(0, MAX_EXCERPT);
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
        cadence: feed.cadence,
        publishedAt: new Date(time).toISOString(),
        excerpt: toExcerpt(item.contentSnippet ?? item.content),
        thumbnail: feedThumbnail(item),
      },
    ];
  });
}

/**
 * Drops anything outside the selection window, dedupes by URL, sorts newest
 * first, then caps each feed per calendar day before capping the whole list.
 *
 * The per-day cap (not a flat total) is what lets the window actually reach
 * back: a feed capped on its whole fetch would spend every slot on its latest
 * day and never leave room for the days behind it. The cap comes from the
 * feed's priority, or its own override for an outlet chatty enough to still
 * flood a single day.
 */
export function selectArticles(
  all: Article[],
  now: number = Date.now(),
): Article[] {
  const cutoff = dayKeyBefore(SELECTION_WINDOW_DAYS - 1, now);
  const byUrl = new Map<string, Article>();
  for (const article of all) {
    if (dayKey(article.publishedAt) < cutoff) continue;
    if (!byUrl.has(article.url)) byUrl.set(article.url, article);
  }

  const sorted = [...byUrl.values()].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt),
  );

  const perBucket = new Map<string, number>();
  const selected: Article[] = [];
  for (const article of sorted) {
    const limit = dailyCapFor(article.sourceId) ?? capFor(article.sourceId);
    const bucket = `${article.sourceId}:${dayKey(article.publishedAt)}`;

    const used = perBucket.get(bucket) ?? 0;
    if (used >= limit) continue;
    perBucket.set(bucket, used + 1);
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

  const selected = selectArticles(all);
  // Only the articles that actually made the cut are worth the extra
  // request; run them in parallel so the slowest site sets the added delay,
  // not the sum of them.
  const articles = await Promise.all(
    selected.map(async (article) =>
      article.thumbnail
        ? article
        : { ...article, thumbnail: await scrapeThumbnail(article.url) },
    ),
  );

  return { articles, failed };
}
