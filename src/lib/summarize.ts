import { isTimeout, SummaryError } from "./extract.ts";
import { extraBulletAt } from "./format.ts";
import type { SummaryLanguage } from "./settings.ts";

/** Written by the product spec. Keep it word for word. */
const FRENCH_PROMPT =
  "Tu résumes un article pour un lecteur pressé. Réponds en français avec exactement trois puces, une phrase chacune, commençant par `- `. N'utilise que des faits explicitement présents dans le texte fourni. N'ajoute aucune interprétation, prédiction ou contexte extérieur. Si le texte ne permet pas d'écrire trois puces factuelles, écris-en moins. Aucune introduction, aucune conclusion.";

/**
 * The French prompt's rules, sentence for sentence, with only the language
 * instruction changed. Written in English for both: a model follows an
 * English instruction to answer in the article's language more reliably than
 * a French one, which pulls the answer towards French.
 */
function englishPrompt(languageRule: string): string {
  return `You summarise an article for a reader in a hurry. ${languageRule} with exactly three bullet points, one sentence each, starting with \`- \`. Use only facts explicitly stated in the provided text. Add no interpretation, prediction or outside context. If the text does not support three factual bullets, write fewer. No introduction, no conclusion.`;
}

const PROMPTS: Record<SummaryLanguage, string> = {
  fr: FRENCH_PROMPT,
  en: englishPrompt("Reply in English"),
  original: englishPrompt(
    "Reply in the language the article is written in, without translating it,",
  ),
};

/** Covers the whole stream, and Gemini's free tier slows down under load. */
const LLM_TIMEOUT_MS = 30_000;
/**
 * A 20 minute video took 17 to 24 s to answer, and there is no page fetch to
 * budget for, so it gets what the route's maxDuration leaves.
 */
const VIDEO_TIMEOUT_MS = 40_000;
/** Low: the prompt asks for facts from the text, not for variety. */
const TEMPERATURE = 0.2;
/**
 * A hard ceiling behind the bullet cut in summarize(): three French sentences
 * come to about 150 tokens, so this leaves room for long ones and none for a
 * rambling answer.
 */
const MAX_OUTPUT_TOKENS = 400;

/** An article's extracted text, or the URL of a YouTube video to watch. */
export type Content = { text: string } | { video: string };

type Provider = (
  content: Content,
  prompt: string,
  signal: AbortSignal,
) => AsyncGenerator<string>;

function requireKey(name: string): string {
  const key = process.env[name];
  if (!key) throw new SummaryError("provider", `${name} n'est pas configurée`);
  return key;
}

async function assertOk(response: Response, provider: string): Promise<void> {
  if (response.ok) return;
  // The body names the actual problem (bad key, unknown model, quota); it goes
  // to the server log, never to the reader.
  console.error(`${provider} ${response.status}: ${(await response.text()).slice(0, 500)}`);
  throw new SummaryError(
    "provider",
    response.status === 429
      ? `Quota ${provider} atteint, réessaie dans une minute`
      : `${provider} répond HTTP ${response.status}`,
  );
}

/** The `data:` payloads of a server-sent events response, one per event. */
async function* eventData(response: Response): AsyncGenerator<string> {
  if (!response.body) return;
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) return;
      buffer += value;
      let newline = buffer.indexOf("\n");
      while (newline !== -1) {
        const line = buffer.slice(0, newline).trim();
        buffer = buffer.slice(newline + 1);
        if (line.startsWith("data:")) yield line.slice(5).trim();
        newline = buffer.indexOf("\n");
      }
    }
  } finally {
    // Also runs when a consumer stops early: closes the connection instead of
    // leaving the provider streaming into a response nobody reads.
    await reader.cancel().catch(() => undefined);
  }
}

/**
 * Gemini Flash Lite: the free tier with the most tokens per minute, which
 * matters with articles of up to 6,000 words.
 *
 * The -latest alias rather than a pinned version: Google retires Flash models
 * for new keys (gemini-2.5-flash answered 404 in September 2026), and a pinned
 * name would break the same way. Lite over the full Flash because it starts
 * streaming in well under a second where gemini-3.6-flash thinks for 3 to 4,
 * which three factual bullets gain nothing from. It rejects a thinking config,
 * so none is sent.
 *
 * A YouTube URL goes in as fileData: Gemini fetches and watches the video
 * itself (public videos only, 8 hours a day on the free tier). A 20 minute
 * video costs about 167k prompt tokens, against a few thousand for an article.
 */
const gemini: Provider = async function* (content, prompt, signal) {
  const part =
    "video" in content ? { fileData: { fileUri: content.video } } : { text: content.text };
  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:streamGenerateContent?alt=sse",
    {
      method: "POST",
      signal,
      headers: {
        "content-type": "application/json",
        "x-goog-api-key": requireKey("GEMINI_API_KEY"),
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: prompt }] },
        contents: [{ role: "user", parts: [part] }],
        generationConfig: {
          temperature: TEMPERATURE,
          maxOutputTokens: MAX_OUTPUT_TOKENS,
        },
      }),
    },
  );
  await assertOk(response, "Gemini");
  for await (const data of eventData(response)) {
    const event = JSON.parse(data) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const chunk = event.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("");
    if (chunk) yield chunk;
  }
};

/**
 * Groq's OpenAI-compatible endpoint. Fast, but its free tier caps tokens per
 * minute low enough that two long articles in a row can hit a 429.
 */
const groq: Provider = async function* (content, prompt, signal) {
  if ("video" in content) {
    throw new SummaryError("unsupported", "Groq ne sait pas résumer une vidéo");
  }
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    signal,
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${requireKey("GROQ_API_KEY")}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      stream: true,
      temperature: TEMPERATURE,
      max_tokens: MAX_OUTPUT_TOKENS,
      messages: [
        { role: "system", content: prompt },
        { role: "user", content: content.text },
      ],
    }),
  });
  await assertOk(response, "Groq");
  for await (const data of eventData(response)) {
    if (data === "[DONE]") return;
    const event = JSON.parse(data) as {
      choices?: { delta?: { content?: string } }[];
    };
    const chunk = event.choices?.[0]?.delta?.content;
    if (chunk) yield chunk;
  }
};

/**
 * Not wired yet (no free tier). To add it: POST
 * https://api.anthropic.com/v1/messages with `x-api-key: ANTHROPIC_API_KEY`,
 * `anthropic-version: 2023-06-01`, `stream: true`, `system: prompt` and
 * the text as the one user message, then yield `delta.text` from every
 * `content_block_delta` event (eventData above already splits the stream).
 */
const anthropic: Provider = async function* () {
  throw new SummaryError("provider", "Le fournisseur anthropic n'est pas encore branché");
};

const PROVIDERS: Partial<Record<string, Provider>> = { gemini, groq, anthropic };

/**
 * The summary as it streams from the provider named by SUMMARY_PROVIDER.
 * Every failure comes out as a SummaryError.
 */
export async function* summarize(
  content: Content,
  language: SummaryLanguage,
): AsyncGenerator<string> {
  const timeout = "video" in content ? VIDEO_TIMEOUT_MS : LLM_TIMEOUT_MS;
  const name = process.env.SUMMARY_PROVIDER ?? "gemini";
  const provider = PROVIDERS[name];
  if (!provider) {
    throw new SummaryError("provider", `SUMMARY_PROVIDER inconnu: ${name}`);
  }
  try {
    let written = "";
    for await (const chunk of provider(
      content,
      PROMPTS[language],
      AbortSignal.timeout(timeout),
    )) {
      const cut = extraBulletAt(written + chunk);
      if (cut !== -1) {
        // Leaving the loop cancels the provider's response (see eventData),
        // so the model stops being read, and billed, at the fourth bullet.
        const rest = (written + chunk).slice(written.length, cut).trimEnd();
        if (rest) yield rest;
        return;
      }
      written += chunk;
      yield chunk;
    }
  } catch (error) {
    if (error instanceof SummaryError) throw error;
    if (isTimeout(error)) {
      throw new SummaryError(
        "timeout",
        `Le résumé a pris plus de ${timeout / 1000} s`,
      );
    }
    console.error(error);
    throw new SummaryError("provider", "Le fournisseur de résumé a échoué");
  }
}
