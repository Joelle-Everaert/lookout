import { lookup } from "node:dns/promises";
import { BlockList, isIP } from "node:net";
import { Readability } from "@mozilla/readability";
import { parseHTML } from "linkedom";

/** Why a summary could not be made, as a code the reading panel can phrase. */
export type SummaryFailure =
  | "invalid"
  | "blocked"
  | "unreachable"
  | "timeout"
  | "unsupported"
  | "empty"
  | "provider";

export class SummaryError extends Error {
  reason: SummaryFailure;

  constructor(reason: SummaryFailure, message: string) {
    super(message);
    this.reason = reason;
  }
}

const PAGE_TIMEOUT_MS = 6000;
const MAX_REDIRECTS = 4;
/** Enough for a long read, and keeps the prompt inside any free tier's limits. */
const MAX_WORDS = 6000;
/** Below this a page is a paywall teaser or a shell waiting for JavaScript. */
const MIN_PAGE_WORDS = 200;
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
          throw new SummaryError("unreachable", `Domaine introuvable : ${host}`);
        })
      ).map((entry) => entry.address);
  if (!addresses.every(isPublicAddress)) {
    throw new SummaryError("invalid", "Adresse non publique");
  }
}

function toFailure(error: unknown): SummaryError {
  if (error instanceof SummaryError) return error;
  if (isTimeout(error)) {
    return new SummaryError("timeout", "La page a mis plus de 6 s à répondre");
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
      return await response.text();
    }
  } catch (error) {
    throw toFailure(error);
  }
  throw new SummaryError("unreachable", "Trop de redirections");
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
    // A whole document: given a bare fragment, linkedom builds no <body> and
    // the text comes back empty.
    const { document } = parseHTML(
      `<!doctype html><html><body>${text ?? ""}</body></html>`,
    );
    return `${title ?? ""}. ${document.body.textContent ?? ""}`
      .replace(/\s+/g, " ")
      .trim();
  } catch (error) {
    throw toFailure(error);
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
    : readableText(await fetchPage(url));

  const words = text.split(" ").filter(Boolean);
  if (words.length < (post ? MIN_POST_WORDS : MIN_PAGE_WORDS)) {
    throw new SummaryError(
      "empty",
      post
        ? "Le post est trop court pour être résumé"
        : "Presque aucun texte lisible (paywall ou page chargée en JavaScript)",
    );
  }
  return words.slice(0, MAX_WORDS).join(" ");
}
