"use client";

import { FunnelIcon } from "@phosphor-icons/react";
import { SourceToggleList } from "@/components/source-toggle-list";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useSettings } from "@/hooks/use-settings";
import { type Category, feedsFor } from "@/lib/feeds";

export function SourceFilterSheet({ category }: { category: Category }) {
  const { disabledSources } = useSettings();
  const feeds = feedsFor(category);
  const off = feeds.filter((feed) => disabledSources.has(feed.id)).length;

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="icon-sm"
          className="relative md:hidden"
          aria-label={
            off > 0 ? `Sources, ${off} désactivées` : "Filtrer les sources"
          }
        >
          <FunnelIcon aria-hidden />
          {off > 0 ? (
            <span
              className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-foreground"
              aria-hidden
            />
          ) : null}
        </Button>
      </SheetTrigger>

      <SheetContent side="bottom" className="max-h-[85dvh]">
        <SheetHeader>
          <SheetTitle>Sources</SheetTitle>
          <SheetDescription>
            Désactiver une source la retire de la liste et de la prochaine
            récupération.
          </SheetDescription>
        </SheetHeader>
        <div className="min-h-0 overflow-y-auto px-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          <SourceToggleList category={category} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
