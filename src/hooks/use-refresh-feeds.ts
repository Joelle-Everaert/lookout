"use client";

import { useRouter } from "next/navigation";
import { useCallback, useTransition } from "react";
import { refreshFeeds } from "@/app/actions";

/**
 * Drops the feed cache, then re-renders the current route in place.
 *
 * `router.refresh()` rather than a reload on purpose: the source filter lives
 * in the URL (/[category]/[source]), so refreshing this way keeps whatever
 * source the list is filtered on instead of dropping back to the whole
 * category. Read state, which lives in localStorage, survives either way.
 */
export function useRefreshFeeds() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const refresh = useCallback(() => {
    startTransition(async () => {
      await refreshFeeds();
      router.refresh();
    });
  }, [router]);

  return { refresh, pending };
}
