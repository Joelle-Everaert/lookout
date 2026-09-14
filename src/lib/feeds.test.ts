import assert from "node:assert/strict";
import { test } from "node:test";
import { archi } from "../workspaces/archi.ts";
import { dev } from "../workspaces/dev.ts";

/** The regex a feed filters its titles with, which has to be there at all. */
function titleMatchOf(id: string): RegExp {
  const found = dev.feeds.find((feed) => feed.id === id)?.titleMatch;
  assert.ok(found, `${id} has no titleMatch`);
  return found;
}

const AI_TITLES = [
  "Houthis used Claude Code to develop weapons",
  "Why are AI agents lying, cheating and scheming?",
  "Real-SWE: Benchmarking LLMs on real pull requests",
  "GitHub Copilot now writes your tests",
  "Nvidia and the machine learning gold rush",
];

const PLAIN_TITLES = [
  "Firefox is now the last major browser without it",
  "The lifecycle of a sharded Postgres query",
  "CSS Curiosities of the Past",
  "Inside a phishing kit that bypasses 2FA",
];

test("dev: the AI sources keep AI stories, the Tech sources drop them", () => {
  const isAi = titleMatchOf("hn-ai");
  const notAi = titleMatchOf("hn-frontpage");
  for (const title of AI_TITLES) {
    assert.ok(isAi.test(title), `AI tab should keep "${title}"`);
    assert.ok(!notAi.test(title), `Tech tab should drop "${title}"`);
  }
  for (const title of PLAIN_TITLES) {
    assert.ok(!isAi.test(title), `AI tab should drop "${title}"`);
    assert.ok(notAi.test(title), `Tech tab should keep "${title}"`);
  }
});

test("dev: the HN topic sources keep to their own topic", () => {
  const isFrontend = titleMatchOf("hn-frontend");
  const isBackend = titleMatchOf("hn-backend");

  assert.ok(isFrontend.test("CSS Curiosities of the Past"));
  assert.ok(isFrontend.test("The browser's main thread is expensive"));
  assert.ok(!isFrontend.test("Goroutine leak profiles"));

  assert.ok(isBackend.test("The lifecycle of a sharded Postgres query"));
  assert.ok(isBackend.test("Implementing durable workflows on Kubernetes"));
  assert.ok(!isBackend.test("Play GTA Vice City in the browser"));
});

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
