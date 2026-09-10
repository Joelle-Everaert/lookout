import assert from "node:assert/strict";
import { test } from "node:test";
import { FEEDS } from "./feeds.ts";

const theo = FEEDS.find((feed) => feed.id === "theo");

test("every feed id is unique", () => {
  const ids = FEEDS.map((feed) => feed.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("the Theo filter keeps AI and tooling videos", () => {
  assert.ok(theo?.titleMatch);
  for (const title of [
    "You're using AI agents wrong",
    "Turn off Claude Code's Memory",
    "Stop Pretending You Understand Your Codebase",
    "Terminals Might Slow You Down Now",
    "$0.12 For Hundreds of PRs",
  ]) {
    assert.ok(theo.titleMatch.test(title), title);
  }
});

test("the Theo filter drops titles that say nothing", () => {
  assert.ok(theo?.titleMatch);
  for (const title of ["This is really bad…", "It's Here.", "Ox Alpha Is INSANE"]) {
    assert.equal(theo.titleMatch.test(title), false, title);
  }
});
