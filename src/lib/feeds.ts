export type Category = "ai" | "frontend" | "backend" | "tech" | "gaming";

/** How a feed publishes. Releases are actionable, the rest is reading. */
export type Cadence = "release" | "daily" | "weekly" | "blog";

/** Drives how many slots a feed may take in a category. */
export type Priority = "high" | "normal" | "low";

export type Feed = {
  id: string;
  name: string;
  url: string;
  category: Category;
  cadence: Cadence;
  /** Defaults to "normal". */
  priority?: Priority;
  /** When set, only items whose title matches are kept. Never use the g flag. */
  titleMatch?: RegExp;
};

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: "ai", label: "AI" },
  { id: "frontend", label: "Frontend" },
  { id: "backend", label: "Backend" },
  { id: "tech", label: "Tech" },
  { id: "gaming", label: "Jeux" },
];

/**
 * Topics worth keeping from a channel that also covers drama and hardware.
 *
 * ponytail: YouTube feeds carry no description, so this can only read the
 * title. Deliberately vague titles ("It's Here.") are dropped rather than
 * guessed, which loses a few good videos and keeps the noise out.
 */
const DEV_AND_AI =
  /\b(ai|agents?|llms?|models?|gpt|codex|openai|anthropic|claude|gemini|cursor|copilot|nvidia|prompts?|tokens?|react|next\.?js|typescript|javascript|css|node|bun|deno|frameworks?|codebases?|repos?|prs?|git|terminals?|clis?|editors?|ide|databases?|sql|apis?|deploys?|builds?|benchmarks?|types?|libraries|library)\b/i;

export const FEEDS: Feed[] = [
  // ai
  {
    id: "openai",
    name: "OpenAI",
    url: "https://openai.com/news/rss.xml",
    category: "ai",
    cadence: "release",
    priority: "high",
  },
  {
    id: "simonwillison",
    name: "Simon Willison",
    url: "https://simonwillison.net/atom/everything/",
    category: "ai",
    cadence: "blog",
    priority: "high",
  },
  {
    id: "huggingface",
    name: "Hugging Face",
    url: "https://huggingface.co/blog/feed.xml",
    category: "ai",
    cadence: "blog",
  },
  {
    id: "deepmind",
    name: "Google DeepMind",
    url: "https://deepmind.google/blog/rss.xml",
    category: "ai",
    cadence: "blog",
  },
  {
    id: "hn-llm",
    name: "HN · LLM",
    url: "https://hnrss.org/newest?q=LLM&points=50",
    category: "ai",
    cadence: "daily",
  },
  // Anthropic publishes no RSS feed at all (every /news variant returns 404) and
  // the alternatives need rss.app or a cron, both out of scope. Import AI, the
  // newsletter of Anthropic cofounder Jack Clark, stands in.
  {
    id: "import-ai",
    name: "Import AI",
    url: "https://importai.substack.com/feed",
    category: "ai",
    cadence: "weekly",
    priority: "low",
  },

  // frontend
  {
    id: "react",
    name: "React",
    url: "https://react.dev/rss.xml",
    category: "frontend",
    cadence: "blog",
    priority: "high",
  },
  {
    id: "nextjs",
    name: "Next.js",
    url: "https://nextjs.org/feed.xml",
    category: "frontend",
    cadence: "release",
    priority: "high",
  },
  {
    id: "typescript",
    name: "TypeScript",
    url: "https://devblogs.microsoft.com/typescript/feed/",
    category: "frontend",
    cadence: "release",
    priority: "high",
  },
  // Any GitHub repo exposes its releases at /releases.atom. These two are the
  // stack this app is built on, so their releases are worth acting on.
  {
    id: "shadcn",
    name: "shadcn/ui",
    url: "https://github.com/shadcn-ui/ui/releases.atom",
    category: "frontend",
    cadence: "release",
    priority: "high",
  },
  {
    id: "tailwind",
    name: "Tailwind CSS",
    url: "https://github.com/tailwindlabs/tailwindcss/releases.atom",
    category: "frontend",
    cadence: "release",
    priority: "high",
  },
  {
    id: "this-week-in-react",
    name: "This Week in React",
    url: "https://thisweekinreact.com/newsletter/rss.xml",
    category: "frontend",
    cadence: "weekly",
  },
  // YouTube exposes a per-channel Atom feed. This id is Theo's channel
  // (youtube.com/@t3dotgg), filtered down to the AI and tooling videos.
  {
    id: "theo",
    name: "Theo (t3.gg)",
    url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCbRP3c757lWg9M-U7TyEkXA",
    category: "frontend",
    cadence: "daily",
    priority: "low",
    titleMatch: DEV_AND_AI,
  },

  // backend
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
    id: "postgresql",
    name: "PostgreSQL",
    url: "https://www.postgresql.org/news.rss",
    category: "backend",
    cadence: "release",
  },
  {
    id: "bun",
    name: "Bun",
    url: "https://bun.sh/rss.xml",
    category: "backend",
    cadence: "blog",
  },
  {
    id: "deno",
    name: "Deno",
    url: "https://deno.com/feed",
    category: "backend",
    cadence: "blog",
  },
  {
    id: "cloudflare",
    name: "Cloudflare",
    url: "https://blog.cloudflare.com/rss/",
    category: "backend",
    cadence: "blog",
    priority: "low",
  },
  {
    id: "realpython",
    name: "Real Python",
    url: "https://realpython.com/atom.xml",
    category: "backend",
    cadence: "blog",
    priority: "low",
  },
  {
    id: "hn-backend",
    name: "HN · backend",
    url: "https://hnrss.org/newest?q=postgres+OR+node+OR+python&points=80",
    category: "backend",
    cadence: "daily",
    priority: "low",
  },

  // tech
  {
    id: "hn-frontpage",
    name: "HN · 150+",
    url: "https://hnrss.org/frontpage?points=150",
    category: "tech",
    cadence: "daily",
    priority: "high",
  },
  {
    id: "ars-technica",
    name: "Ars Technica",
    url: "https://feeds.arstechnica.com/arstechnica/index",
    category: "tech",
    cadence: "daily",
  },
  {
    id: "changelog-news",
    name: "Changelog News",
    url: "https://changelog.com/news/feed",
    category: "tech",
    cadence: "weekly",
  },
  {
    id: "krebs",
    name: "Krebs on Security",
    url: "https://krebsonsecurity.com/feed/",
    category: "tech",
    cadence: "blog",
  },
  {
    id: "github-changelog",
    name: "GitHub Changelog",
    url: "https://github.blog/changelog/feed/",
    category: "tech",
    cadence: "release",
  },
  {
    id: "the-verge",
    name: "The Verge",
    url: "https://www.theverge.com/rss/tech/index.xml",
    category: "tech",
    cadence: "daily",
    priority: "low",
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
];

/** Slots a single feed may take in a category, by priority. */
export const PRIORITY_CAPS: Record<Priority, number> = {
  high: 15,
  normal: 10,
  low: 5,
};

const BY_ID = new Map(FEEDS.map((feed) => [feed.id, feed]));

export function feedById(id: string): Feed | undefined {
  return BY_ID.get(id);
}

export function capFor(sourceId: string): number {
  return PRIORITY_CAPS[BY_ID.get(sourceId)?.priority ?? "normal"];
}

export function isCategory(value: string): value is Category {
  return CATEGORIES.some((c) => c.id === value);
}

export function feedsFor(category?: Category): Feed[] {
  return category ? FEEDS.filter((f) => f.category === category) : FEEDS;
}
