"use client";

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  BookmarkSimpleIcon,
  CheckIcon,
  EnvelopeSimpleIcon,
  EnvelopeSimpleOpenIcon,
  ExportIcon,
  XIcon,
} from "@phosphor-icons/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArticleThumbnail } from "@/components/article-thumbnail";
import { SummaryBlock } from "@/components/summary-block";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useDesktop } from "@/hooks/use-desktop";
import { useSavedArticles } from "@/hooks/use-saved-articles";
import { useSettings } from "@/hooks/use-settings";
import type { Article } from "@/lib/articles";
import { relativeTime } from "@/lib/format";

/** Drag the sheet down past this many pixels to dismiss it. */
const DISMISS_DISTANCE = 120;

function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  );
}

/**
 * Opens an article in place instead of in a new tab: a third column on
 * desktop, a bottom sheet on smaller screens. The caller owns which article is
 * open and passes the list it came from, which is what "Suivant" walks.
 */
export function ReaderPanel({
  article,
  articles,
  onOpen,
  onClose,
  readState = true,
}: {
  article: Article | null;
  /** The list as currently shown, filters applied. */
  articles: Article[];
  onOpen: (article: Article) => void;
  onClose: () => void;
  /** False in a list with no read notion (À lire), which drops the toggle. */
  readState?: boolean;
}) {
  const desktop = useDesktop();

  // Straight neighbours in the list as shown, read or not, so next and
  // previous walk it the same way in both directions. No wrap at either end.
  const index = article ? articles.findIndex((a) => a.id === article.id) : -1;
  const next = index === -1 ? undefined : articles[index + 1];
  const previous = index > 0 ? articles[index - 1] : undefined;

  // Desktop only. Left and right walk the list; up and down are left to
  // scrolling. Escape closes the column, as it would a dialog; the bottom
  // sheet gets that from Radix.
  useEffect(() => {
    if (!desktop || !article) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey || isTyping(event.target)) {
        return;
      }
      const target =
        event.key === "ArrowRight"
          ? next
          : event.key === "ArrowLeft"
            ? previous
            : undefined;
      if (target === undefined) return;
      event.preventDefault();
      onOpen(target);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [desktop, article, next, previous, onOpen, onClose]);

  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  /**
   * Swipe down to dismiss, only while the content is scrolled to its top, so
   * the same gesture still scrolls the article back up. Native listeners
   * because React registers touchmove as passive, and a passive listener
   * cannot stop the page from rubber banding under the sheet.
   */
  const swipeToDismiss = useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    let startY: number | null = null;
    let delta = 0;
    const scrolled = () =>
      (node.querySelector("[data-reader-scroll]")?.scrollTop ?? 0) > 0;

    const onStart = (event: TouchEvent) => {
      startY = scrolled() ? null : event.touches[0].clientY;
      delta = 0;
    };
    const onMove = (event: TouchEvent) => {
      if (startY === null) return;
      delta = event.touches[0].clientY - startY;
      if (scrolled()) startY = null;
      if (startY === null || delta <= 0) {
        node.style.transform = "";
        return;
      }
      event.preventDefault();
      node.style.transition = "none";
      node.style.transform = `translateY(${delta}px)`;
    };
    const onEnd = () => {
      if (startY === null) return;
      startY = null;
      node.style.transition = "";
      node.style.transform = "";
      if (delta > DISMISS_DISTANCE) onCloseRef.current();
    };

    node.addEventListener("touchstart", onStart, { passive: true });
    node.addEventListener("touchmove", onMove, { passive: false });
    node.addEventListener("touchend", onEnd);
    node.addEventListener("touchcancel", onEnd);
    return () => {
      node.removeEventListener("touchstart", onStart);
      node.removeEventListener("touchmove", onMove);
      node.removeEventListener("touchend", onEnd);
      node.removeEventListener("touchcancel", onEnd);
    };
  }, []);

  if (desktop) {
    if (!article) return null;
    return (
      // data-reader is what the layout's <main> watches to make room.
      <aside
        data-reader
        aria-label="Lecture"
        className="fixed inset-y-0 right-0 z-30 flex w-[40vw] flex-col border-l border-border bg-background"
      >
        <ReaderBody
          article={article}
          next={next}
          previous={previous}
          onOpen={onOpen}
          onClose={onClose}
          readState={readState}
          desktop
        />
      </aside>
    );
  }

  return (
    <Sheet open={article !== null} onOpenChange={(open) => open || onClose()}>
      <SheetContent
        ref={swipeToDismiss}
        side="bottom"
        showCloseButton={false}
        aria-describedby={undefined}
        // Inline height: the sheet's own bottom variant sets h-auto, and a
        // second height class would win or lose on stylesheet order alone.
        style={{ height: "92dvh" }}
        className="gap-0 overflow-hidden rounded-t-2xl"
      >
        {article ? (
          <ReaderBody
            article={article}
            next={next}
          previous={previous}
            onOpen={onOpen}
            onClose={onClose}
            readState={readState}
            desktop={false}
          />
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

function ReaderBody({
  article,
  next,
  previous,
  onOpen,
  onClose,
  readState,
  desktop,
}: {
  article: Article;
  next: Article | undefined;
  previous: Article | undefined;
  onOpen: (article: Article) => void;
  onClose: () => void;
  readState: boolean;
  desktop: boolean;
}) {
  const { readIds, markRead, unmarkRead } = useSettings();
  const { savedIds, save, unsave } = useSavedArticles();
  const read = readIds.has(article.id);
  const saved = savedIds.has(article.id);
  const Title = desktop ? "h2" : SheetTitle;
  const [copied, setCopied] = useState(false);

  /**
   * Built from the article rather than read off the address bar, so a link
   * shared from À lire or a filtered list still lands on the plain category.
   * The system share sheet where there is one (phones), the clipboard otherwise.
   */
  const share = async () => {
    const url = `${window.location.origin}/${article.category}/${article.id}`;
    if (navigator.share) {
      // Rejects when the sheet is dismissed, which is not an error.
      await navigator.share({ title: article.title, url }).catch(() => {});
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <div className="relative flex h-12 shrink-0 items-center gap-3 border-b border-border px-5">
        {desktop ? null : (
          <span
            aria-hidden
            className="absolute top-2 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-input/60"
          />
        )}
        {/* Up here rather than beside the two main actions: in a 40vw
            column at 1024px the footer has no room left for it. */}
        <div className="ml-auto flex items-center gap-1">
          {/* Labelled: an icon alone read as nothing. Opening marks the
              article read, so this is mostly the way back to unread. */}
          {readState ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                read ? unmarkRead(article.id) : markRead(article.id)
              }
              className="text-muted-foreground"
            >
              {read ? (
                <EnvelopeSimpleIcon aria-hidden />
              ) : (
                <EnvelopeSimpleOpenIcon aria-hidden />
              )}
              {read ? "Marquer non lu" : "Marquer lu"}
            </Button>
          ) : null}
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onClose}
            aria-label="Fermer"
          >
            <XIcon aria-hidden />
          </Button>
        </div>
      </div>

      {/* Keyed so moving to the next article starts it from the top. */}
      <div
        key={article.id}
        data-reader-scroll
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6"
      >
        {/* Share and bookmark at the end of the meta line, where the list row
            keeps its bookmark: the actions on the article itself, apart from
            the reader's own controls up top. */}
        <div className="flex items-center gap-2">
          <p className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-muted-foreground">
            <span className="text-foreground">{article.source}</span>
            <span aria-hidden>·</span>
            <time dateTime={article.publishedAt}>
              {relativeTime(article.publishedAt)}
            </time>
            {article.points !== undefined ? (
              <>
                <span aria-hidden>·</span>
                <span>
                  {article.points} points · {article.comments ?? 0} commentaires
                </span>
              </>
            ) : null}
          </p>
          <div className="-my-1 ml-auto flex shrink-0 items-center">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={share}
              aria-label={copied ? "Lien copié" : "Partager"}
              title={copied ? "Lien copié" : "Partager"}
              className="text-muted-foreground"
            >
              {copied ? <CheckIcon aria-hidden /> : <ExportIcon aria-hidden />}
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-pressed={saved}
              onClick={() => (saved ? unsave(article.id) : save(article))}
              className={saved ? "text-primary" : "text-muted-foreground"}
            >
              <BookmarkSimpleIcon weight={saved ? "fill" : "regular"} aria-hidden />
              <span className="sr-only">
                {saved ? "Retirer de À lire" : "Garder pour plus tard"}
              </span>
            </Button>
          </div>
        </div>

        <Title className="mt-3 text-2xl leading-tight font-semibold tracking-[-0.02em] text-foreground">
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="decoration-input decoration-1 underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
          >
            {article.title}
            <span className="sr-only"> (nouvel onglet)</span>
          </a>
        </Title>

        {/* Same target as the title link, so it stays out of the tab order
            and the accessibility tree rather than announcing a duplicate. */}
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={-1}
          aria-hidden
          // Capped and centred: at full width it took more height than the
          // screen can spare above the actions, on a phone as on desktop.
          className="mx-auto mt-5 block w-full max-w-72 lg:max-w-[26rem]"
        >
          <ArticleThumbnail
            article={article}
            // Same 4:3 crop as the list row, so the panel shows the picture the
            // reader just clicked rather than a different slice of it.
            className="aspect-[4/3] w-full rounded-xl text-5xl"
          />
        </a>

        {/* A weekly digest is a list of links: three bullets over it would
            summarise nothing. */}
        {article.cadence === "weekly" ? null : (
          <div>
            <SummaryBlock article={article} />
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2 border-t border-border bg-background px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <Button asChild size="lg">
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="sm:hidden">Lire l&apos;original</span>
            <span className="hidden sm:inline">Lire l&apos;article original</span>
            <ArrowUpRightIcon data-icon="inline-end" aria-hidden />
          </a>
        </Button>
        {/* Previous is an icon: a second label does not fit beside the
            other two on a phone, and the arrow reads against "Suivant". */}
        <div className="ml-auto flex items-center gap-2">
          <Button
            variant="outline"
            size="icon-lg"
            disabled={previous === undefined}
            onClick={() => previous && onOpen(previous)}
            aria-label="Précédent"
            title="Précédent"
          >
            <ArrowLeftIcon aria-hidden />
          </Button>
          <Button
            variant="outline"
            size="lg"
            disabled={next === undefined}
            onClick={() => next && onOpen(next)}
          >
            Suivant
            <ArrowRightIcon data-icon="inline-end" aria-hidden />
          </Button>
        </div>
      </div>
    </>
  );
}
