import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("stará cesta /drink-taxi je trvalo presmerovaná na /cennik", () => {
  const src = readFileSync("next.config.mjs", "utf8");
  const redirects = src.slice(src.indexOf("async redirects()"), src.indexOf("async rewrites()"));
  assert.match(redirects, /source:\s*"\/drink-taxi"/);
  assert.match(redirects, /destination:\s*"\/cennik"/);
  assert.match(redirects, /permanent:\s*true/);
});
