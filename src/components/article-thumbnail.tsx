"use client";

import { useState } from "react";
import type { Article } from "@/lib/articles";
import { monogram } from "@/lib/format";

/** The article's image, or its source's monogram plate. Shared by the list row and the reading panel. */
export function ArticleThumbnail({
  article,
  className,
}: {
  article: Article;
  /** Shape and type size: the row and the panel frame it differently. */
  className: string;
}) {
  // Feeds ship broken and hotlink-blocked image URLs often enough that a
  // plain <img> isn't safe to trust; fall back to the monogram plate rather
  // than let the browser show its own broken-image glyph.
  const [broken, setBroken] = useState(false);
  const showImage = article.thumbnail !== undefined && !broken;

  return (
    <span
      aria-hidden
      className={`grid place-items-center overflow-hidden bg-[image:var(--thumb)] font-medium tracking-tight text-primary ${className}`}
    >
      {showImage ? (
        // Arbitrary external hosts from ~20 unrelated RSS feeds: not a set
        // next/image's remotePatterns allowlist could ever enumerate.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={article.thumbnail}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setBroken(true)}
          className="size-full object-cover"
        />
      ) : (
        monogram(article.source)
      )}
    </span>
  );
}
