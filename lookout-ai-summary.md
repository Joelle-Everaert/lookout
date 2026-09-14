# Lookout — Panneau de lecture et résumé IA

Section à ajouter au prompt Claude Code. Le reste de l'app (liste, sidebar, workspaces, vignettes avec placeholder initiale) existe déjà et ne change pas.

## Comportement

Cliquer un item de la liste n'ouvre plus l'article dans un nouvel onglet : ça ouvre un **panneau de lecture**. L'icône ↗ à droite de l'item garde le comportement actuel (lien externe direct).

- **Desktop (≥ 1024px)** : troisième colonne à droite de la liste, largeur ~40 %, la liste se resserre. Le panneau reste ouvert quand on change d'item.
- **Mobile / tablette** : shadcn `Sheet` côté `bottom`, hauteur 92vh, coins arrondis en haut, scroll interne. Swipe down ou tap sur l'overlay pour fermer.

Ouvrir un item le marque comme **lu**.

## Contenu du panneau, dans l'ordre

1. **Meta** : nom de la source · date relative · `points · commentaires` pour HN/Lobsters. Geist Mono, même style que la liste.
2. **Titre** : `text-2xl`, `font-semibold`, cliquable vers l'article (nouvel onglet).
3. **Vignette** : même logique que la liste (image réelle, sinon placeholder initiale). En 16:9, hauteur max 220px, radius imbriqué.
4. **Bloc « Résumé IA »** : voir ci-dessous.
5. **Actions**, en bas, sticky sur mobile :
   - `Lire l'article original` : bouton primaire, ouvre `article.url` en nouvel onglet.
   - `Suivant` : bouton secondaire, passe à l'item non lu suivant dans la liste courante (même catégorie, mêmes filtres). Désactivé quand il n'y en a plus. Sur desktop, raccourci `J` / `→`.
   - Icône « marque-page » (À lire) et icône « marquer non lu » à droite, discrètes.

## Bloc « Résumé IA »

Card avec une bordure gauche de 2px en couleur accent. En-tête : icône `Sparkle` + label `RÉSUMÉ IA` en Geist Mono uppercase, et à droite le meta `3 points · ~20 s`.

**Contenu : exactement 3 puces**, une phrase chacune, en français, factuelles. Rien d'autre : pas de paragraphe, pas d'intro, pas de conclusion.

États obligatoires :

- `idle` : bouton `Résumer` dans la card (par défaut, pas d'appel automatique).
- `loading` : skeleton de 3 lignes de largeurs différentes, streaming des puces au fur et à mesure.
- `done` : les 3 puces.
- `error` : « Impossible de résumer cet article » + raison courte quand connue (paywall, page vide, timeout). Bouton `Réessayer`.

Réglage dans **Réglages** : `Résumer automatiquement à l'ouverture` (off par défaut). Quand il est on, l'état `idle` est sauté.

Le bloc est **masqué** pour les feeds `cadence: "weekly"` : résumer un digest hebdo n'a pas de sens.

## API : `POST /api/summary`

Body : `{ url: string }`. Réponse en **streaming** (texte, une puce par ligne préfixée par `- `).

1. **URL à résumer** : pour HN et Lobsters, l'article externe (`article.externalUrl`), jamais la page de discussion. Pour les autres, `article.url`. Si un item HN n'a pas de lien externe (Ask HN, Show HN texte), résumer le texte du post.
2. **Extraction** : fetch du HTML avec un User-Agent de navigateur, puis `@mozilla/readability` + `linkedom` (pas jsdom, trop lourd pour une function Vercel). Tronquer à ~6 000 mots. Si le texte extrait fait moins de 200 mots → erreur `empty` (paywall ou page JS).
3. **LLM** : fonction `summarize(text: string): AsyncIterable<string>` dans `src/lib/summarize.ts`, avec le fournisseur choisi par `SUMMARY_PROVIDER` (`gemini` | `groq` | `anthropic`). Implémenter `gemini` et `groq` (free tiers), laisser `anthropic` en stub documenté. Clés dans des env vars **serveur** (`GEMINI_API_KEY`, `GROQ_API_KEY`), jamais `NEXT_PUBLIC_`.
4. **Prompt système**, à ne pas paraphraser :

   > Tu résumes un article pour un lecteur pressé. Réponds en français avec exactement trois puces, une phrase chacune, commençant par `- `. N'utilise que des faits explicitement présents dans le texte fourni. N'ajoute aucune interprétation, prédiction ou contexte extérieur. Si le texte ne permet pas d'écrire trois puces factuelles, écris-en moins. Aucune introduction, aucune conclusion.

5. **Cache** : par URL normalisée (sans query tracking `utm_*`, sans fragment), `revalidate` 30 jours. Un article ne change pas ; deuxième ouverture = zéro appel. Utiliser le Data Cache Next (`unstable_cache` ou `"use cache"` selon la version) plutôt qu'une base.
6. **Timeout** : abort du fetch HTML à 6 s, du LLM à 20 s. Configurer `maxDuration` de la route en conséquence pour Vercel Hobby.
7. **Rate limit** basique : 60 appels / heure / IP en mémoire, pour ne pas cramer le free tier si l'URL fuite.

## Modèle de données

Ajouter à `Article` : `externalUrl?: string` (déjà disponible dans la réponse Algolia pour HN, dans le RSS Lobsters via `<link>` vs `<comments>`).

État client dans le store existant : `openArticleId: string | null`, `summaries: Record<articleId, { status, bullets: string[], error?: string }>` (non persisté, mémoire de session).

## Contraintes

- pnpm uniquement.
- TypeScript strict, aucun `any`.
- Le panneau est un composant client ; l'appel au résumé passe par `fetch` avec `ReadableStream`, pas de lib de streaming supplémentaire.
- `pnpm lint` et `pnpm build` passent avant commit.

## Ordre de travail

1. Panneau desktop + Sheet mobile, avec meta / titre / vignette / actions, sans résumé. Suivant fonctionnel, raccourcis clavier. → **Pause, montre-moi.**
2. Route `/api/summary` testée en `curl` sur 5 URLs (un blog, un TechCrunch, un HN externe, un Ask HN, un paywall).
3. Bloc Résumé IA avec ses 4 états, réglage auto/on demand, masquage sur weekly.
4. Cache, timeouts, rate limit.
