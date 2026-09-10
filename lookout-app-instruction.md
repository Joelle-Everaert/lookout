# Contexte

Je suis dev frontend TypeScript/React. Je veux une petite app perso de veille technique, utilisable sur iPhone (PWA installée) et sur Mac (navigateur), hébergée gratuitement sur Vercel (plan Hobby). Pas d'auth, pas de multi-utilisateur : c'est pour moi seule.

Package manager : **pnpm uniquement**. Jamais `npx`, `npm` ni `yarn`. Utilise `pnpm dlx` quand un exécutable est nécessaire.

# Stack (non négociable)

- Next.js (App Router, TypeScript, `src/` directory)
- Tailwind CSS v4
- shadcn/ui pour les primitives (Tabs, Sheet, Button, Badge, Skeleton, Switch, Toggle)
- Icônes : `@phosphor-icons/react` (pas Lucide, même si shadcn l'installe par défaut : retire-le)
- Police : Geist via `next/font`, Geist Mono pour les dates/compteurs
- Parsing :]4;93;rgb:8787/0000/ffff\]4;94;rgb:8787/5f5f/0000\ `rss-parser`
- PWA : `@serwist/next`
- Aucune base de données pour la v1. Aucun cron. Aucun service payant.

Init : `pnpm dlx create-next-app@latest . --ts --tailwind --app --src-dir --eslint --no-import-alias-prompt`, puis `pnpm dlx shadcn@latest init`.

# Design

Une skill est installée dans `.claude/skills/landing-page-design/SKILL.md`. **Applique uniquement la Part B, sections B1, B2, B3, B4, B6, B7, B8, B9.** Ignore totalement la Part A, B5 (hero), B10 et B11 (tagline reveal) : ce n'est pas une landing page, c'est une app. Aucun hero, aucun CTA marketing, aucune section tagline.

Direction : sombre par défaut (fond `#181818`, surfaces `#1F1F1F` / `#272727`), thème clair disponible via toggle. Sobre, dense mais respirant, typographie soignée. Ça doit re]4;95;rgb:8787/5f5f/5f5f\]4;96;rgb:8787/5f5f/8787\ssembler à un bon lecteur RSS (Reeder, Matter), pas à un dashboard SaaS.

Layout responsive :

- Mobile (< 768px) : barre d'onglets fixe en bas (AI, Frontend, Backend, Tech, Réglages), liste plein écran, Sheet pour les filtres.
- Desktop : sidebar gauche (catégories + sources), liste au centre, largeur max 720px pour la colonne de lecture.

Motion : uniquement l'easing de la skill (B7), transitions courtes (200 à 400ms) sur les interactions. Pas de reveal au scroll sur la liste, ça gêne la lecture.

# Fonctionnel

## Sources

Un fichier `src/lib/feeds.ts` typé :

```ts
export type Category = "ai" | "frontend" | "backend" | "tech";
export type Feed = {
  id: string;
  name: string;
  url: string;
  category: Category;
};
```

Flux de départ (vérifie que chaque URL répo]4;97;rgb:8787/5f5f/afaf\]4;98;rgb:8787/5f5f/d7d7\nd bien, remplace si mort) :

- **ai** : Anthropic news, OpenAI blog, Hugging Face blog, Google DeepMind blog, Simon Willison's weblog, Hacker News via hnrss.org filtré sur "LLM"
- **frontend** : React blog, Vercel blog, Next.js blog, TypeScript blog, web.dev, CSS-Tricks, Josh Comeau
- **backend** : Node.js blog, Python Insider, Bun blog, Deno blog, Real Python
- **tech** : Hacker News front page (hnrss.org, points > 150), The Verge tech, Ars Technica, GitHub blog changelog

## API

`src/app/api/feed/route.ts` : `GET /api/feed?cat=ai` (ou sans `cat` pour tout).

- Fetch tous les flux de la catégorie en parallèle (`Promise.allSettled`), un flux en erreur ne casse pas les autres.
- `fetch(url, { next: { revalidate: 1800 } })` pour laisser Vercel mettre en cache]4;99;rgb:8787/5f5f/ffff\]4;100;rgb:8787/8787/0000\ 30 min.
- Normalise en `Article = { id, title, url, source, sourceId, category, publishedAt: string (ISO), excerpt?: string }`. `id` = hash stable de l'URL.
- Trie par date décroissante, limite à 100 items, déduplique par URL.
- Réponse JSON avec `Cache-Control: s-maxage=1800, stale-while-revalidate=3600`.

## UI

- Liste d'articles : source (badge), titre (lien externe, `target=_blank`), date relative en Geist Mono ("il y a 3 h", "hier"), excerpt sur une ligne tronquée.
- État lu : un article cliqué passe en lu (opacité réduite). Bouton "Tout marquer comme lu" par catégorie.
- Filtre par source : activer/désactiver chaque source dans les réglages.
- Réglages persistés dans `localStorage` via un hook `useLocalStorage` typé : `{ readIds: string[], disabledSo]4;101;rgb:8787/8787/5f5f\urces: string[], theme: "dark" | "light" | "system" }`. Limite `readIds` aux 1000 derniers.
- Pull-to-refresh sur mobile n'est pas nécessaire : un bouton refresh avec état loading suffit.
- États obligatoires (B9) : skeleton de la forme de la liste pendant le chargement, empty state composé quand tout est lu ou quand une catégorie n'a aucune source active, erreur inline si l'API échoue.

## PWA

- `manifest` via `src/app/manifest.ts` : nom "Veille", `display: standalone`, `theme_color: #181818`, icônes 192 et 512 (génère des PNG simples, un carré arrondi avec la lettre V en Geist).
- Service worker avec `@serwist/next` : precache de l'app shell, stratégie `NetworkFirst` sur `/api/feed`.
- Meta `apple-mobile-web-app-capable` et `apple-mobile-web-app-status-ba]4;102;rgb:8787/8787/8787\]4;103;rgb:8787/8787/afaf\]4;104;rgb:8787/8787/d7d7\r-style: black-translucent`.
- Vérifie que l'install fonctionne sur iOS Safari (pas de dépendance à des APIs non supportées).

# Contraintes de code

- TypeScript strict, aucun `any`.
- Composants serveur par défaut, `"use client"` seulement là où il y a de l'état ou du localStorage.
- Pas de `useEffect` pour du fetching côté client : la page appelle l'API côté serveur ou via un simple `fetch` dans un Server Component ; le refresh manuel passe par `router.refresh()`.
- Un composant par fichier, nommage explicite, pas de dossier `components/ui` modifié à la main (shadcn gère).
- `pnpm lint` et `pnpm build` doivent passer avant chaque commit.

# Ordre de travail

Procède étape par étape, commit après chaque étape, et arrête-toi pour me montrer le résultat à la]4;105;rgb:8787/8787/ffff\ fin de l'étape 3 avant de continuer.

1. Init du projet, Tailwind, shadcn, Geist, Phosphor, thème dark/light, layout responsive vide (tabs mobile, sidebar desktop).
2. `feeds.ts` + route `/api/feed` testée avec `curl` sur les 4 catégories.
3. Liste d'articles avec skeleton, empty et error states. → **Pause, montre-moi.**
4. Lu / non lu, tout marquer comme lu, filtre sources, réglages en localStorage.
5. PWA (manifest, service worker, icônes), test Lighthouse PWA.
6. `vercel.json` si nécessaire, README court avec les commandes `pnpm`.
