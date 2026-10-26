import { lookup } from "node:dns/promises";
import { BlockList, isIP } from "node:net";
import { Readability } from "@mozilla/readability";
import { parseHTML } from "linkedom";
import Parser from "rss-parser";
import { feedsFor } from "./feeds.ts";

/** Why a summary could not be made, as a code the reading panel can phrase. */
export type SummaryFailure =
  | "invalid"
  | "blocked"
  | "unreachable"
  | "timeout"
  | "unsupported"
  | "empty"
  | "provider"
  | "rate_limited";

export class SummaryError extends Error {
  reason: SummaryFailure;

  constructor(reason: SummaryFailure, message: string) {
    super(message);
    this.reason = reason;
  }
}

/**
 * 6 s timed out on real articles that loaded fine on a second try: a slow
 * first response (cold TLS, a site rendering on demand) needs the margin.
 */
const PAGE_TIMEOUT_MS = 10_000;
const MAX_REDIRECTS = 4;
/** Enough for a long read, and keeps the prompt inside any free tier's limits. */
const MAX_WORDS = 6000;
/**
 * Below this a page is a paywall teaser or a shell waiting for JavaScript.
 * Was 200, which refused real articles on image-led sites: a Divisare project
 * page carries a 126 word description. Most paywalls answer 403 anyway, which
 * fails as "blocked" before this check, and the prompt already allows fewer
 * than three bullets when the text is thin.
 */
const MIN_PAGE_WORDS = 80;
/** An Ask HN post is short by nature; the page threshold would reject most. */
const MIN_POST_WORDS = 30;

/** Many sites serve a stripped page, or a 403, to anything that isn't a browser. */
const BROWSER_HEADERS = {
  "user-agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
  accept: "text/html,application/xhtml+xml",
  "accept-language": "fr,en;q=0.8",
};

const HN_ITEM = /^https:\/\/news\.ycombinator\.com\/item\?id=(\d+)$/;

/** Query parameters that only say where a click came from. */
const TRACKING_PARAM = /^(?:utm_.+|fbclid|gclid|mc_cid|mc_eid)$/;

/**
 * One key per article for the summary cache: the same link shared from a
 * newsletter and from a feed differs only by its tracking parameters and
 * fragment, and summarising it twice would spend quota for nothing.
 */
export function normalizeUrl(raw: string): string {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new SummaryError("invalid", "Adresse invalide");
  }
  url.hash = "";
  for (const name of [...url.searchParams.keys()]) {
    if (TRACKING_PARAM.test(name)) url.searchParams.delete(name);
  }
  url.searchParams.sort();
  return url.toString();
}

/**
 * The canonical watch URL when `raw` points at a YouTube video. Such a page
 * has no text to extract: Gemini is handed the video itself instead.
 */
export function youTubeVideo(raw: string): string | undefined {
  const url = new URL(raw);
  const id =
    url.hostname === "youtu.be"
      ? url.pathname.slice(1)
      : /(?:^|\.)youtube\.com$/.test(url.hostname) && url.pathname === "/watch"
        ? url.searchParams.get("v")
        : null;
  return id && /^[\w-]{11}$/.test(id) ? `https://www.youtube.com/watch?v=${id}` : undefined;
}

export function isTimeout(error: unknown): boolean {
  return error instanceof Error && error.name === "TimeoutError";
}

/**
 * Loopback, private, link-local and carrier-grade NAT ranges. The route
 * fetches whatever URL it is given, so without this it would happily read
 * localhost or the cloud metadata address on the reader's behalf.
 */
const NON_PUBLIC = new BlockList();
for (const [network, prefix] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.168.0.0", 16],
] as const) {
  NON_PUBLIC.addSubnet(network, prefix, "ipv4");
}
for (const [network, prefix] of [
  ["::", 128],
  ["::1", 128],
  ["fc00::", 7],
  ["fe80::", 10],
] as const) {
  NON_PUBLIC.addSubnet(network, prefix, "ipv6");
}

export function isPublicAddress(address: string): boolean {
  const family = isIP(address);
  if (family === 0) return false;
  // BlockList matches an IPv4-mapped IPv6 address against the IPv4 rules too.
  return !NON_PUBLIC.check(address, family === 6 ? "ipv6" : "ipv4");
}

/**
 * ponytail: resolved once before each request, so a DNS answer that changes
 * between this check and the fetch (rebinding) gets through. Pin the resolved
 * address in the request if this endpoint ever faces untrusted callers at scale.
 */
async function assertPublic(url: URL): Promise<void> {
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new SummaryError("invalid", "Seules les adresses http et https sont acceptées");
  }
  const host = url.hostname.replace(/^\[|\]$/g, "");
  const addresses = isIP(host)
    ? [host]
    : (
        await lookup(host, { all: true }).catch(() => {
          throw new SummaryError("unreachable", `Domaine introuvable: ${host}`);
        })
      ).map((entry) => entry.address);
  if (!addresses.every(isPublicAddress)) {
    throw new SummaryError("invalid", "Adresse non publique");
  }
}

function toFailure(error: unknown): SummaryError {
  if (error instanceof SummaryError) return error;
  if (isTimeout(error)) {
    return new SummaryError(
      "timeout",
      `La page a mis plus de ${PAGE_TIMEOUT_MS / 1000} s à répondre`,
    );
  }
  return new SummaryError("unreachable", "Page injoignable");
}

/** Follows redirects by hand so every hop goes through the address check. */
async function fetchPage(start: URL): Promise<string> {
  const signal = AbortSignal.timeout(PAGE_TIMEOUT_MS);
  let url = start;
  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      await assertPublic(url);
      const response = await fetch(url, {
        redirect: "manual",
        signal,
        headers: BROWSER_HEADERS,
      });
      const location = response.headers.get("location");
      if (response.status >= 300 && response.status < 400 && location) {
        url = new URL(location, url);
        continue;
      }
      if ([401, 402, 403, 451].includes(response.status)) {
        throw new SummaryError("blocked", "Accès refusé (paywall ou protection anti-robot)");
      }
      if (!response.ok) {
        throw new SummaryError("unreachable", `La page répond HTTP ${response.status}`);
      }
      const type = response.headers.get("content-type") ?? "";
      if (!type.includes("html")) {
        throw new SummaryError("unsupported", "Ce n'est pas une page web (PDF, image…)");
      }
      const html = await response.text();
      if (isBotChallenge(html)) {
        throw new SummaryError("blocked", "Page protégée par une vérification anti-robot");
      }
      return html;
    }
  } catch (error) {
    throw toFailure(error);
  }
  throw new SummaryError("unreachable", "Trop de redirections");
}

/**
 * Anti-bot interstitials served with a 200: Anubis (xeiaso.net and many
 * self-hosted sites), Cloudflare's "Just a moment", DataDome. They make the
 * browser solve a JavaScript challenge first, and they are there precisely to
 * keep automated readers out, so the route reports them as blocked rather
 * than trying to get past them.
 */
// Matched on asset paths and hosts rather than on the visible text: Anubis
// translates its page into the Accept-Language the route sends ("Je m'assure
// que vous n'êtes pas un robot"), so an English phrase never matched.
const BOT_CHALLENGE =
  /\/\.within\.website\/x\/cmd\/anubis\/|anubis\.techaro\.lol|<title>Just a moment\.\.\.<\/title>|cf-chl-|captcha-delivery\.com|Enable JavaScript and cookies to continue/i;

export function isBotChallenge(html: string): boolean {
  return BOT_CHALLENGE.test(html);
}

/** The article's body text, as Firefox's reader view would find it. */
export function readableText(html: string): string {
  const { document } = parseHTML(html);
  // linkedom's document implements what Readability reads, but is typed as
  // its own class rather than the DOM lib's Document.
  const article = new Readability(document as unknown as Document).parse();
  return (article?.textContent ?? "").replace(/\s+/g, " ").trim();
}

/** An Ask HN or text Show HN has no page to read: its own post is the text. */
async function hackerNewsPost(id: string): Promise<string> {
  try {
    const response = await fetch(`https://hn.algolia.com/api/v1/items/${id}`, {
      signal: AbortSignal.timeout(PAGE_TIMEOUT_MS),
    });
    if (!response.ok) {
      throw new SummaryError("unreachable", `Hacker News répond HTTP ${response.status}`);
    }
    const { title, text } = (await response.json()) as {
      title?: string;
      text?: string | null;
    };
    return `${title ?? ""}. ${fragmentText(text ?? "")}`.trim();
  } catch (error) {
    throw toFailure(error);
  }
}

function fragmentText(html: string): string {
  // A whole document: given a bare fragment, linkedom builds no <body> and
  // the text comes back empty.
  const { document } = parseHTML(`<!doctype html><html><body>${html}</body></html>`);
  return (document.body.textContent ?? "").replace(/\s+/g, " ").trim();
}

const feedParser = new Parser();

/** The text the feed `xml` publishes for the article at `url`, if any. */
export async function feedItemText(xml: string, url: string): Promise<string | undefined> {
  const { items } = await feedParser.parseString(xml);
  const key = normalizeUrl(url);
  const item = items.find((entry) => entry.link && normalizeUrl(entry.link) === key);
  const html = (item?.["content:encoded"] as string | undefined) ?? item?.content;
  return html ? fragmentText(html) : undefined;
}

/**
 * A page behind an anti-bot wall can still be read from its own site's feed
 * when that feed carries the full text: Dezeen's pages answer a Cloudflare
 * challenge, its feed does not. Only the workspace's own feeds are tried, so
 * this fetches nothing a reader could point it at.
 */
async function pageText(url: URL): Promise<string> {
  try {
    return readableText(await fetchPage(url));
  } catch (error) {
    const feed =
      error instanceof SummaryError && error.reason === "blocked"
        ? feedsFor().find((f) => new URL(f.url).hostname === url.hostname)
        : undefined;
    if (!feed) throw error;
    const text = await fetch(feed.url, {
      signal: AbortSignal.timeout(PAGE_TIMEOUT_MS),
      headers: { "user-agent": BROWSER_HEADERS["user-agent"] },
    })
      .then((response) => (response.ok ? response.text() : undefined))
      .then((xml) => (xml ? feedItemText(xml, url.href) : undefined))
      .catch(() => undefined);
    // A feed that only carries a teaser is no better than the wall.
    if (!text || text.split(" ").length < MIN_PAGE_WORDS) throw error;
    return text;
  }
}

/** The text to summarise at `raw`, cut to MAX_WORDS. Throws a SummaryError. */
export async function extractText(raw: string): Promise<string> {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new SummaryError("invalid", "Adresse invalide");
  }

  const post = raw.match(HN_ITEM);
  const text = post
    ? await hackerNewsPost(post[1])
    : await pageText(url);

  const words = text.split(" ").filter(Boolean);
  if (words.length < (post ? MIN_POST_WORDS : MIN_PAGE_WORDS)) {
    throw new SummaryError(
      "empty",
      post
        ? "Le post est trop court pour être résumé"
        : "Presque aucun texte lisible (paywall, page chargée en JavaScript ou article très court)",
    );
  }
  return words.slice(0, MAX_WORDS).join(" ");
}
