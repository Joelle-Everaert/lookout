import assert from "node:assert/strict";
import { test } from "node:test";
import { type Article, selectArticles } from "./articles.ts";

/** Real feed ids, so the priority ceilings under test are the real ones. */
const HIGH = "nextjs"; // priority high, 15 slots
const NORMAL = "this-week-in-react"; // default priority, 10 slots
const LOW = "theo"; // priority low, 5 slots

function article(sourceId: string, index: number): Article {
  const day = String(index).padStart(2, "0");
  return {
    id: `${sourceId}-${index}`,
    title: `${sourceId} ${index}`,
    url: `https://example.test/${sourceId}/${index}`,
    source: sourceId,
    sourceId,
    category: "frontend",
    cadence: "blog",
    publishedAt: `2026-09-${day}T12:00:00.000Z`,
  };
}

const many = (sourceId: string, count: number) =>
  Array.from({ length: count }, (_, i) => article(sourceId, i + 1));

const countFrom = (articles: Article[], sourceId: string) =>
  articles.filter((a) => a.sourceId === sourceId).length;

test("selectArticles sorts newest first", () => {
  const picked = selectArticles([
    article(HIGH, 1),
    article(NORMAL, 3),
    article(LOW, 2),
  ]);
  assert.deepEqual(
    picked.map((a) => a.id),
    [`${NORMAL}-3`, `${LOW}-2`, `${HIGH}-1`],
  );
});

test("selectArticles drops duplicate URLs", () => {
  const picked = selectArticles([article(HIGH, 1), article(HIGH, 1)]);
  assert.equal(picked.length, 1);
});

test("selectArticles caps each feed on its priority", () => {
  const picked = selectArticles([
    ...many(HIGH, 40),
    ...many(NORMAL, 40),
    ...many(LOW, 40),
  ]);
  assert.equal(countFrom(picked, HIGH), 15);
  assert.equal(countFrom(picked, NORMAL), 10);
  assert.equal(countFrom(picked, LOW), 5);
});

test("selectArticles leaves room for a quiet feed next to a chatty one", () => {
  const picked = selectArticles([...many(LOW, 40), article(NORMAL, 1)]);
  assert.equal(countFrom(picked, NORMAL), 1);
});

test("selectArticles falls back to the normal cap for an unknown source", () => {
  const picked = selectArticles(many("not-a-feed", 40));
  assert.equal(picked.length, 10);
});

test("selectArticles never returns more than 100 articles", () => {
  const picked = selectArticles(
    Array.from({ length: 20 }, (_, i) => many(`s${i}`, 20)).flat(),
  );
  assert.equal(picked.length, 100);
});
