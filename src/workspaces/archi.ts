import type { Workspace } from "@/lib/feeds";

/**
 * Sources from sources-archi.md. Three optional outlets named in that doc
 * (Le Matricule des Anges, Les Inrocks musique, e-flux, The Art Newspaper,
 * Beaux Arts Magazine) came with no feed URL and are left out rather than
 * guessed at: a wrong URL fails silently as a source that never publishes,
 * which is worse than a source that's simply missing. Add them once a real
 * feed URL is confirmed.
 *
 * The doc's own note stands: "Toutes les URLs sont à vérifier à
 * l'intégration, les sites culturels changent souvent de CMS." Checked again
 * in September 2026, which is where the replacement URLs and the removals
 * below come from.
 */
export const archi: Workspace = {
  id: "archi",
  name: "Lookout Archi",
  description: "Veille architecture, livres, musique et art contemporain.",
  categories: [
    { id: "architecture", label: "Architecture", icon: "buildings" },
    { id: "livres", label: "Livres", icon: "books" },
    { id: "musique", label: "Musique", icon: "vinyl-record" },
    { id: "art", label: "Art contemporain", icon: "paint-brush" },
  ],
  feeds: [
    // architecture
    {
      id: "divisare",
      name: "Divisare",
      // The site-wide /feed is gone (404). This is the one feed its homepage
      // still links to. It files one entry per published image, so a project
      // shows up several times; selectArticles' URL dedupe folds them back.
      url: "https://divisare.com/publications/11/feed",
      category: "architecture",
      cadence: "daily",
    },
    {
      id: "architectural-review",
      name: "The Architectural Review",
      url: "https://www.architectural-review.com/feed",
      category: "architecture",
      // "blog" rather than "weekly", here and for A+ and Chroniques: the
      // reading panel hides the AI summary on weekly sources, which is meant
      // for newsletter digests, and these sites publish full articles.
      cadence: "blog",
    },
    {
      id: "a-plus",
      name: "A+ Architecture in Belgium",
      // WordPress with every RSS route switched off (they all redirect to the
      // homepage), so this reads the site's REST API instead. articles.ts
      // recognises the /wp-json/ path.
      url: "https://a-plus.be/wp-json/wp/v2/posts?per_page=20&lang=fr&_fields=date_gmt,link,title,excerpt",
      category: "architecture",
      cadence: "blog",
    },
    {
      id: "chroniques-architecture",
      name: "Chroniques d'architecture",
      url: "https://chroniques-architecture.com/feed/",
      category: "architecture",
      cadence: "blog",
    },
    {
      id: "dezeen",
      name: "Dezeen",
      url: "https://www.dezeen.com/architecture/feed/",
      category: "architecture",
      cadence: "daily",
      dailyCap: 3,
    },
    {
      id: "archdaily",
      name: "ArchDaily",
      url: "https://www.archdaily.com/feed",
      category: "architecture",
      cadence: "daily",
      dailyCap: 3,
      enabledByDefault: false,
    },
    {
      id: "designboom-architecture",
      name: "Designboom architecture",
      url: "https://www.designboom.com/architecture/feed/",
      category: "architecture",
      cadence: "daily",
      enabledByDefault: false,
    },
    {
      id: "archinect",
      name: "Archinect",
      // archinect.com answers every non-browser request with a Cloudflare
      // challenge (403), whatever the user agent. Its Feedburner mirror is
      // still kept up to date and links back to archinect.com.
      url: "https://feeds.feedburner.com/archinect",
      category: "architecture",
      cadence: "daily",
      enabledByDefault: false,
    },

    // livres
    {
      id: "en-attendant-nadeau",
      name: "En attendant Nadeau",
      url: "https://www.en-attendant-nadeau.fr/feed/",
      category: "livres",
      cadence: "daily",
    },
    {
      id: "carnet-et-les-instants",
      name: "Le Carnet et les Instants",
      url: "https://le-carnet-et-les-instants.net/feed/",
      category: "livres",
      cadence: "weekly",
    },
    {
      id: "diacritik",
      name: "Diacritik",
      url: "https://diacritik.com/feed/",
      category: "livres",
      cadence: "daily",
    },
    {
      id: "paris-review-daily",
      name: "The Paris Review, The Daily",
      url: "https://www.theparisreview.org/blog/feed/",
      category: "livres",
      cadence: "daily",
    },
    {
      id: "literary-hub",
      name: "Literary Hub",
      url: "https://lithub.com/feed/",
      category: "livres",
      cadence: "daily",
      dailyCap: 3,
    },
    {
      id: "lrb",
      name: "London Review of Books",
      url: "https://www.lrb.co.uk/feeds/rss",
      category: "livres",
      cadence: "weekly",
      enabledByDefault: false,
    },

    // musique
    // Removed: Rif Raf (the site answers every feed path with an HTML page)
    // and Resident Advisor (its news feed is a 404; only the podcast feed
    // survives, which is mixes rather than news).
    {
      id: "bandcamp-daily",
      name: "Bandcamp Daily",
      url: "https://daily.bandcamp.com/feed",
      category: "musique",
      cadence: "daily",
    },
    {
      id: "the-quietus",
      name: "The Quietus",
      url: "https://thequietus.com/feed/",
      category: "musique",
      cadence: "daily",
    },
    {
      id: "gonzo-circus",
      name: "Gonzo (circus)",
      url: "https://www.gonzocircus.com/feed/",
      category: "musique",
      cadence: "weekly",
    },
    {
      id: "pitchfork",
      name: "Pitchfork",
      url: "https://pitchfork.com/feed/feed-news/rss",
      category: "musique",
      cadence: "daily",
      dailyCap: 3,
    },

    // art
    // Removed: Frieze (403 on every feed path, and its Feedburner mirror
    // stopped in July 2020) and H ART (now Glean, whose old feed redirects to
    // a 404 archive and whose new site publishes no feed).
    {
      id: "contemporary-art-daily",
      name: "Contemporary Art Daily",
      url: "https://contemporaryartdaily.com/feed/",
      category: "art",
      cadence: "daily",
    },
    {
      id: "hyperallergic",
      name: "Hyperallergic",
      url: "https://hyperallergic.com/feed/",
      category: "art",
      cadence: "daily",
      dailyCap: 3,
    },
  ],
};
