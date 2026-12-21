import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  applicationSubject,
  formatApplicationText,
  formatReplyTo,
  isSafeEmail,
  sanitizeHeaderValue,
  validateCvFile,
  type ApplicationData,
} from "../src/lib/karieraApplication";
import { parseMultipart } from "../src/lib/parseMultipart";

const sample: ApplicationData = {
  meno: "Ján Novák",
  email: "jan.novak@example.com",
  telefon: "+421900111222",
  auto: "Firemné auto",
  vodicak: "Viac ako 10 rokov",
  zdroj: "Google",
  motiv: ["Jazda v Tesle"],
  preco: "Chcem jazdiť v Košiciach.",
  hodiny: "20 až 40 hodín",
  zmeny: "Áno",
  nastup: "2026-12-28",
  mzda: "Vyhovuje",
  preukaz: "Nie",
  psychotesty: "Nie",
  prax: 8,
  teraz: "Nie",
  skusenosti: "Jazdil som 5 rokov.",
  situacia: "Zachovám pokoj a zavolám dispečing.",
  gdpr: true,
  utm: "",
  honeypot: "",
};

test("predmet e-mailu obsahuje Kariéra a VTX-001", () => {
  assert.equal(
    applicationSubject("Ján Novák"),
    "Prihláška vodiča – Kariéra: Ján Novák (Ref: VTX-001)",
  );
});

test("replyTo sanitizuje meno a odmietne injection v e-maile", () => {
  assert.equal(formatReplyTo('Ján "Novák"', "jan.novak@example.com"), '"Ján Novák" <jan.novak@example.com>');
  assert.equal(sanitizeHeaderValue("A\r\nBcc: evil@x.y"), "A Bcc: evil@x.y");
  assert.equal(isSafeEmail("jan.novak@example.com"), true);
  assert.equal(isSafeEmail("jan\n@example.com"), false);
  assert.throws(() => formatReplyTo("X", "evil@example.com\nBcc: x@y.z"));
});

test("telo e-mailu má štruktúrované polia", () => {
  const text = formatApplicationText(sample, "zivotopis.pdf");
  for (const line of ["Meno: Ján Novák", "E-mail: jan.novak@example.com", "Telefón: +421900111222", "Životopis: zivotopis.pdf", "Pozícia: VTX-001", "Zdroj: Kariéra"]) {
    assert.ok(text.includes(line), line);
  }
});

test("CV validácia prijme PDF a odmietne priveľký alebo cudzí typ", () => {
  const pdf = Buffer.from("%PDF-1.4 test");
  assert.deepEqual(validateCvFile({ filename: "cv.pdf", data: pdf }), { ok: true, filename: "cv.pdf" });
  assert.equal(validateCvFile({ filename: "cv.exe", data: pdf }).ok, false);
  assert.equal(validateCvFile({ filename: "cv.pdf", data: Buffer.alloc(5 * 1024 * 1024 + 1) }).ok, false);
  assert.deepEqual(validateCvFile(undefined), { ok: true, filename: null });
});

test("multipart parser načíta polia aj súbor", () => {
  const boundary = "----TestBoundary";
  const body = [
    `--${boundary}`,
    'Content-Disposition: form-data; name="meno"',
    "",
    "Ján Novák",
    `--${boundary}`,
    'Content-Disposition: form-data; name="cv"; filename="cv.pdf"',
    "Content-Type: application/pdf",
    "",
    "%PDF-1.4",
    `--${boundary}--`,
    "",
  ].join("\r\n");
  const parsed = parseMultipart(Buffer.from(body), `multipart/form-data; boundary=${boundary}`);
  assert.equal(parsed.fields.meno[0], "Ján Novák");
  assert.equal(parsed.files[0].filename, "cv.pdf");
  assert.equal(parsed.files[0].data.toString(), "%PDF-1.4");
});

test("kalkulačka používa potvrdené ceny a provízie", () => {
  const page = readFileSync("src/pages/kariera.tsx", "utf8");
  assert.match(page, /cenaKm:\s*1\.75/);
  assert.match(page, /etaxi:\s*\{[\s\S]*?provizia:\s*0\.15/);
  assert.match(page, /cenaKm:\s*0\.65/);
  assert.match(page, /provizia:\s*0\.25/);
  assert.match(page, /dph:\s*0\.05/);
  assert.doesNotMatch(page, /provizia:\s*0\.2,/);
  assert.equal(page.includes("20 %"), false);
  assert.equal(page.includes("20%"), false);
});

test("stránka kariéra nemá staré marketingové frázy ani staré sadzby", () => {
  const page = readFileSync("src/pages/kariera.tsx", "utf8");
  const form = readFileSync("src/components/kariera/KarieraForm.tsx", "utf8");
  const blob = `${page}\n${form}`;
  for (const banned of ["práca snov", "prácu snov", "inšpiratívnych", "0944 566 226", "1,78", "1.78"]) {
    assert.equal(blob.includes(banned), false, banned);
  }
  assert.ok(page.includes("orientačný výpočet") || page.includes("Orientačný výpočet"));
  assert.equal(form.includes("mailto:"), false);
  assert.ok(form.includes("/api/send-application"));
});
