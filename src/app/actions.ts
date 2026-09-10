"use server";

import { updateTag } from "next/cache";
import { FEEDS_TAG } from "@/lib/articles";

/** Drops the feed cache so router.refresh() goes back to the network. */
export async function refreshFeeds() {
  updateTag(FEEDS_TAG);
}
