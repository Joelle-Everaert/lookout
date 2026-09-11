import assert from "node:assert/strict";
import { test } from "node:test";
import {
  clockTime,
  dayKey,
  dayLabel,
  isToday,
  monogram,
  relativeTime,
} from "./format.ts";

const NOW = Date.parse("2026-09-10T12:00:00Z");
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Intl inserts non-breaking spaces, so normalise before comparing. */
const since = (ms: number) =>
  relativeTime(new Date(NOW - ms).toISOString(), NOW).replace(/\s/g, " ");

test("relativeTime renders short French labels", () => {
  assert.equal(since(30 * MINUTE), "il y a 30 min");
  assert.equal(since(3 * HOUR), "il y a 3 h");
  assert.equal(since(DAY), "hier");
  assert.equal(since(14 * DAY), "il y a 2 sem.");
  assert.equal(since(400 * DAY), "l’an dernier");
});

test("dayKey buckets on the pinned timezone, not on UTC", () => {
  // 22:30 UTC is already the next day in Brussels.
  assert.equal(dayKey("2026-09-09T22:30:00Z"), "2026-09-10");
  assert.equal(dayKey("2026-09-09T21:00:00Z"), "2026-09-09");
});

test("clockTime reads in the pinned timezone, not in UTC", () => {
  // Brussels runs two hours ahead of UTC in September.
  assert.equal(clockTime("2026-09-10T12:32:00Z").replace(/\s/g, " "), "14:32");
  assert.equal(clockTime("2026-09-09T22:30:00Z").replace(/\s/g, " "), "00:30");
});

test("isToday compares on the day key, so it follows the timezone", () => {
  assert.equal(isToday("2026-09-10", NOW), true);
  assert.equal(isToday("2026-09-09", NOW), false);
  // 22:30 UTC on the 9th is already the 10th in Brussels.
  assert.equal(isToday(dayKey("2026-09-09T22:30:00Z"), NOW), true);
});

test("dayLabel names today, yesterday and older days", () => {
  assert.equal(dayLabel("2026-09-10", NOW), "Aujourd'hui");
  assert.equal(dayLabel("2026-09-09", NOW), "Hier");
  assert.equal(dayLabel("2026-09-08", NOW), "mardi 8 septembre");
  assert.equal(dayLabel("2026-09-01", NOW), "mardi 1er septembre");
});

test("monogram drops the aggregator prefix and takes two initials", () => {
  // The prefix names the aggregator, not the feed: "HN · AI" is the AI one.
  assert.equal(monogram("HN · AI"), "AI");
  assert.equal(monogram("Lobsters · AI"), "AI");
  assert.equal(monogram("HN · 150+"), "15");
  assert.equal(monogram("r/LocalLLaMA"), "LO");
  // Initials of the first two words of three letters or more.
  assert.equal(monogram("The Verge"), "TV");
  assert.equal(monogram("Krebs on Security"), "KS");
  assert.equal(monogram("PyCoder's Weekly"), "PW");
  assert.equal(monogram("This Week in React"), "TW");
  // One usable word falls back to its own first two letters.
  assert.equal(monogram("Node.js"), "NO");
  assert.equal(monogram("Eurogamer"), "EU");
  assert.equal(monogram("VGC"), "VG");
});
