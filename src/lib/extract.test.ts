import assert from "node:assert/strict";
import { test } from "node:test";
import {
  extractText,
  feedItemText,
  isBotChallenge,
  isPublicAddress,
  readableText,
} from "./extract.ts";

test("feedItemText reads the full text a feed carries for an article", async () => {
  const xml = `<?xml version="1.0"?><rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel><title>Dezeen</title>
    <item><title>Other</title><link>https://www.dezeen.com/2026/09/14/other/</link><content:encoded><![CDATA[<p>Not this one</p>]]></content:encoded></item>
    <item><title>Hotel</title><link>https://www.dezeen.com/2026/09/15/hotel/</link><description>Teaser</description><content:encoded><![CDATA[<p>Full <b>article</b> text</p>]]></content:encoded></item>
  </channel></rss>`;
  assert.equal(
    await feedItemText(xml, "https://www.dezeen.com/2026/09/15/hotel/?utm_source=rss"),
    "Full article text",
  );
  assert.equal(await feedItemText(xml, "https://www.dezeen.com/missing/"), undefined);
});

test("isBotChallenge spots anti-bot interstitials, not articles about bots", () => {
  // Anubis as xeiaso.net serves it to a French Accept-Language.
  assert.equal(
    isBotChallenge(
      '<title>Je m&#39;assure que vous n&#39;êtes pas un robot !</title><link rel="stylesheet" href="/.within.website/x/cmd/anubis/static/css/custom.css"><p>Protégé par <a href="https://anubis.techaro.lol/docs/admin/botstopper">BotStopper</a></p>',
    ),
    true,
  );
  assert.equal(isBotChallenge("<title>Just a moment...</title>"), true);
  assert.equal(
    isBotChallenge("<article><h1>How to tell if you're talking to a bot</h1></article>"),
    false,
  );
});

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
