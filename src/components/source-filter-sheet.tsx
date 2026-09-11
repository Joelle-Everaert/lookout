"use client";

import { CheckIcon, FunnelIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useSettings } from "@/hooks/use-settings";
import { type Category, feedsFor } from "@/lib/feeds";

const ROW =
  "-mx-2 flex items-center gap-2.5 rounded-lg px-2 py-2.5 text-sm text-muted-foreground transition-colors duration-200 ease-fluid hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none aria-[current=true]:bg-accent aria-[current=true]:text-foreground";

/** Mobile counterpart of the sidebar source list: taps filter, they never mute. */
export function SourceFilterSheet({ category }: { category: Category }) {
  const pathname = usePathname();
  const { disabledSources } = useSettings();
  const [, , activeSource = ""] = pathname.split("/");
  const feeds = feedsFor(category);
  const filtered = feeds.some((feed) => feed.id === activeSource);

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="icon-sm"
          className="relative md:hidden"
          aria-label={filtered ? "Filtre de source actif" : "Filtrer par source"}
        >
          <FunnelIcon weight={filtered ? "fill" : "regular"} aria-hidden />
          {filtered ? (
            <span
              className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-foreground"
              aria-hidden
            />
          ) : null}
        </Button>
      </SheetTrigger>

      <SheetContent side="bottom" className="max-h-[85dvh]">
        <SheetHeader>
          <SheetTitle>Filtrer par source</SheetTitle>
          <SheetDescription>
            Pour activer ou couper une source durablement, passe par les
            réglages.
          </SheetDescription>
        </SheetHeader>

        <ul className="min-h-0 overflow-y-auto px-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          <li>
            <SheetClose asChild>
              <Link
                href={`/${category}`}
                aria-current={filtered ? undefined : "true"}
                className={ROW}
              >
                <span className="flex size-4 items-center justify-center">
                  {filtered ? null : <CheckIcon className="size-3.5" aria-hidden />}
                </span>
                Toutes les sources
                {/* Count this category's live feeds: disabledSources spans
                    every category, so subtracting its size overcounts. */}
                <span className="ml-auto font-mono text-xs text-muted-foreground">
                  {feeds.filter((feed) => !disabledSources.has(feed.id)).length}
                </span>
              </Link>
            </SheetClose>
          </li>

          {feeds.map((feed) => {
            const off = disabledSources.has(feed.id);
            const active = feed.id === activeSource;

            if (off) {
              return (
                <li
                  key={feed.id}
                  className="flex items-center gap-2.5 px-0 py-2.5 text-sm text-muted-foreground"
                >
                  <span className="size-4" aria-hidden />
                  <span className="truncate line-through">{feed.name}</span>
                  <span className="ml-auto font-mono text-xs">coupée</span>
                </li>
              );
            }

            return (
              <li key={feed.id}>
                <SheetClose asChild>
                  <Link
                    href={active ? `/${category}` : `/${category}/${feed.id}`}
                    aria-current={active ? "true" : undefined}
                    className={ROW}
                  >
                    <span className="flex size-4 items-center justify-center">
                      {active ? (
                        <CheckIcon className="size-3.5" aria-hidden />
                      ) : null}
                    </span>
                    <span className="truncate">{feed.name}</span>
                  </Link>
                </SheetClose>
              </li>
            );
          })}
        </ul>
      </SheetContent>
    </Sheet>
  );
}
