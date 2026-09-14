import { extractText, type SummaryFailure, SummaryError } from "@/lib/extract";
import { summarize } from "@/lib/summarize";

/** 6 s for the page, 20 s for the model, and a margin for the extraction itself. */
export const maxDuration = 30;

const STATUS: Record<SummaryFailure, number> = {
  invalid: 400,
  blocked: 422,
  unreachable: 502,
  timeout: 504,
  unsupported: 415,
  empty: 422,
  provider: 503,
};

/**
 * POST { url } → the summary as plain text, streamed, one "- " bullet per
 * line. A failure before the first word comes back as JSON
 * { error: SummaryFailure, message } with a matching status; one after it can
 * only cut the stream short.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { url?: unknown } | null;
  if (typeof body?.url !== "string") {
    return Response.json(
      { error: "invalid", message: "Le corps doit être { url: string }" },
      { status: 400 },
    );
  }

  try {
    const text = await extractText(body.url);
    const chunks = summarize(text);
    // Waits for the first chunk before answering, so a bad key or a spent
    // quota still gets a real status code instead of an empty 200.
    const first = await chunks.next();
    const encoder = new TextEncoder();

    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        if (first.done) controller.close();
        else controller.enqueue(encoder.encode(first.value));
      },
      async pull(controller) {
        try {
          const { value, done } = await chunks.next();
          if (done) controller.close();
          else controller.enqueue(encoder.encode(value));
        } catch (error) {
          controller.error(error);
        }
      },
      async cancel() {
        await chunks.return(undefined);
      },
    });

    return new Response(stream, {
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "cache-control": "no-store",
      },
    });
  } catch (error) {
    if (!(error instanceof SummaryError)) throw error;
    return Response.json(
      { error: error.reason, message: error.message },
      { status: STATUS[error.reason] },
    );
  }
}
