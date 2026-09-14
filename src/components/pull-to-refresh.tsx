"use client";

import { ArrowClockwiseIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { useRefreshFeeds } from "@/hooks/use-refresh-feeds";

/** Pull past this many pixels to arm the refresh. Also where the spinner waits. */
const THRESHOLD = 72;
const MAX_PULL = 112;
/** The indicator travels half the thumb's distance, like the native gesture. */
const RESISTANCE = 0.5;

/**
 * Pull down from the top of the list to reload the sources.
 *
 * Installed to the home screen there is no browser chrome left to reach for,
 * and neither iOS standalone nor an Android PWA offers its own pull to
 * refresh, so the gesture has to be built here. Nothing is rendered until a
 * finger actually pulls, which is also why it costs a desktop reader nothing.
 */
export function PullToRefresh() {
  const { refresh, pending } = useRefreshFeeds();
  const [pull, setPull] = useState(0);
  /** Read by touchend, which the listener's own closure cannot see. */
  const pulled = useRef(0);

  useEffect(() => {
    /** Null unless a pull is under way: the gesture started at the top. */
    let startY: number | null = null;

    const move = (distance: number) => {
      pulled.current = distance;
      setPull(distance);
    };

    const onStart = (event: TouchEvent) => {
      // A sheet sits over the page but its touches still bubble up here; a
      // drag inside one belongs to the sheet, not to the list behind it.
      const inDialog =
        event.target instanceof Element &&
        event.target.closest('[role="dialog"]') !== null;
      startY =
        window.scrollY <= 0 && !inDialog ? event.touches[0].clientY : null;
    };

    const onMove = (event: TouchEvent) => {
      if (startY === null) return;
      const delta = event.touches[0].clientY - startY;
      // Pulling back up, or the list scrolled under the finger: hand the
      // gesture back to the page rather than fighting it.
      if (delta <= 0 || window.scrollY > 0) {
        startY = null;
        move(0);
        return;
      }
      // The listener below is registered non passive, so this really does
      // stop the rubber band and Chrome's own pull to refresh.
      event.preventDefault();
      move(Math.min(delta * RESISTANCE, MAX_PULL));
    };

    const onEnd = () => {
      if (pulled.current >= THRESHOLD) refresh();
      startY = null;
      move(0);
    };

    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onEnd);
    window.addEventListener("touchcancel", onEnd);
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
      window.removeEventListener("touchcancel", onEnd);
    };
  }, [refresh]);

  const offset = pending ? THRESHOLD : pull;

  return (
    <div
      // The button in the header is the labelled way to do this; a gesture has
      // nothing to announce and no way to be operated by a screen reader.
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center"
      style={{
        transform: `translateY(${offset - 44}px)`,
        opacity: offset > 0 ? 1 : 0,
        // No easing while the finger is down: the indicator has to track it.
        transition: pull > 0 ? "none" : "transform 200ms, opacity 200ms",
      }}
    >
      <span className="rounded-full border border-border bg-card p-2 text-primary shadow-lg">
        <ArrowClockwiseIcon
          className={pending ? "animate-spin" : undefined}
          // Winds up as it comes down, so the armed point is visible without
          // a second colour or a label.
          style={pending ? undefined : { rotate: `${(pull / THRESHOLD) * 270}deg` }}
          aria-hidden
        />
      </span>
    </div>
  );
}
