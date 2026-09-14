"use client";

import { BookmarkSimpleIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useSavedArticles } from "@/hooks/use-saved-articles";

/** Mobile only: the sidebar already lists À lire on desktop. */
export function SavedLink() {
  const { saved } = useSavedArticles();
  const label =
    saved.length === 0 ? "À lire" : `À lire, ${saved.length} articles`;

  return (
    <Button
      asChild
      variant="outline"
      size="icon-sm"
      className="relative md:hidden"
    >
      <Link href="/a-lire" aria-label={label} title={label}>
        <BookmarkSimpleIcon aria-hidden />
        {saved.length > 0 ? (
          <span
            aria-hidden
            className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 font-mono text-[0.625rem] leading-none text-primary-foreground"
          >
            {saved.length > 99 ? "99+" : saved.length}
          </span>
        ) : null}
      </Link>
    </Button>
  );
}
