import assert from "node:assert/strict";
import { test } from "node:test";
import { relativeTime } from "./format.ts";

const NOW = Date.parse("2026-09-10T12:00:00Z");
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Intl insère des espaces insécables : on normalise avant de comparer. */
const since = (ms: number) =>
  relativeTime(new Date(NOW - ms).toISOString(), NOW).replace(/\s/g, " ");

test("relativeTime rend des libellés français courts", () => {
  assert.equal(since(30 * MINUTE), "il y a 30 min");
  assert.equal(since(3 * HOUR), "il y a 3 h");
  assert.equal(since(DAY), "hier");
  assert.equal(since(14 * DAY), "il y a 2 sem.");
  assert.equal(since(400 * DAY), "l’an dernier");
});
