import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_META_PIXEL_ID,
  DEFAULT_META_PIXEL_ID_SECONDARY,
  DEFAULT_META_PIXEL_IDS,
  getMetaPixelId,
  getMetaPixelIds,
  metaPixelBootstrap,
  metaPixelNoscriptSrc,
  parseMetaPixelIds,
} from "../src/lib/metaPixel";

const PRIMARY = "4025255964199680";
const SECONDARY = "1590213968970415";

test("default pixel ids include both site pixels", () => {
  assert.equal(DEFAULT_META_PIXEL_ID, PRIMARY);
  assert.equal(DEFAULT_META_PIXEL_ID_SECONDARY, SECONDARY);
  assert.deepEqual([...DEFAULT_META_PIXEL_IDS], [PRIMARY, SECONDARY]);
});

test("parseMetaPixelIds accepts a comma-separated list", () => {
  assert.deepEqual(parseMetaPixelIds(`${PRIMARY},${SECONDARY}`), [PRIMARY, SECONDARY]);
  assert.deepEqual(parseMetaPixelIds(` ${PRIMARY} , ${SECONDARY} `), [PRIMARY, SECONDARY]);
});

test("parseMetaPixelIds keeps a single backward-compatible id", () => {
  assert.deepEqual(parseMetaPixelIds(PRIMARY), [PRIMARY]);
});

test("parseMetaPixelIds ignores non-digit entries", () => {
  assert.deepEqual(
    parseMetaPixelIds(`${PRIMARY}, abc, 12ab, ${SECONDARY}, , pixel-3`),
    [PRIMARY, SECONDARY],
  );
  assert.deepEqual(parseMetaPixelIds("not-a-pixel, also_bad"), []);
  assert.deepEqual(parseMetaPixelIds(""), []);
  assert.deepEqual(parseMetaPixelIds(undefined), []);
  assert.deepEqual(parseMetaPixelIds(null), []);
});

test("parseMetaPixelIds deduplicates while preserving order", () => {
  assert.deepEqual(
    parseMetaPixelIds(`${PRIMARY}, ${SECONDARY}, ${PRIMARY}, ${SECONDARY}`),
    [PRIMARY, SECONDARY],
  );
  assert.deepEqual(parseMetaPixelIds(`${SECONDARY},${PRIMARY},${SECONDARY}`), [
    SECONDARY,
    PRIMARY,
  ]);
});

test("getMetaPixelIds defaults to both pixels when unset or invalid", () => {
  const previous = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  try {
    delete process.env.NEXT_PUBLIC_META_PIXEL_ID;
    assert.deepEqual(getMetaPixelIds(), [PRIMARY, SECONDARY]);
    assert.equal(getMetaPixelId(), PRIMARY);

    process.env.NEXT_PUBLIC_META_PIXEL_ID = "   ";
    assert.deepEqual(getMetaPixelIds(), [PRIMARY, SECONDARY]);

    process.env.NEXT_PUBLIC_META_PIXEL_ID = "nope, still-bad";
    assert.deepEqual(getMetaPixelIds(), [PRIMARY, SECONDARY]);
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_META_PIXEL_ID;
    else process.env.NEXT_PUBLIC_META_PIXEL_ID = previous;
  }
});

test("getMetaPixelIds reads a comma-separated env list and a single id", () => {
  const previous = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  try {
    process.env.NEXT_PUBLIC_META_PIXEL_ID = `${PRIMARY}, ${SECONDARY}, ${PRIMARY}, xx`;
    assert.deepEqual(getMetaPixelIds(), [PRIMARY, SECONDARY]);

    process.env.NEXT_PUBLIC_META_PIXEL_ID = PRIMARY;
    assert.deepEqual(getMetaPixelIds(), [PRIMARY]);
    assert.equal(getMetaPixelId(), PRIMARY);
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_META_PIXEL_ID;
    else process.env.NEXT_PUBLIC_META_PIXEL_ID = previous;
  }
});

test("metaPixelBootstrap initializes every pixel then tracks PageView once", () => {
  const snippet = metaPixelBootstrap([PRIMARY, SECONDARY]);
  assert.match(snippet, /fbq\('init', '4025255964199680'\);/);
  assert.match(snippet, /fbq\('init', '1590213968970415'\);/);
  assert.equal(snippet.match(/fbq\('init'/g)?.length, 2);
  assert.equal(snippet.match(/fbq\('track', 'PageView'\)/g)?.length, 1);
  assert.ok(snippet.indexOf(`fbq('init', '${PRIMARY}')`) < snippet.indexOf(`fbq('init', '${SECONDARY}')`));
  assert.ok(snippet.indexOf(`fbq('init', '${SECONDARY}')`) < snippet.indexOf("fbq('track', 'PageView')"));
});

test("metaPixelBootstrap accepts a comma-separated string and a single id", () => {
  const both = metaPixelBootstrap(`${PRIMARY},${SECONDARY}`);
  assert.match(both, /fbq\('init', '4025255964199680'\);/);
  assert.match(both, /fbq\('init', '1590213968970415'\);/);

  const single = metaPixelBootstrap(PRIMARY);
  assert.match(single, /fbq\('init', '4025255964199680'\);/);
  assert.doesNotMatch(single, /1590213968970415/);
  assert.equal(single.match(/fbq\('init'/g)?.length, 1);
});

test("metaPixelBootstrap deduplicates, ignores junk, and falls back to defaults", () => {
  const deduped = metaPixelBootstrap(`${PRIMARY}, nope, ${SECONDARY}, ${PRIMARY}`);
  assert.equal(deduped.match(/fbq\('init'/g)?.length, 2);
  assert.match(deduped, /fbq\('init', '4025255964199680'\);/);
  assert.match(deduped, /fbq\('init', '1590213968970415'\);/);

  const fallback = metaPixelBootstrap("not-a-pixel");
  assert.match(fallback, /fbq\('init', '4025255964199680'\);/);
  assert.match(fallback, /fbq\('init', '1590213968970415'\);/);
  assert.equal(fallback.match(/fbq\('init'/g)?.length, 2);
});

test("metaPixelNoscriptSrc embeds only a digit pixel id", () => {
  assert.equal(
    metaPixelNoscriptSrc(PRIMARY),
    `https://www.facebook.com/tr?id=${PRIMARY}&ev=PageView&noscript=1`,
  );
  assert.equal(
    metaPixelNoscriptSrc(SECONDARY),
    `https://www.facebook.com/tr?id=${SECONDARY}&ev=PageView&noscript=1`,
  );
  assert.equal(
    metaPixelNoscriptSrc("abc"),
    `https://www.facebook.com/tr?id=${PRIMARY}&ev=PageView&noscript=1`,
  );
});
