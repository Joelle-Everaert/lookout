import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizeUrl, youTubeVideo } from "./extract.ts";
import { extraBulletAt, parseBullets } from "./format.ts";
import { takeCall } from "./rate-limit.ts";

test("normalizeUrl drops tracking parameters and the fragment, keeps the rest", () => {
  assert.equal(
    normalizeUrl("https://x.test/a?utm_source=rss&id=4&utm_medium=feed&fbclid=z#comments"),
    "https://x.test/a?id=4",
  );
  assert.equal(normalizeUrl("https://x.test/a?utm_campaign=w"), "https://x.test/a");
  assert.equal(
    normalizeUrl("https://news.ycombinator.com/item?id=49685036"),
    "https://news.ycombinator.com/item?id=49685036",
  );
  assert.throws(() => normalizeUrl("pas une url"), { reason: "invalid" });
});

test("youTubeVideo recognises a video link and nothing else", () => {
  const watch = "https://www.youtube.com/watch?v=5Bmp9cz1JN8";
  assert.equal(youTubeVideo(watch), watch);
  assert.equal(youTubeVideo("https://youtu.be/5Bmp9cz1JN8"), watch);
  assert.equal(youTubeVideo("https://m.youtube.com/watch?si=x&v=5Bmp9cz1JN8"), watch);
  assert.equal(youTubeVideo("https://www.youtube.com/channel/UCbRP3c757lWg9M-U7TyEkXA"), undefined);
  assert.equal(youTubeVideo("https://notyoutube.com/watch?v=5Bmp9cz1JN8"), undefined);
});

test("parseBullets reads a stream mid-sentence and stops at three", () => {
  assert.deepEqual(parseBullets("- Un fait.\n- Un autre fa"), ["Un fait.", "Un autre fa"]);
  assert.deepEqual(parseBullets("-"), []);
  assert.deepEqual(parseBullets("* a\n• b\n- c\n- d"), ["a", "b", "c"]);
  assert.deepEqual(parseBullets("Voici le résumé :\n- a"), ["a"]);
});

test("extraBulletAt finds where a fourth bullet starts, and nothing before it", () => {
  const three = "- a\n- b\n- c";
  assert.equal(extraBulletAt(three), -1);
  assert.equal(extraBulletAt(`${three}\n- d`), three.length + 1);
  assert.equal(extraBulletAt(`${three}\n-`), -1);
  assert.equal(extraBulletAt("- a\n* b\n• c\n  - d"), "- a\n* b\n• c\n".length);
  // A hyphen inside a sentence is not a bullet.
  assert.equal(extraBulletAt("- a - b\n- c - d\n- e - f"), -1);
});

test("takeCall allows 60 calls an hour per address, then refuses until the window resets", () => {
  const now = Date.parse("2026-09-14T10:00:00Z");
  for (let call = 0; call < 60; call++) {
    assert.equal(takeCall("203.0.113.7", now).ok, true);
  }
  assert.deepEqual(takeCall("203.0.113.7", now + 1000), {
    ok: false,
    retryAfterSeconds: 3599,
  });
  assert.equal(takeCall("203.0.113.8", now).ok, true);
  assert.equal(takeCall("203.0.113.7", now + 60 * 60 * 1000).ok, true);
});
