// Validácia a formát e-mailu prihlášky vodiča zo stránky /kariera.
import { z } from "zod";

export const POSITION_REF = "VTX-001";
export const APPLICATION_SOURCE = "Kariéra";
export const CV_MAX_BYTES = 5 * 1024 * 1024;
export const CV_EXTENSIONS = [".pdf", ".docx", ".doc", ".odt", ".rtf"] as const;

export const APPLICATION_FIELD_LABELS: Record<string, string> = {
  meno: "Meno",
  email: "E-mail",
  telefon: "Telefón",
  auto: "Auto",
  vodicak: "Vodičák B",
  zdroj: "Odkiaľ o nás vie",
  motiv: "Čo láka",
  preco: "Prečo my",
  hodiny: "Hodín týždenne",
  zmeny: "Krátky a dlhý týždeň",
  nastup: "Nástup od",
  mzda: "Mzda 1 100 až 1 700 €",
  preukaz: "Preukaz vodiča taxislužby",
  psychotesty: "Psychotesty a lekárska prehliadka",
  koncesia: "Taxi koncesia",
  prax: "Prax v rokoch",
  teraz: "Teraz jazdí",
  skusenosti: "Skúsenosti",
  situacia: "Agresívny cestujúci",
  utm: "Odkaz z",
  zivotopis: "Životopis",
};

const AUTO = ["Firemné auto", "Vlastné auto"] as const;
const VODICAK = ["3 až 10 rokov", "Viac ako 10 rokov"] as const;
const ZDROJ = ["Bazoš", "Facebook alebo Instagram", "Google", "Od známeho", "Auto E-TAXI v meste", "Inak"] as const;
const MOTIV = ["Lepší zárobok", "Jazda v Tesle", "Istota a pravidelné zmeny", "Práca s ľuďmi", "Zmena zamestnania", "Privyrobiť si"] as const;
const HODINY = ["Do 20 hodín", "20 až 40 hodín", "Nad 40 hodín", "Ešte neviem"] as const;
const ZMENY = ["Áno", "Len denné", "Len nočné", "Potrebujem sa dohodnúť"] as const;
const ANO_NIE = ["Áno", "Nie"] as const;
const KONCESIA = ["Áno", "Nie, chcem pomôcť"] as const;
const TERAZ = ["Bolt alebo iná platforma", "Iná taxislužba", "Iná práca vodiča", "Nie"] as const;

const trimmed = (max: number) => z.string().trim().min(1).max(max);

export const applicationSchema = z
  .object({
    meno: trimmed(120),
    email: z.string().trim().email().max(200),
    telefon: z.string().trim().min(9).max(40),
    auto: z.enum(AUTO),
    vodicak: z.enum(VODICAK),
    zdroj: z.enum(ZDROJ),
    motiv: z.array(z.enum(MOTIV)).max(MOTIV.length).default([]),
    preco: trimmed(2000),
    hodiny: z.enum(HODINY),
    zmeny: z.enum(ZMENY),
    nastup: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    mzda: z.string().trim().max(300).optional().default(""),
    preukaz: z.enum(ANO_NIE),
    psychotesty: z.enum(ANO_NIE),
    koncesia: z.enum(KONCESIA).optional(),
    prax: z.coerce.number().int().min(0).max(60),
    teraz: z.enum(TERAZ),
    skusenosti: trimmed(2000),
    situacia: trimmed(3000),
    gdpr: z.literal(true),
    utm: z.string().trim().max(120).optional().default(""),
    honeypot: z.string().optional().default(""),
    turnstileToken: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.auto === "Firemné auto" && !data.mzda) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["mzda"], message: "Doplňte predstavu o mzde" });
    }
    if (data.auto === "Vlastné auto" && !data.koncesia) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["koncesia"], message: "Uveďte, či máte koncesiu" });
    }
  });

export type ApplicationData = z.infer<typeof applicationSchema>;

/** Odstráni CR/LF a riadiace znaky, aby hodnota nemohla vložiť ďalšiu e-mailovú hlavičku. */
export function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n\0\u2028\u2029]/g, " ").replace(/\s+/g, " ").trim();
}

export function isSafeEmail(email: string): boolean {
  const v = email.trim();
  if (!v || /[\r\n\0<>]/.test(v)) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

export function formatReplyTo(name: string, email: string): string {
  const safeEmail = sanitizeHeaderValue(email);
  if (!isSafeEmail(safeEmail)) {
    throw new Error("INVALID_REPLY_TO");
  }
  const safeName = sanitizeHeaderValue(name).replace(/["\\]/g, "");
  return safeName ? `"${safeName}" <${safeEmail}>` : safeEmail;
}

export function applicationSubject(name: string): string {
  const safeName = sanitizeHeaderValue(name) || "uchádzač";
  return `Prihláška vodiča – ${APPLICATION_SOURCE}: ${safeName} (Ref: ${POSITION_REF})`;
}

export function hrApplicationEmail(): string {
  return process.env.HR_APPLICATION_EMAIL || "etaxikosice@gmail.com";
}

function extOf(filename: string): string {
  const base = filename.split(/[/\\]/).pop() ?? "";
  const i = base.lastIndexOf(".");
  return i >= 0 ? base.slice(i).toLowerCase() : "";
}

export function sanitizeAttachmentName(filename: string): string {
  const base = (filename.split(/[/\\]/).pop() ?? "zivotopis").replace(/[\r\n\0"]/g, "");
  const cleaned = base.replace(/[^\w.\- ()áäčďéíĺľňóôŕšťúýžÁÄČĎÉÍĹĽŇÓÔŔŠŤÚÝŽ]/g, "_").slice(0, 120);
  return cleaned || "zivotopis";
}

function looksLikePdf(buf: Buffer) {
  return buf.subarray(0, 5).toString("latin1") === "%PDF-";
}
function looksLikeOle(buf: Buffer) {
  return buf.length >= 8 && buf[0] === 0xd0 && buf[1] === 0xcf && buf[2] === 0x11 && buf[3] === 0xe0;
}
function looksLikeZip(buf: Buffer) {
  return buf.length >= 4 && buf[0] === 0x50 && buf[1] === 0x4b && (buf[2] === 0x03 || buf[2] === 0x05 || buf[2] === 0x07);
}
function looksLikeRtf(buf: Buffer) {
  return buf.subarray(0, 5).toString("latin1").toLowerCase().startsWith("{\\rtf");
}

export function validateCvFile(file: { filename: string; data: Buffer } | undefined): { ok: true; filename: string } | { ok: false; message: string } | { ok: true; filename: null } {
  if (!file || !file.data.length) return { ok: true, filename: null };
  if (file.data.length > CV_MAX_BYTES) {
    return { ok: false, message: "Životopis môže mať najviac 5 MB." };
  }
  const ext = extOf(file.filename);
  if (!CV_EXTENSIONS.includes(ext as (typeof CV_EXTENSIONS)[number])) {
    return { ok: false, message: "Životopis nahrajte ako PDF, DOC, DOCX, ODT alebo RTF." };
  }
  const buf = file.data;
  const magicOk =
    (ext === ".pdf" && looksLikePdf(buf)) ||
    (ext === ".doc" && looksLikeOle(buf)) ||
    ((ext === ".docx" || ext === ".odt") && looksLikeZip(buf)) ||
    (ext === ".rtf" && looksLikeRtf(buf));
  if (!magicOk) {
    return { ok: false, message: "Súbor životopisu sa nepodarilo overiť. Skúste iný súbor." };
  }
  return { ok: true, filename: sanitizeAttachmentName(file.filename) };
}

export function formatApplicationText(data: ApplicationData, cvName: string | null): string {
  const rows: [string, string][] = [
    ["Meno", data.meno],
    ["E-mail", data.email],
    ["Telefón", data.telefon],
    ["Auto", data.auto],
    ["Vodičák B", data.vodicak],
    ["Odkiaľ o nás vie", data.zdroj],
    ["Čo láka", data.motiv.join(", ")],
    ["Prečo my", data.preco],
    ["Hodín týždenne", data.hodiny],
    ["Krátky a dlhý týždeň", data.zmeny],
    ["Nástup od", data.nastup],
  ];
  if (data.auto === "Firemné auto") rows.push(["Mzda 1 100 až 1 700 €", data.mzda]);
  rows.push(
    ["Preukaz vodiča taxislužby", data.preukaz],
    ["Psychotesty a lekárska prehliadka", data.psychotesty],
  );
  if (data.auto === "Vlastné auto" && data.koncesia) rows.push(["Taxi koncesia", data.koncesia]);
  rows.push(
    ["Prax v rokoch", String(data.prax)],
    ["Teraz jazdí", data.teraz],
    ["Skúsenosti", data.skusenosti],
    ["Agresívny cestujúci", data.situacia],
    ["Životopis", cvName ?? "nepriložený"],
    ["Zdroj", APPLICATION_SOURCE],
    ["Pozícia", POSITION_REF],
  );
  if (data.utm) rows.push(["Odkaz z", data.utm]);

  return [
    "Nová prihláška vodiča z webu E-TAXI Košice",
    "",
    "────────────────────────────────────────",
    "PRIHLÁŠKA",
    "────────────────────────────────────────",
    "",
    ...rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`),
    "",
    "────────────────────────────────────────",
    `Odoslané: ${new Date().toLocaleString("sk-SK")}`,
    "Z webu: https://e-taxike.sk/kariera",
  ].join("\n");
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function formatApplicationHtml(data: ApplicationData, cvName: string | null): string {
  const text = formatApplicationText(data, cvName);
  const rows = text
    .split("\n")
    .filter((line) => line.includes(": ") && !line.startsWith("─") && !line.startsWith("Nová") && !line.startsWith("Odoslané") && !line.startsWith("Z webu") && line !== "PRIHLÁŠKA")
    .map((line) => {
      const i = line.indexOf(": ");
      const k = line.slice(0, i);
      const v = line.slice(i + 2);
      return `<div style="margin:10px 0;padding:10px;border-left:4px solid #282462"><strong>${escapeHtml(k)}:</strong><br>${escapeHtml(v).replace(/\n/g, "<br>")}</div>`;
    })
    .join("\n");

  return `<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="font-family:Arial,sans-serif;color:#000;background:#fff">
  <div style="max-width:600px;margin:0 auto;padding:20px">
    <h2>Prihláška vodiča – ${APPLICATION_SOURCE}</h2>
    <p>Ref: ${POSITION_REF}</p>
    ${rows}
    <p style="font-size:12px;color:#666">Odoslané z https://e-taxike.sk/kariera</p>
  </div>
</body></html>`;
}
