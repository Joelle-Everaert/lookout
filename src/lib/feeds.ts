export type Category = "ai" | "frontend" | "backend" | "tech" | "gaming";
export type Feed = {
  id: string;
  name: string;
  url: string;
  category: Category;
  /** When set, only items whose title matches are kept. Never use the g flag. */
  titleMatch?: RegExp;
};

/**
 * Topics worth keeping from a channel that also covers drama and hardware.
 *
 * ponytail: YouTube feeds carry no description, so this can only read the
 * title. Deliberately vague titles ("It's Here.") are dropped rather than
 * guessed, which loses a few good videos and keeps the noise out.
 */
const DEV_AND_AI =
  /\b(ai|agents?|llms?|models?|gpt|codex|openai|anthropic|claude|gemini|cursor|copilot|nvidia|prompts?|tokens?|react|next\.?js|typescript|javascript|css|node|bun|deno|frameworks?|codebases?|repos?|prs?|git|terminals?|clis?|editors?|ide|databases?|sql|apis?|deploys?|builds?|benchmarks?|types?|libraries|library)\b/i;

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: "ai", label: "AI" },
  { id: "frontend", label: "Frontend" },
  { id: "backend", label: "Backend" },
  { id: "tech", label: "Tech" },
  { id: "gaming", label: "Jeux" },
];

export const FEEDS: Feed[] = [
  // ai
  // Anthropic publishes no RSS feed at all (every /news variant returns 404).
  // Import AI, the newsletter of Anthropic cofounder Jack Clark, stands in.
  {
    id: "import-ai",
    name: "Import AI",
    url: "https://importai.substack.com/feed",
    category: "ai",
  },
  {
    id: "openai",
    name: "OpenAI",
    url: "https://openai.com/blog/rss.xml",
    category: "ai",
  },
  {
    id: "huggingface",
    name: "Hugging Face",
    url: "https://huggingface.co/blog/feed.xml",
    category: "ai",
  },
  {
    id: "deepmind",
    name: "Google DeepMind",
    url: "https://deepmind.google/blog/rss.xml",
    category: "ai",
  },
  {
    id: "simonwillison",
    name: "Simon Willison",
    url: "https://simonwillison.net/atom/everything/",
    category: "ai",
  },
  {
    id: "hn-llm",
    name: "HN · LLM",
    url: "https://hnrss.org/newest?q=LLM&points=50",
    category: "ai",
  },

  // frontend
  {
    id: "react",
    name: "React",
    url: "https://react.dev/rss.xml",
    category: "frontend",
  },
  // Vercel is deliberately absent: every feed URL it exposes serves the same
  // 1565 entry product changelog (3.5 MB), mostly paid tier announcements. What
  // matters here already comes through the Next.js blog.
  {
    id: "nextjs",
    name: "Next.js",
    url: "https://nextjs.org/feed.xml",
    category: "frontend",
  },
  {
    id: "typescript",
    name: "TypeScript",
    url: "https://devblogs.microsoft.com/typescript/feed/",
    category: "frontend",
  },
  {
    id: "webdev",
    name: "web.dev",
    url: "https://web.dev/static/blog/feed.xml",
    category: "frontend",
  },
  {
    id: "css-tricks",
    name: "CSS-Tricks",
    url: "https://css-tricks.com/feed/",
    category: "frontend",
  },
  {
    id: "joshcomeau",
    name: "Josh Comeau",
    url: "https://www.joshwcomeau.com/rss.xml",
    category: "frontend",
  },
  // YouTube exposes a per-channel Atom feed. This id is Theo's channel
  // (youtube.com/@t3dotgg), filtered down to the AI and tooling videos.
  {
    id: "theo",
    name: "Theo (t3.gg)",
    url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCbRP3c757lWg9M-U7TyEkXA",
    category: "frontend",
    titleMatch: DEV_AND_AI,
  },

  // backend
  {
    id: "nodejs",
    name: "Node.js",
    url: "https://nodejs.org/en/feed/blog.xml",
    category: "backend",
  },
  {
    id: "python-insider",
    name: "Python Insider",
    url: "https://blog.python.org/feeds/posts/default",
    category: "backend",
  },
  {
    id: "bun",
    name: "Bun",
    url: "https://bun.sh/rss.xml",
    category: "backend",
  },
  {
    id: "deno",
    name: "Deno",
    url: "https://deno.com/feed",
    category: "backend",
  },
  {
    id: "realpython",
    name: "Real Python",
    url: "https://realpython.com/atom.xml",
    category: "backend",
  },

  // tech
  {
    id: "hn-frontpage",
    name: "HN · 150+",
    url: "https://hnrss.org/frontpage?points=150",
    category: "tech",
  },
  {
    id: "the-verge",
    name: "The Verge",
    url: "https://www.theverge.com/rss/tech/index.xml",
    category: "tech",
  },
  {
    id: "ars-technica",
    name: "Ars Technica",
    url: "https://feeds.arstechnica.com/arstechnica/index",
    category: "tech",
  },
  {
    id: "github-changelog",
    name: "GitHub Changelog",
    url: "https://github.blog/changelog/feed/",
    category: "tech",
  },

  // gaming
  {
    id: "push-square",
    name: "Push Square",
    url: "https://www.pushsquare.com/feeds/latest",
    category: "gaming",
  },
  {
    id: "nintendo-life",
    name: "Nintendo Life",
    url: "https://www.nintendolife.com/feeds/latest",
    category: "gaming",
  },
  {
    id: "eurogamer",
    name: "Eurogamer",
    url: "https://www.eurogamer.net/feed",
    category: "gaming",
  },
  {
    id: "vgc",
    name: "VGC",
    url: "https://www.videogameschronicle.com/feed/",
    category: "gaming",
  },
  {
    id: "gamekult",
    name: "Gamekult",
    url: "https://www.gamekult.com/feed.xml",
    category: "gaming",
  },
];

export function isCategory(value: string): value is Category {
  return CATEGORIES.some((c) => c.id === value);
}

export function feedsFor(category?: Category): Feed[] {
  return category ? FEEDS.filter((f) => f.category === category) : FEEDS;
}
