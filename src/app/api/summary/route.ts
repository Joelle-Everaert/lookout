import { unstable_cache } from "next/cache";
import {
  extractText,
  normalizeUrl,
  type SummaryFailure,
  SummaryError,
  youTubeVideo,
} from "@/lib/extract";
import { takeCall } from "@/lib/rate-limit";
import { isSummaryLanguage } from "@/lib/settings";
import { summarize } from "@/lib/summarize";

/** 10 s for the page, 30 s for the model, and a margin for the extraction itself. */
export const maxDuration = 45;

/** An article does not change once published: a second opening costs nothing. */
const CACHE_SECONDS = 30 * 24 * 60 * 60;

const STATUS: Record<SummaryFailure, number> = {
  invalid: 400,
  blocked: 422,
  unreachable: 502,
  timeout: 504,
  unsupported: 415,
  empty: 422,
  provider: 503,
  rate_limited: 429,
};

/** Summaries this instance has just finished streaming, waiting to be cached. */
const finished = new Map<string, Promise<string>>();

/**
 * The Data Cache, used as a key/value store. unstable_cache only knows how to
 * compute a value on a miss, so the compute step reads a summary this instance
 * just streamed and throws when there is none. A throw is never stored, which
 * makes the same call a lookup before streaming and a write after it.
 *
 * unstable_cache rather than "use cache": the directive only works with Cache
 * Components switched on, app-wide, which would change how every feed page
 * renders and revalidates.
 */
const summaryCache = unstable_cache(
  async (key: string) => {
    const text = await finished.get(key);
    if (text === undefined) throw new Error("Not summarised yet");
    return text;
  },
  // v2: keys now start with the language.
  ["summary-v2"],
  { revalidate: CACHE_SECONDS },
);

function clientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local"
  );
}

function failure(reason: SummaryFailure, message: string, headers?: HeadersInit) {
  return Response.json(
    { error: reason, message },
    { status: STATUS[reason], headers },
  );
}

const TEXT_HEADERS = {
  "content-type": "text/plain; charset=utf-8",
  "cache-control": "no-store",
};

/**
 * POST { url } → the summary as plain text, streamed, one "- " bullet per
 * line. A failure before the first word comes back as JSON
 * { error: SummaryFailure, message } with a matching status; one after it can
 * only cut the stream short. `x-summary-cache` says whether it was a hit.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    url?: unknown;
    lang?: unknown;
  } | null;
  if (typeof body?.url !== "string") {
    return failure("invalid", "Le corps doit être { url: string, lang?: string }");
  }
  // French when absent, which is what every client sent before the setting.
  const language = body.lang === undefined ? "fr" : body.lang;
  if (!isSummaryLanguage(language)) {
    return failure("invalid", "lang doit valoir fr, en ou original");
  }

  try {
    const url = normalizeUrl(body.url);
    // One entry per language: switching to English must not be served the
    // French summary of the same article.
    const key = `${language} ${url}`;

    const cached = await summaryCache(key).catch(() => undefined);
    if (cached !== undefined) {
      return new Response(cached, {
        headers: { ...TEXT_HEADERS, "x-summary-cache": "hit" },
      });
    }

    // Counted on a miss only: a cached summary spends no quota.
    const limit = takeCall(clientIp(request));
    if (!limit.ok) {
      return failure(
        "rate_limited",
        "Trop de résumés demandés depuis cette adresse",
        { "retry-after": String(limit.retryAfterSeconds) },
      );
    }

    const video = youTubeVideo(url);
    const chunks = summarize(video ? { video } : { text: await extractText(url) }, language);
    // Waits for the first chunk before answering, so a bad key or a spent
    // quota still gets a real status code instead of an empty 200.
    const first = await chunks.next();

    let summary = first.done ? "" : first.value;
    let settle!: (value: string) => void;
    let fail!: (reason: unknown) => void;
    const complete = new Promise<string>((resolve, reject) => {
      settle = resolve;
      fail = reject;
    });
    // Rejected when the stream breaks; only summaryCache ever awaits it.
    complete.catch(() => undefined);
    finished.set(key, complete);

    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        if (summary) controller.enqueue(encoder.encode(summary));
      },
      async pull(controller) {
        try {
          const { value, done } = await chunks.next();
          if (!done) {
            summary += value;
            controller.enqueue(encoder.encode(value));
            return;
          }
          settle(summary);
          // Stored only when the model produced at least one bullet: an
          // empty answer is worth another try, not thirty days of it.
          if (/^\s*[-*•]\s/m.test(summary)) {
            await summaryCache(key).catch((error: unknown) => console.error(error));
          }
          finished.delete(key);
          controller.close();
        } catch (error) {
          fail(error);
          finished.delete(key);
          controller.error(error);
        }
      },
      async cancel() {
        fail(new Error("Cancelled"));
        finished.delete(key);
        await chunks.return(undefined);
      },
    });

    return new Response(stream, {
      headers: { ...TEXT_HEADERS, "x-summary-cache": "miss" },
    });
  } catch (error) {
    if (!(error instanceof SummaryError)) throw error;
    return failure(error.reason, error.message);
  }
}
