import type { Workspace } from "@/lib/feeds";

/**
 * The HN feeds query Algolia's HN search API directly (articles.ts reads its
 * JSON). `optionalWords` repeats the query so any one word is enough, and
 * Algolia searches the story body as well as its title. So a query only leans
 * a feed towards a topic, it never narrows it down: the `titleMatch` on each
 * HN feed below is what actually does that. `hitsPerPage=100` is sized so a
 * loose query still reaches back across the whole selection window.
 *
 * AI vocabulary, written once because two categories read it in opposite
 * directions: the AI sources keep only what matches it, the Tech sources keep
 * only what doesn't (no AI news in Tech, it has its own tab).
 *
 * Deliberately narrow words only. A term with a common non-AI meaning
 * ("agent", "embedding", "cursor", "inference") would quietly eat unrelated
 * Tech headlines, and a false negative there just leaves one story in the
 * wrong tab.
 */
const AI_WORDS =
  "ai|a\\.i\\.|agi|llms?|gpt|chatgpt|claude|anthropic|openai|gemini|grok|mistral|deepseek|llama|copilot|agentic|genai|chatbots?|machine learning|deep learning|neural networks?|fine-?tuning|hallucinat\\w+|vibe cod\\w+|midjourney|stable diffusion";
const IS_AI = new RegExp(`\\b(?:${AI_WORDS})\\b`, "i");
const NOT_AI = new RegExp(`^(?!.*\\b(?:${AI_WORDS})\\b)`, "i");

const IS_FRONTEND =
  /\b(?:css|html|javascript|typescript|react|vue|svelte|angular|front-?end|browsers?|chrome|safari|firefox|webkit|dom|tailwind|next\.js|webassembly|wasm|accessibilit\w+|a11y|web (?:app|dev\w*|site|components?|gpu|audio)|ui|ux|animations?|fonts?|svg|design systems?)\b/i;

const IS_BACKEND =
  /\b(?:postgres\w*|mysql|sqlite|sql|databases?|redis|kafka|kubernetes|k8s|docker|containers?|back-?end|servers?|apis?|rest|graphql|grpc|node\.js|deno|bun|python|django|rails|queues?|caching|latency|throughput|scal\w+|distributed|microservices?|observability|migrations?|orm|s3|terraform)\b/i;

export const dev: Workspace = {
  id: "dev",
  name: "Lookout",
  description: "Lecteur de flux pour la veille technique.",
  categories: [
    { id: "ai", label: "AI", icon: "sparkle" },
    { id: "frontend", label: "Frontend", icon: "browser" },
    { id: "backend", label: "Backend", icon: "hard-drives" },
    { id: "tech", label: "Tech", icon: "newspaper" },
    { id: "gaming", label: "Jeux", icon: "game-controller" },
  ],
  feeds: [
    // ai
    {
      id: "hn-ai",
      name: "HN · AI",
      // Broader than a single term and a higher point floor than the rest of
      // this file's HN feeds: everything that matters in AI passes through HN,
      // so the query casts wide and lets the threshold thin it out.
      url: "https://hn.algolia.com/api/v1/search_by_date?tags=story&hitsPerPage=100&numericFilters=points>=100&query=AI+LLM+GPT+Claude&optionalWords=AI+LLM+GPT+Claude",
      category: "ai",
      cadence: "daily",
      titleMatch: IS_AI,
    },
    {
      id: "lobsters-ai",
      name: "Lobsters · AI",
      url: "https://lobste.rs/t/ai.rss",
      category: "ai",
      cadence: "daily",
    },
    // No Reddit: its unauthenticated RSS answers 429 to nearly every request
    // (x-ratelimit-remaining: 0), so a subreddit only ever showed up as an
    // unreachable source. Worth a return only through Reddit's OAuth API.

    // frontend
    // The two roundups at the end are the reference sources but both publish
    // weekly, and a quiet fortnight left the tab empty. The daily sources come
    // first for that reason.
    {
      id: "hn-frontend",
      name: "HN · Frontend",
      url: "https://hn.algolia.com/api/v1/search_by_date?tags=story&hitsPerPage=100&numericFilters=points>=50&query=CSS+frontend+JavaScript+browser&optionalWords=CSS+frontend+JavaScript+browser",
      category: "frontend",
      cadence: "daily",
      titleMatch: IS_FRONTEND,
    },
    {
      id: "lobsters-frontend",
      name: "Lobsters · Front",
      url: "https://lobste.rs/t/css,javascript,web.rss",
      category: "frontend",
      cadence: "daily",
    },
    {
      id: "smashing-magazine",
      name: "Smashing Magazine",
      url: "https://www.smashingmagazine.com/feed/",
      category: "frontend",
      cadence: "blog",
    },
    {
      id: "bram-us",
      name: "Bram.us",
      // Web platform changes as they land in the browsers, which is the one
      // thing the weekly roundups report a week late.
      url: "https://www.bram.us/feed/",
      category: "frontend",
      cadence: "blog",
    },
    {
      id: "theo",
      name: "Theo · t3.gg",
      // A YouTube channel's own feed. Its videos have no text to extract, so
      // their summary comes from Gemini watching the video (see summarize.ts).
      url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCbRP3c757lWg9M-U7TyEkXA",
      category: "frontend",
      cadence: "daily",
    },
    {
      id: "this-week-in-react",
      name: "This Week in React",
      // Covers React, Next.js and TypeScript releases in one weekly roundup,
      // which is why none of those three get their own feed here.
      url: "https://thisweekinreact.com/newsletter/rss.xml",
      category: "frontend",
      cadence: "weekly",
    },
    {
      id: "frontend-focus",
      name: "Frontend Focus",
      url: "https://frontendfoc.us/rss",
      category: "frontend",
      cadence: "weekly",
    },

    // backend
    // Same problem as frontend: the release feeds and the weeklies below go
    // quiet for days at a time, so these four carry the tab in between.
    {
      id: "hn-backend",
      name: "HN · Backend",
      url: "https://hn.algolia.com/api/v1/search_by_date?tags=story&hitsPerPage=100&numericFilters=points>=50&query=Postgres+database+backend+Kubernetes+API&optionalWords=Postgres+database+backend+Kubernetes+API",
      category: "backend",
      cadence: "daily",
      titleMatch: IS_BACKEND,
    },
    {
      id: "lobsters-backend",
      name: "Lobsters · Back",
      url: "https://lobste.rs/t/databases,devops,distributed.rss",
      category: "backend",
      cadence: "daily",
    },
    {
      id: "infoq",
      name: "InfoQ",
      url: "https://feed.infoq.com/",
      category: "backend",
      cadence: "daily",
      // High volume outlet: without a cap its latest hour would fill the list.
      dailyCap: 3,
    },
    {
      id: "cloudflare",
      name: "Cloudflare",
      url: "https://blog.cloudflare.com/rss/",
      category: "backend",
      cadence: "blog",
      dailyCap: 2,
    },
    // These two publish only at releases, which is the signal worth acting on
    // for a language and a runtime: a new major version, not a running commentary.
    {
      id: "nodejs",
      name: "Node.js",
      url: "https://nodejs.org/en/feed/blog.xml",
      category: "backend",
      cadence: "release",
      priority: "high",
    },
    {
      id: "python-insider",
      name: "Python Insider",
      url: "https://blog.python.org/feeds/posts/default",
      category: "backend",
      cadence: "release",
    },
    {
      id: "node-weekly",
      name: "Node Weekly",
      // Covers Node, Bun and Deno in one weekly roundup, which is why none of
      // the runtimes get their own blog feed here.
      url: "https://nodeweekly.com/rss",
      category: "backend",
      cadence: "weekly",
    },
    {
      id: "pycoders-weekly",
      name: "PyCoder's Weekly",
      url: "https://pycoders.com/feed",
      category: "backend",
      cadence: "weekly",
    },
    {
      id: "postgres-weekly",
      name: "Postgres Weekly",
      url: "https://postgresweekly.com/rss",
      category: "backend",
      cadence: "weekly",
    },

    // tech
    // Every source here drops AI headlines: they have their own tab, and left
    // alone they take over this one (a general tech outlet now files several a
    // day). The AI tab is the only place they belong.
    {
      id: "hn-frontpage",
      name: "HN · 150+",
      url: "https://hn.algolia.com/api/v1/search_by_date?tags=front_page&hitsPerPage=100&numericFilters=points>=150",
      category: "tech",
      cadence: "daily",
      priority: "high",
      titleMatch: NOT_AI,
    },
    {
      id: "ars-technica",
      name: "Ars Technica",
      url: "https://feeds.arstechnica.com/arstechnica/index",
      category: "tech",
      cadence: "daily",
      // High volume outlet: without a cap its latest hour would fill the list.
      dailyCap: 3,
      titleMatch: NOT_AI,
    },
    {
      id: "changelog-news",
      name: "Changelog News",
      url: "https://changelog.com/news/feed",
      category: "tech",
      cadence: "weekly",
      titleMatch: NOT_AI,
    },
    {
      id: "krebs",
      name: "Krebs on Security",
      url: "https://krebsonsecurity.com/feed/",
      category: "tech",
      cadence: "blog",
      titleMatch: NOT_AI,
    },
    {
      id: "github-blog",
      name: "GitHub Blog",
      url: "https://github.blog/feed/",
      category: "tech",
      cadence: "release",
      titleMatch: NOT_AI,
    },
    {
      id: "the-verge",
      name: "The Verge",
      url: "https://www.theverge.com/rss/index.xml",
      category: "tech",
      cadence: "daily",
      dailyCap: 3,
      titleMatch: NOT_AI,
    },

    // gaming
    {
      id: "push-square",
      name: "Push Square",
      url: "https://www.pushsquare.com/feeds/latest",
      category: "gaming",
      cadence: "daily",
    },
    {
      id: "nintendo-life",
      name: "Nintendo Life",
      url: "https://www.nintendolife.com/feeds/latest",
      category: "gaming",
      cadence: "daily",
    },
    {
      id: "vgc",
      name: "VGC",
      url: "https://www.videogameschronicle.com/feed/",
      category: "gaming",
      cadence: "daily",
    },
    {
      id: "gamekult",
      name: "Gamekult",
      url: "https://www.gamekult.com/feed.xml",
      category: "gaming",
      cadence: "daily",
    },
    {
      id: "eurogamer",
      name: "Eurogamer",
      url: "https://www.eurogamer.net/feed",
      category: "gaming",
      cadence: "daily",
      priority: "low",
    },
  ],
};
