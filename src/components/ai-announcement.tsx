"use client";

import { SparkleIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { Dialog } from "radix-ui";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useDesktop } from "@/hooks/use-desktop";
import { useSettings } from "@/hooks/use-settings";

const LABEL =
  "flex items-center gap-1.5 font-mono text-[0.6875rem] tracking-[0.1em] uppercase";

const noSubscription = () => () => {};

/** Radix closes a dialog on an outside click unless the event is cancelled. */
const keepOpen = (event: Event) => event.preventDefault();

/**
 * False until hydration is over. The "seen" flag lives in localStorage, which
 * the server render cannot read: opening on its default would flash the
 * announcement for everyone who already dismissed it.
 */
const useHydrated = () =>
  useSyncExternalStore(noSubscription, () => true, () => false);

/**
 * One-time announcement of the AI summary: a centred dialog on desktop, a
 * bottom sheet below lg, the same split as the reading panel.
 */
export function AiAnnouncement() {
  const hydrated = useHydrated();
  const desktop = useDesktop();
  const { settings, markAiAnnouncementSeen } = useSettings();
  const open = hydrated && !settings.aiAnnouncementSeen;

  // A click or tap outside does nothing (keepOpen): the announcement is closed
  // on purpose, with one of its buttons. Escape still closes it for keyboard
  // users, and counts as seen like the buttons do, so it never comes back.
  const onOpenChange = (next: boolean) => {
    if (!next) markAiAnnouncementSeen();
  };

  if (desktop) {
    return (
      <Dialog.Root open={open} onOpenChange={onOpenChange}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
          <Dialog.Content
            onInteractOutside={keepOpen}
            className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-popover p-6 text-popover-foreground shadow-lg outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95">
            <AnnouncementBody onDone={markAiAnnouncementSeen} />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    );
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        onInteractOutside={keepOpen}
        className="gap-0 rounded-t-2xl px-5 pt-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))]"
      >
        <AnnouncementBody onDone={markAiAnnouncementSeen} />
      </SheetContent>
    </Sheet>
  );
}

function AnnouncementBody({ onDone }: { onDone: () => void }) {
  return (
    <>
      <p className={`${LABEL} text-primary`}>
        <SparkleIcon className="size-3" weight="fill" aria-hidden />
        Nouveau
      </p>
      {/* The Sheet is a Radix Dialog too, so these give both forms their
          accessible name and description. */}
      <Dialog.Title className="mt-2 text-xl leading-tight font-semibold tracking-[-0.02em] text-foreground">
        Le résumé IA est enfin arrivé dans Lookout
      </Dialog.Title>
      <Dialog.Description className="mt-2 text-sm leading-relaxed text-muted-foreground">
        L&apos;essentiel de chaque article en trois points, pour décider en
        un coup d&apos;œil s&apos;il mérite ton temps.
      </Dialog.Description>

      {/* A miniature of the real block, drawn with its own parts (the accent
          rule, the mono label), so the reader recognises it in the panel. */}
      <div aria-hidden className="mt-5 border-l-2 border-primary pl-4">
        <p className={`${LABEL} text-muted-foreground`}>
          <SparkleIcon className="size-3 text-primary" weight="fill" />
          Résumé IA
        </p>
        <div className="mt-3 flex flex-col gap-2.5">
          {["w-full", "w-11/12", "w-3/4"].map((width) => (
            <span key={width} className={`block h-2 rounded-full bg-accent ${width}`} />
          ))}
        </div>
      </div>

      <p className="mt-5 text-sm leading-relaxed text-foreground">
        Il se lance tout seul à l&apos;ouverture d&apos;un article. Tu peux
        désactiver le résumé automatique et choisir sa langue dans Réglages.
      </p>

      {/* "Compris" first in the DOM so it takes the initial focus; row-reverse
          puts it on the right on wider screens. */}
      <div className="mt-6 flex flex-col gap-2 sm:flex-row-reverse sm:justify-start">
        <Button size="lg" onClick={onDone}>
          Compris
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/reglages" onClick={onDone}>
            Voir les réglages
          </Link>
        </Button>
      </div>
    </>
  );
}
