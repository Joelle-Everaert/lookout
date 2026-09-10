export type Category = "ai" | "frontend" | "backend" | "tech";
export type Feed = { id: string; name: string; url: string; category: Category };

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: "ai", label: "AI" },
  { id: "frontend", label: "Frontend" },
  { id: "backend", label: "Backend" },
  { id: "tech", label: "Tech" },
];

export const FEEDS: Feed[] = [
  // ai
  // Anthropic ne publie aucun flux RSS (toutes les variantes de /news répondent 404).
  // Import AI, la newsletter de Jack Clark, cofondateur d'Anthropic, sert de remplaçant.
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
  // ponytail: ce flux pèse 3,5 Mo (contenu complet), au-delà des 2 Mo du data
  // cache Next, donc il est refetché à chaque revalidation de /frontend. Si ça
  // devient gênant, le mettre en cache soi-même ou ne garder que le changelog.
  {
    id: "vercel",
    name: "Vercel",
    url: "https://vercel.com/atom",
    category: "frontend",
  },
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
];

export function isCategory(value: string): value is Category {
  return CATEGORIES.some((c) => c.id === value);
}

export function feedsFor(category?: Category): Feed[] {
  return category ? FEEDS.filter((f) => f.category === category) : FEEDS;
}
