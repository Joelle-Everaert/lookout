import type { Workspace } from "@/lib/feeds";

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
      // so the query casts wide and lets the threshold do the filtering.
      url: "https://hnrss.org/newest?q=AI+OR+LLM+OR+GPT+OR+Claude&points=100",
      category: "ai",
      cadence: "daily",
    },
    {
      id: "lobsters-ai",
      name: "Lobsters · AI",
      url: "https://lobste.rs/t/ai.rss",
      category: "ai",
      cadence: "daily",
    },
    {
      id: "r-localllama",
      name: "r/LocalLLaMA",
      url: "https://www.reddit.com/r/LocalLLaMA/top/.rss?t=day",
      category: "ai",
      cadence: "daily",
      priority: "low",
    },

    // frontend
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
    {
      id: "josh-comeau",
      name: "Josh Comeau",
      url: "https://www.joshwcomeau.com/rss.xml",
      category: "frontend",
      cadence: "blog",
    },

    // backend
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
      // High volume outlet: without a cap its latest hour would fill the list.
      dailyCap: 3,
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
      id: "github-blog",
      name: "GitHub Blog",
      url: "https://github.blog/feed/",
      category: "tech",
      cadence: "release",
    },
    {
      id: "the-verge",
      name: "The Verge",
      url: "https://www.theverge.com/rss/index.xml",
      category: "tech",
      cadence: "daily",
      dailyCap: 3,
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
