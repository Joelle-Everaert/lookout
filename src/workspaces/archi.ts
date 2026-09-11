import type { Workspace } from "@/lib/feeds";

/**
 * Sources from sources-archi.md. Three optional outlets named in that doc
 * (Le Matricule des Anges, Les Inrocks musique, e-flux, The Art Newspaper,
 * Beaux Arts Magazine) came with no feed URL and are left out rather than
 * guessed at — a wrong URL fails silently as a source that never publishes,
 * which is worse than a source that's simply missing. Add them once a real
 * feed URL is confirmed.
 *
 * The doc's own note stands: "Toutes les URLs sont à vérifier à
 * l'intégration, les sites culturels changent souvent de CMS."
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
      url: "https://divisare.com/feed",
      category: "architecture",
      cadence: "daily",
    },
    {
      id: "architectural-review",
      name: "The Architectural Review",
      url: "https://www.architectural-review.com/feed",
      category: "architecture",
      cadence: "weekly",
    },
    {
      id: "a-plus",
      name: "A+ Architecture in Belgium",
      url: "https://www.a-plus.be/fr/feed/",
      category: "architecture",
      cadence: "weekly",
    },
    {
      id: "chroniques-architecture",
      name: "Chroniques d'architecture",
      url: "https://chroniques-architecture.com/feed/",
      category: "architecture",
      cadence: "weekly",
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
      url: "https://archinect.com/feed",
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
      id: "rif-raf",
      name: "Rif Raf",
      url: "https://rifraf.be/feed/",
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
    {
      id: "resident-advisor",
      name: "Resident Advisor",
      url: "https://ra.co/xml/rss.xml",
      category: "musique",
      cadence: "daily",
      enabledByDefault: false,
    },

    // art
    {
      id: "contemporary-art-daily",
      name: "Contemporary Art Daily",
      url: "https://contemporaryartdaily.com/feed/",
      category: "art",
      cadence: "daily",
    },
    {
      id: "frieze",
      name: "Frieze",
      url: "https://www.frieze.com/rss.xml",
      category: "art",
      cadence: "daily",
    },
    {
      id: "hart-magazine",
      name: "H ART",
      url: "https://www.hart-magazine.be/feed/",
      category: "art",
      cadence: "weekly",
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
