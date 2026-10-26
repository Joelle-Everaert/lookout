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
  /** Hacker News only: the discussion's own signal, for the reading panel. */
  points?: number;
  comments?: number;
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
/**
 * Sized so the whole window stays reachable in a busy category: the list is
 * newest first and cut here, so a total too small for (feeds x days x caps)
 * would silently shorten the window back to four or five days.
 */
const MAX_ARTICLES = 200;
/** Nothing older than this many days (including today) is ever selected. */
const SELECTION_WINDOW_DAYS = 7;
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

/** One item from either format, before the checks every feed shares. */
export type Entry = {
  url?: string;
  title?: string;
  date?: string;
  excerpt?: string;
  thumbnail?: string;
  points?: number;
  comments?: number;
};

/**
 * Hacker News is read straight from its Algolia search API. hnrss.org used to
 * sit in front of it, and dropped about half of any burst of concurrent
 * searches (502s and timeouts), which a page load always is.
 */
const HN_SEARCH = "https://hn.algolia.com/api/";

type HackerNewsHit = {
  objectID: string;
  title?: string;
  url?: string | null;
  created_at?: string;
  points?: number | null;
  num_comments?: number | null;
};

/**
 * The excerpt is the two numbers that carry signal on HN. A story with no link
 * of its own (Ask HN, some Show HN) points at its discussion thread instead.
 */
export function fromHackerNews(body: string): Entry[] {
  const { hits } = JSON.parse(body) as { hits: HackerNewsHit[] };
  return hits.map((hit) => ({
    url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
    title: hit.title,
    date: hit.created_at,
    excerpt: `${hit.points ?? 0} points · ${hit.num_comments ?? 0} commentaires`,
    points: hit.points ?? 0,
    comments: hit.num_comments ?? 0,
  }));
}

/** The WordPress REST API, for a site that has switched its RSS routes off. */
const WORDPRESS_POSTS = "/wp-json/wp/v2/posts";

type WordPressPost = {
  link?: string;
  date_gmt?: string;
  title?: { rendered?: string };
  excerpt?: { rendered?: string };
};

export function fromWordPress(body: string): Entry[] {
  const posts = JSON.parse(body) as WordPressPost[];
  return posts.map((post) => ({
    url: post.link,
    // Rendered HTML, so "&" arrives as "&#038;". rss-parser decodes a feed's
    // titles on its own; this JSON never went through it.
    title: post.title?.rendered && decodeEntities(post.title.rendered),
    // UTC, but written without an offset: bare, it would parse as local time.
    date: post.date_gmt && `${post.date_gmt}Z`,
    excerpt: toExcerpt(post.excerpt?.rendered),
  }));
}

/** Named entities from the table above, numeric ones by code point, anything else as a space. */
function decodeEntities(text: string): string {
  return text.replace(/&[a-z#0-9]+;/gi, (entity) => {
    const named = ENTITIES[entity.toLowerCase()];
    if (named !== undefined) return named;
    const numeric = entity.match(/^&#(x?)([0-9a-f]+);$/i);
    const point = numeric ? parseInt(numeric[2], numeric[1] ? 16 : 10) : Number.NaN;
    return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : " ";
  });
}

export function toExcerpt(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const text = decodeEntities(raw.replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
  return text.length === 0 ? undefined : text.slice(0, MAX_EXCERPT);
}

function articleId(url: string): string {
  return createHash("sha1").update(url).digest("hex").slice(0, 16);
}

/** Tells a shared /[category]/[id] link apart from a /[category]/[source] one. */
export function isArticleId(segment: string): boolean {
  return /^[0-9a-f]{16}$/.test(segment);
}

/** Picks the reader from the URL: two JSON APIs by their path, RSS or Atom otherwise. */
async function readEntries(url: string, body: string): Promise<Entry[]> {
  if (url.startsWith(HN_SEARCH)) return fromHackerNews(body);
  if (url.includes(WORDPRESS_POSTS)) return fromWordPress(body);
  const parsed = await parser.parseString(body);
  return parsed.items.map((item) => ({
    url: item.link,
    title: item.title,
    date: item.isoDate ?? item.pubDate,
    excerpt: toExcerpt(item.contentSnippet ?? item.content),
    thumbnail: feedThumbnail(item),
  }));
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

  const entries = await readEntries(feed.url, await response.text());

  return entries.flatMap((entry) => {
    const url = entry.url?.trim();
    const title = entry.title?.trim();
    const time = entry.date ? Date.parse(entry.date) : Number.NaN;
    if (!url || !title || Number.isNaN(time)) return [];
    // A YouTube channel's feed mixes in its Shorts: a minute of clip, nothing to read or summarise.
    if (url.includes("youtube.com/shorts/")) return [];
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
        excerpt: entry.excerpt,
        thumbnail: entry.thumbnail,
        points: entry.points,
        comments: entry.comments,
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
