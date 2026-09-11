import assert from "node:assert/strict";
import { test } from "node:test";
import { archi } from "../workspaces/archi.ts";
import { dev } from "../workspaces/dev.ts";

for (const workspace of [dev, archi]) {
  test(`${workspace.id}: every feed id is unique`, () => {
    const ids = workspace.feeds.map((feed) => feed.id);
    assert.equal(new Set(ids).size, ids.length);
  });

  test(`${workspace.id}: every feed belongs to a declared category`, () => {
    const categoryIds = new Set(workspace.categories.map((c) => c.id));
    for (const feed of workspace.feeds) {
      assert.ok(
        categoryIds.has(feed.category),
        `${feed.id} references unknown category "${feed.category}"`,
      );
    }
  });
}
