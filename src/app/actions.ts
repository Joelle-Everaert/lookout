"use server";

import { updateTag } from "next/cache";
import { FEEDS_TAG } from "@/lib/articles";

/** Purge le cache des flux pour que router.refresh() reparte du réseau. */
export async function refreshFeeds() {
  updateTag(FEEDS_TAG);
}
