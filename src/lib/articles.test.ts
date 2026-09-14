import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type Article,
  fromHackerNews,
  fromWordPress,
  selectArticles,
  toExcerpt,
} from "./articles.ts";

/** Real feed ids, so the priority ceilings under test are the real ones. */
const HIGH = "nodejs"; // priority high, 15/day
const NORMAL = "this-week-in-react"; // default priority, 10/day
const LOW = "eurogamer"; // priority low, 5/day
const DAILY = "ars-technica"; // dailyCap 3, overriding its normal 10/day

/** now() for a test whose fixture dates all fall on or before this day. */
const dayEnd = (day: number) =>
  Date.parse(`2026-09-${String(day).padStart(2, "0")}T18:00:00.000Z`);

function article(sourceId: string, day: number): Article {
  return {
    id: `${sourceId}-${day}`,
    title: `${sourceId} ${day}`,
    url: `https://example.test/${sourceId}/${day}`,
    source: sourceId,
    sourceId,
    category: "frontend",
    cadence: "blog",
    publishedAt: `2026-09-${String(day).padStart(2, "0")}T12:00:00.000Z`,
  };
}

/** One article a day from `sourceId`, for days 1..count. */
const oneADay = (sourceId: string, count: number) =>
  Array.from({ length: count }, (_, i) => article(sourceId, i + 1));

/**
 * N articles from the same source on the same calendar day, minutes apart
 * (up to 60 of them, which is well past every cap this file tests against).
 */
const sameDay = (sourceId: string, day: number, count: number) =>
  Array.from({ length: count }, (_, minute) => ({
    ...article(sourceId, day),
    id: `${sourceId}-${day}-${minute}`,
    url: `https://example.test/${sourceId}/${day}/${minute}`,
    publishedAt: `2026-09-${String(day).padStart(2, "0")}T12:${String(minute).padStart(2, "0")}:00.000Z`,
  }));

const countFrom = (articles: Article[], sourceId: string) =>
  articles.filter((a) => a.sourceId === sourceId).length;

test("fromHackerNews keeps the signal and links a story without a URL to its thread", () => {
  const body = JSON.stringify({
    hits: [
      {
        objectID: "1",
        title: "A link",
        url: "https://x.test/a",
        created_at: "2026-09-14T08:00:00Z",
        points: 112,
        num_comments: 20,
      },
      {
        objectID: "2",
        title: "Ask HN: A question",
        url: null,
        created_at: "2026-09-14T09:00:00Z",
        points: 64,
        num_comments: null,
      },
    ],
  });
  assert.deepEqual(fromHackerNews(body), [
    {
      url: "https://x.test/a",
      title: "A link",
      date: "2026-09-14T08:00:00Z",
      excerpt: "112 points · 20 commentaires",
      points: 112,
      comments: 20,
    },
    {
      url: "https://news.ycombinator.com/item?id=2",
      title: "Ask HN: A question",
      date: "2026-09-14T09:00:00Z",
      excerpt: "64 points · 0 commentaires",
      points: 64,
      comments: 0,
    },
  ]);
});

test("fromWordPress decodes rendered titles and reads date_gmt as UTC", () => {
  const body = JSON.stringify([
    {
      link: "https://a-plus.test/fr/lampe/",
      date_gmt: "2026-09-09T15:49:55",
      title: { rendered: "Luce Sferica &#038; Luce Cilindrica" },
      excerpt: { rendered: "<p>L&#8217;atelier &amp; la lumière</p>" },
    },
  ]);
  assert.deepEqual(fromWordPress(body), [
    {
      url: "https://a-plus.test/fr/lampe/",
      title: "Luce Sferica & Luce Cilindrica",
      date: "2026-09-09T15:49:55Z",
      excerpt: "L’atelier & la lumière",
    },
  ]);
});

test("toExcerpt leaves an ordinary description alone", () => {
  assert.equal(
    toExcerpt("<p>Un &amp; deux   trois</p>"),
    "Un & deux trois",
  );
});

test("selectArticles sorts newest first", () => {
  const picked = selectArticles(
    [article(HIGH, 1), article(NORMAL, 3), article(LOW, 2)],
    dayEnd(3),
  );
  assert.deepEqual(
    picked.map((a) => a.id),
    [`${NORMAL}-3`, `${LOW}-2`, `${HIGH}-1`],
  );
});

test("selectArticles drops duplicate URLs", () => {
  const picked = selectArticles(
    [article(HIGH, 1), article(HIGH, 1)],
    dayEnd(1),
  );
  assert.equal(picked.length, 1);
});

test("selectArticles caps each feed per calendar day, by priority", () => {
  const picked = selectArticles(
    [...sameDay(HIGH, 5, 40), ...sameDay(NORMAL, 5, 40), ...sameDay(LOW, 5, 40)],
    dayEnd(5),
  );
  assert.equal(countFrom(picked, HIGH), 15);
  assert.equal(countFrom(picked, NORMAL), 10);
  assert.equal(countFrom(picked, LOW), 5);
});

test("selectArticles resets a feed's cap on the next calendar day", () => {
  const picked = selectArticles(
    [...sameDay(DAILY, 10, 5), ...sameDay(DAILY, 9, 5)],
    dayEnd(10),
  );
  // 3 from each day (the override), not 3 for the whole window.
  assert.equal(countFrom(picked, DAILY), 6);
});

test("selectArticles leaves room for a quiet feed on a busy day", () => {
  const picked = selectArticles(
    [...sameDay(LOW, 5, 40), article(NORMAL, 5)],
    dayEnd(5),
  );
  assert.equal(countFrom(picked, NORMAL), 1);
});

test("selectArticles falls back to the normal cap for an unknown source", () => {
  const picked = selectArticles(sameDay("not-a-feed", 5, 40), dayEnd(5));
  assert.equal(picked.length, 10);
});

test("selectArticles only looks a week into the past", () => {
  // One a day, well under any cap, so only the window decides what survives.
  const picked = selectArticles(oneADay(HIGH, 10), dayEnd(10));
  assert.deepEqual(
    picked.map((a) => a.id),
    [10, 9, 8, 7, 6, 5, 4].map((day) => `${HIGH}-${day}`),
  );
});

test("selectArticles never returns more than 200 articles", () => {
  const picked = selectArticles(
    Array.from({ length: 250 }, (_, i) => article(`s${i}`, 5)),
    dayEnd(5),
  );
  assert.equal(picked.length, 200);
});
