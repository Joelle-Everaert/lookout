import assert from "node:assert/strict";
import { test } from "node:test";
import { FEEDS } from "./feeds.ts";

test("every feed id is unique", () => {
  const ids = FEEDS.map((feed) => feed.id);
  assert.equal(new Set(ids).size, ids.length);
});
