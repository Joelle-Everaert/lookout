import type Parser from "rss-parser";

/** Media RSS tags rss-parser doesn't map by default; wired in via customFields in articles.ts. */
export type MediaFields = {
  "media:content"?: { $?: { url?: string; medium?: string } };
  "media:thumbnail"?: { $?: { url?: string } };
};

const IMG_SRC = /<img[^>]+src="([^"]+)"/i;

/**
 * A URL pulled out of raw markup by regex was never HTML-decoded, so its own
 * "&" survives as an entity. WordPress (The Verge, Ars Technica, most blogs)
 * writes that as the numeric &#038; rather than &amp;, so both need decoding,
 * not just the named form.
 */
function decodeUrlEntities(url: string): string {
  return url
    .replace(/&#(\d+);/g, (_, dec: string) => String.fromCharCode(Number(dec)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) =>
      String.fromCharCode(parseInt(hex, 16)),
    )
    .replace(/&amp;/g, "&");
}

/**
 * Whatever the feed already hands us, for free: an enclosure, a Media RSS
 * tag, or the first &lt;img&gt; in the article body. No network request, so
 * this is cheap enough to run on every raw item, before the day-cap and
 * window filtering in selectArticles decide which ones survive.
 */
export function feedThumbnail(item: Parser.Item & MediaFields): string | undefined {
  const fromEnclosure = item.enclosure?.type?.startsWith("image/")
    ? item.enclosure.url
    : undefined;
  const fromMedia = item["media:content"]?.$?.url ?? item["media:thumbnail"]?.$?.url;
  const fromContent = item.content?.match(IMG_SRC)?.[1];
  const found = fromEnclosure ?? fromMedia ?? fromContent;
  return found ? decodeUrlEntities(found) : undefined;
}

const OG_IMAGE = /property=["']og:image["']\s+content=["']([^"']+)["']/i;
const SCRAPE_TIMEOUT_MS = 3000;
/** A week: articles don't change their image after publishing. */
const SCRAPE_REVALIDATE_SECONDS = 604_800;

/**
 * Last resort for a feed that shipped no image at all: fetch the article
 * page and read its og:image. Only call this on articles that already made
 * selectArticles' cut, never on a feed's raw dump, most of which never get
 * shown.
 *
 * ponytail: a cold cache adds up to SCRAPE_TIMEOUT_MS to the page (the
 * Suspense skeleton already covers the feed fetches' own latency, so this
 * rides the same loading state). Move it off the request path with a
 * background warm job if that ever reads as slow in practice.
 */
export async function scrapeThumbnail(url: string): Promise<string | undefined> {
  try {
    const response = await fetch(url, {
      next: { revalidate: SCRAPE_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(SCRAPE_TIMEOUT_MS),
      headers: { "user-agent": "Lookout/1.0 (personal RSS reader)" },
    });
    if (!response.ok) return undefined;
    const html = await response.text();
    const found = html.match(OG_IMAGE)?.[1];
    return found ? decodeUrlEntities(found) : undefined;
  } catch {
    return undefined;
  }
}
