import assert from "node:assert/strict";
import { test } from "node:test";
import { extractText, isPublicAddress, readableText } from "./extract.ts";

test("isPublicAddress refuses loopback, private and link-local addresses", () => {
  for (const address of [
    "127.0.0.1",
    "10.1.2.3",
    "172.20.0.1",
    "192.168.1.10",
    "169.254.169.254",
    "::1",
    "fd00::1",
    "::ffff:127.0.0.1",
    "not-an-ip",
  ]) {
    assert.equal(isPublicAddress(address), false, address);
  }
  assert.equal(isPublicAddress("93.184.215.14"), true);
  assert.equal(isPublicAddress("2606:4700::6810:84e5"), true);
});

test("extractText never fetches a private address", async () => {
  await assert.rejects(extractText("http://127.0.0.1:3119/"), {
    reason: "invalid",
  });
  await assert.rejects(extractText("file:///etc/passwd"), { reason: "invalid" });
});

test("readableText keeps the article and drops the page around it", () => {
  const paragraph =
    "<p>Le béton bas carbone remplace une partie du ciment par des laitiers et des argiles calcinées, ce qui réduit fortement les émissions liées à la cuisson.</p>";
  const html = `<html><body>
    <nav>Accueil Rubriques Abonnement</nav>
    <article><h1>Un béton plus sobre</h1>${paragraph.repeat(12)}</article>
    <script>trackReader()</script>
  </body></html>`;
  const text = readableText(html);
  assert.match(text, /laitiers et des argiles calcinées/);
  assert.doesNotMatch(text, /trackReader|Abonnement/);
});
