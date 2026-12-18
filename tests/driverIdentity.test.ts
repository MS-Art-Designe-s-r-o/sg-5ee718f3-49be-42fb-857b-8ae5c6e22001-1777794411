import { test } from "node:test";
import assert from "node:assert/strict";
import {
  normalizeDriverEmail,
  normalizeOptionalText,
  normalizeRequiredName,
  normalizeVolaciZnak,
} from "../src/lib/driverIdentity";

test("meno a priezvisko: trim, prázdne a príliš dlhé sú neplatné", () => {
  assert.equal(normalizeRequiredName("  Ján  "), "Ján");
  assert.equal(normalizeRequiredName(""), null);
  assert.equal(normalizeRequiredName("   "), null);
  assert.equal(normalizeRequiredName("x".repeat(192)), null);
  assert.equal(normalizeRequiredName("x".repeat(191))?.length, 191);
});

test("e-mail: trim, malé písmená, formát", () => {
  assert.equal(normalizeDriverEmail("  Jana.Novak@Example.COM "), "jana.novak@example.com");
  assert.equal(normalizeDriverEmail("nie-email"), null);
  assert.equal(normalizeDriverEmail(""), null);
  assert.equal(normalizeDriverEmail("a@b"), null);
});

test("telefón a miesto striedania: prázdne = null, dĺžka", () => {
  assert.equal(normalizeOptionalText("  +421 900 111 222  "), "+421 900 111 222");
  assert.equal(normalizeOptionalText(""), null);
  assert.equal(normalizeOptionalText(null), null);
  assert.equal(normalizeOptionalText("x".repeat(192)), undefined);
});

test("volací znak: veľké písmená, prázdne = null", () => {
  assert.equal(normalizeVolaciZnak(" e10 "), "E10");
  assert.equal(normalizeVolaciZnak(""), null);
  assert.equal(normalizeVolaciZnak(null), null);
  assert.equal(normalizeVolaciZnak("x".repeat(192)), undefined);
});
