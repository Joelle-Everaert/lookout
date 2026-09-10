import assert from "node:assert/strict";
import { test } from "node:test";
import { type Article, selectArticles } from "./articles.ts";

function article(sourceId: string, index: number): Article {
  const day = String(index).padStart(2, "0");
  return {
    id: `${sourceId}-${index}`,
    title: `${sourceId} ${index}`,
    url: `https://example.test/${sourceId}/${index}`,
    source: sourceId,
    sourceId,
    category: "frontend",
    publishedAt: `2026-09-${day}T12:00:00.000Z`,
  };
}

const many = (sourceId: string, count: number) =>
  Array.from({ length: count }, (_, i) => article(sourceId, i + 1));

test("selectArticles sorts newest first", () => {
  const picked = selectArticles([article("a", 1), article("b", 3), article("c", 2)]);
  assert.deepEqual(
    picked.map((a) => a.id),
    ["b-3", "c-2", "a-1"],
  );
});

test("selectArticles drops duplicate URLs", () => {
  const picked = selectArticles([article("a", 1), article("a", 1)]);
  assert.equal(picked.length, 1);
});

test("selectArticles caps a chatty feed so quiet ones survive", () => {
  const picked = selectArticles([...many("chatty", 40), article("quiet", 1)]);
  assert.equal(picked.filter((a) => a.sourceId === "chatty").length, 15);
  assert.equal(picked.filter((a) => a.sourceId === "quiet").length, 1);
});

test("selectArticles never returns more than 100 articles", () => {
  const picked = selectArticles(
    Array.from({ length: 10 }, (_, i) => many(`s${i}`, 20)).flat(),
  );
  assert.equal(picked.length, 100);
});
