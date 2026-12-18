# Lookout

Live at [lookout.joelle-everaert.com](https://lookout.joelle-everaert.com)

A personal feed reader for keeping up with the news without opening twenty tabs.

Lookout gathers a hand-picked set of sources (RSS and Atom feeds, Hacker News, YouTube) into a
few categories, keeps only the last seven days, and sums up any article in three bullets with AI.
It is built for a single reader: no account, no database, hosted on Vercel, and installable on a
phone's home screen. The interface is in French.

## Features

- **Balanced lists**: a daily cap per source keeps the chatty ones from burying the others.
- **Reading panel**: articles open in place, in a side column on desktop and a bottom sheet on mobile.
- **AI summaries**: three factual bullets in French, English or the article's own language,
  streamed as they are written. YouTube videos work too.
- **À lire**: save an article for later. It stays there after it leaves the feeds.
- **Read state**: unread counts per category and per source.
- **Sources on demand**: filter a category by source, or switch a source off in the settings.
- **Shareable links**: every article has a URL that opens it in Lookout.
- **Home screen app**: web manifest, icons and iOS launch screens, pull to refresh, dark and light
  themes. There is no service worker, so it needs a connection.

## Workspaces

One codebase serves two apps, each with its own name, categories and sources. The
`NEXT_PUBLIC_WORKSPACE` variable picks which one is built.

| Workspace | App name | Categories |
| --- | --- | --- |
| `dev` (default) | Lookout | AI, Frontend, Backend, Tech, Jeux |
| `archi` | Lookout Archi | Architecture, Livres, Musique, Art contemporain |

To add or change a source, edit `src/workspaces/dev.ts` or `src/workspaces/archi.ts`.

## Stack

| Area | Tools |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| UI | Tailwind CSS v4, shadcn/ui on Radix, Phosphor icons, Geist |
| Feeds | rss-parser, plus the Hacker News (Algolia) and WordPress JSON APIs |
| Article text | Mozilla Readability with linkedom |
| Summaries | Gemini Flash Lite by default, Groq (Llama 3.3 70B) as an alternative |
| Storage | The browser's `localStorage` and the Next.js cache |
| Tests | Node's built-in test runner |
| Hosting | Vercel |

## Getting started

You need pnpm and a recent Node.js version (24 works): the tests run TypeScript files directly.

```bash
pnpm install
pnpm dev
```

The app runs on [localhost:3119](http://localhost:3119). Feeds work without any configuration. For
AI summaries, create a `.env.local` file:

```bash
GEMINI_API_KEY=your-key
```

### Environment variables

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Needed for summaries with Gemini |
| `SUMMARY_PROVIDER` | `gemini` (default) or `groq`, which cannot summarise videos |
| `GROQ_API_KEY` | Needed when `SUMMARY_PROVIDER` is `groq` |
| `NEXT_PUBLIC_WORKSPACE` | `dev` (default) or `archi` |

### Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Runs the `dev` workspace on port 3119 |
| `pnpm dev:archi` | Runs the `archi` workspace on port 1303, alongside the other if needed |
| `pnpm build` | Builds for production |
| `pnpm start` | Serves the production build on port 3119 |
| `pnpm lint` | Runs ESLint |
| `pnpm test` | Runs the unit tests |

## How it works

**Feeds.** The server fetches a category's sources in parallel and caches them for 30 minutes. It
removes duplicates, drops anything older than seven days and applies the daily caps. A source that
fails is reported in the page without breaking the rest. The refresh button clears the cache.

**Summaries.** `POST /api/summary` fetches the article, extracts its text and streams the model's
answer. A YouTube link goes to Gemini as is. Each finished summary is cached for 30 days per
language, and new ones are limited to about 60 an hour per IP address to protect the free quota.
Paywalled pages and pages that need JavaScript usually cannot be summarised.

**Personal data.** Settings, read articles and saved articles live in `localStorage`, so they stay
on one device and do not sync.

## Project structure

```
src/
  app/          Pages, API routes (feed, summary) and the web manifest
  components/   Interface, with the shadcn/ui primitives in ui/
  hooks/        Client state: settings, saved articles, summaries, unread counts
  lib/          Feed fetching, text extraction, summaries, and their tests
  workspaces/   Categories and sources of each app
```
