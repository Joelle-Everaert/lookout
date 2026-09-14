"use client";

import { useCallback, useMemo } from "react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import type { Article } from "@/lib/articles";

/**
 * A full copy of the article rather than its id: the feeds only reach back a
 * week, so an id alone would point at nothing once the article leaves them.
 */
export type SavedArticle = Article & { savedAt: string };

const SAVED_KEY = "lookout.saved";
/** Module level: useLocalStorage needs a stable fallback reference. */
const NONE: SavedArticle[] = [];

export function useSavedArticles() {
  const [saved, write] = useLocalStorage(SAVED_KEY, NONE);

  const savedIds = useMemo(
    () => new Set(saved.map((article) => article.id)),
    [saved],
  );

  const save = useCallback(
    (article: Article) =>
      write((previous) =>
        previous.some((a) => a.id === article.id)
          ? previous
          : [{ ...article, savedAt: new Date().toISOString() }, ...previous],
      ),
    [write],
  );

  /** Takes a SavedArticle so an undo can put it back where it was. */
  const restore = useCallback(
    (article: SavedArticle) =>
      write((previous) =>
        previous.some((a) => a.id === article.id)
          ? previous
          : [...previous, article].sort((a, b) =>
              b.savedAt.localeCompare(a.savedAt),
            ),
      ),
    [write],
  );

  const unsave = useCallback(
    (id: string) => write((previous) => previous.filter((a) => a.id !== id)),
    [write],
  );

  return { saved, savedIds, save, restore, unsave };
}
