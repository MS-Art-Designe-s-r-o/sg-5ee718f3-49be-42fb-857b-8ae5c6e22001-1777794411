import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  DEFAULTS,
  calc,
  carsFrom,
  distribute,
  eur,
  featuredAt80,
  paybackLabel,
} from "../src/lib/teslaTaxiCalc";
import { HIDDEN_TESLA_CALC_PATH, isHiddenInternalPath } from "../src/lib/hiddenTeslaCalc";
import { SITEMAP_BASE_ENTRIES } from "../src/content/sitemapBase";

test("predvolené 80 % dáva zisk 18 210 € a 7 105 € pre investora aj prevádzkovateľa", () => {
  const { featured, fd } = featuredAt80();
  assert.equal(Math.round(featured[0].profit), 18210);
  assert.equal(Math.round(featured[1].profit), 18210);
  assert.match(eur(featured[0].profit), /^18\s210 €$/);
  assert.equal(Math.round(fd[0].investor), 7105);
  assert.equal(Math.round(fd[0].operator), 7105);
  assert.equal(Math.round(fd[1].investor), 7105);
  assert.equal(Math.round(fd[1].operator), 7105);
  assert.match(eur(fd[0].investor), /^7\s105 €$/);
});

test("variant B pri 80 % vráti vklad vozidla 1 za 3 roky", () => {
  const cars = carsFrom(DEFAULTS);
  const car1 = calc(cars[0], 0.8, DEFAULTS);
  assert.equal(paybackLabel(car1.payback), "3 roky");
});

test("rozdelenie pri predaji po roku sedí s ručne zadanými cenami", () => {
  const { featured, fd } = featuredAt80();
  const d = distribute(featured[0], featured[0].car.sale);
  assert.equal(Math.round(d.total), 18210 + 23000);
  assert.equal(Math.round(d.net), 14210);
  assert.equal(fd[0].returned, 27000);
});

test("skrytá kalkulácia nie je v sitemape, llms.txt ani robots.txt", () => {
  const sitemap = readFileSync("src/pages/sitemap.xml.tsx", "utf8") + SITEMAP_BASE_ENTRIES;
  const llms = readFileSync("public/llms.txt", "utf8");
  const robots = readFileSync("public/robots.txt", "utf8");
  const header = readFileSync("src/components/Header.tsx", "utf8");
  const footer = readFileSync("src/components/Footer.tsx", "utf8");
  for (const hay of [sitemap, llms, robots, header, footer]) {
    assert.equal(hay.includes("kalkulacia-tesla"), false);
    assert.equal(hay.includes("/interne"), false);
  }
  assert.equal(isHiddenInternalPath(HIDDEN_TESLA_CALC_PATH), true);
  assert.equal(isHiddenInternalPath("/"), false);
});
