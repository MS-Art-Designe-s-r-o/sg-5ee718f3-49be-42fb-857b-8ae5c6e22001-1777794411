import type { NextApiRequest, NextApiResponse } from "next";
import nodemailer from "nodemailer";
import { getClientIp } from "@/lib/apiHelpers";
import { describeError } from "@/lib/safeLog";
import { verifyTurnstile } from "@/lib/turnstile";
import { field, fieldAll, parseMultipart, readRequestBuffer } from "@/lib/parseMultipart";
import {
  applicationSchema,
  applicationSubject,
  CV_MAX_BYTES,
  formatApplicationHtml,
  formatApplicationText,
  formatReplyTo,
  hrApplicationEmail,
  isSafeEmail,
  validateCvFile,
} from "@/lib/karieraApplication";

export const config = {
  api: {
    bodyParser: false,
  },
};

const MAX_BODY_BYTES = CV_MAX_BYTES + 512 * 1024;

const attempts = new Map<string, { count: number; ts: number }>();
const WINDOW = 15 * 60 * 1000;
const MAX = 8;

function rateLimited(key: string): boolean {
  const now = Date.now();
  const rec = attempts.get(key);
  if (!rec || now - rec.ts > WINDOW) {
    attempts.set(key, { count: 1, ts: now });
    return false;
  }
  rec.count += 1;
  return rec.count > MAX;
}

function smtpReady() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed", success: false });
  }

  try {
    const ip = getClientIp(req) ?? "unknown";
    if (rateLimited(ip)) {
      return res.status(429).json({ message: "Priveľa pokusov. Skúste to neskôr.", success: false });
    }

    const contentType = req.headers["content-type"];
    if (!contentType || !contentType.toLowerCase().includes("multipart/form-data")) {
      return res.status(400).json({ message: "Neplatné údaje prihlášky.", success: false });
    }

    let raw: Buffer;
    try {
      raw = await readRequestBuffer(req, MAX_BODY_BYTES);
    } catch (e) {
      if ((e as { status?: number }).status === 413) {
        return res.status(413).json({ message: "Príloha je príliš veľká. Životopis môže mať najviac 5 MB.", success: false });
      }
      throw e;
    }

    const parsed = parseMultipart(raw, contentType);
    const honeypot = field(parsed.fields, "website") || field(parsed.fields, "honeypot");
    if (honeypot) {
      // Bot vyplnil skryté pole — tvárime sa, že prihláška prešla, e-mail neposielame.
      return res.status(200).json({ message: "Prihláška bola odoslaná.", success: true });
    }

    const gdprRaw = field(parsed.fields, "gdpr").toLowerCase();
    const candidate = {
      meno: field(parsed.fields, "meno"),
      email: field(parsed.fields, "email"),
      telefon: field(parsed.fields, "telefon"),
      auto: field(parsed.fields, "auto"),
      vodicak: field(parsed.fields, "vodicak"),
      zdroj: field(parsed.fields, "zdroj"),
      motiv: fieldAll(parsed.fields, "motiv"),
      preco: field(parsed.fields, "preco"),
      hodiny: field(parsed.fields, "hodiny"),
      zmeny: field(parsed.fields, "zmeny"),
      nastup: field(parsed.fields, "nastup"),
      mzda: field(parsed.fields, "mzda"),
      preukaz: field(parsed.fields, "preukaz"),
      psychotesty: field(parsed.fields, "psychotesty"),
      koncesia: field(parsed.fields, "koncesia") || undefined,
      prax: field(parsed.fields, "prax"),
      teraz: field(parsed.fields, "teraz"),
      skusenosti: field(parsed.fields, "skusenosti"),
      situacia: field(parsed.fields, "situacia"),
      gdpr: gdprRaw === "true" || gdprRaw === "on" || gdprRaw === "1" || gdprRaw === "áno",
      utm: field(parsed.fields, "utm"),
      honeypot,
      turnstileToken: field(parsed.fields, "turnstileToken") || undefined,
    };

    if (candidate.vodicak === "menej") {
      return res.status(400).json({
        message: "Ďakujeme za záujem. Vodičák skupiny B zatiaľ potrebuješ mať aspoň 3 roky. Ozvi sa nám, keď ich dovŕšiš.",
        success: false,
      });
    }

    if (!candidate.email || !isSafeEmail(candidate.email)) {
      return res.status(400).json({ message: "Zadajte platný e-mail. Potrebujeme ho, aby sme si mohli vyžiadať životopis alebo odpovedať.", success: false });
    }

    const parsedApp = applicationSchema.safeParse(candidate);
    if (!parsedApp.success) {
      return res.status(400).json({ message: "Skontrolujte povinné polia prihlášky vrátane e-mailu.", success: false });
    }
    const data = parsedApp.data;

    const human = await verifyTurnstile(data.turnstileToken, ip === "unknown" ? undefined : ip);
    if (!human) {
      return res.status(400).json({ message: "Overenie, že ste človek, zlyhalo. Obnovte stránku a skúste to znova.", success: false });
    }

    const cv = parsed.files.find((f) => f.field === "cv" || f.field === "zivotopis");
    const cvCheck = validateCvFile(cv ? { filename: cv.filename, data: cv.data } : undefined);
    if (cvCheck.ok === false) {
      return res.status(400).json({ message: cvCheck.message, success: false });
    }
    const cvName = cvCheck.filename;

    if (!smtpReady()) {
      console.error("SMTP configuration missing for /api/send-application");
      return res.status(503).json({
        message: "Prihlášku sa teraz nepodarilo odoslať. Skúste to neskôr alebo zavolajte na +421 911 606 206.",
        success: false,
      });
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || "465"),
      secure: true,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });

    const to = hrApplicationEmail();
    await transporter.sendMail({
      from: `"E-TAXI Košice – Kariéra" <${process.env.SMTP_USER}>`,
      to,
      replyTo: formatReplyTo(data.meno, data.email),
      subject: applicationSubject(data.meno),
      text: formatApplicationText(data, cvName),
      html: formatApplicationHtml(data, cvName),
      attachments: cv && cvName ? [{ filename: cvName, content: cv.data, contentType: cv.mime || undefined }] : undefined,
    });

    return res.status(200).json({
      message: "Prihláška bola odoslaná. Ozveme sa vám a dohodneme si stretnutie.",
      success: true,
    });
  } catch (error) {
    console.error(`Error sending driver application: ${describeError(error, { withMessage: false })}`);
    return res.status(500).json({
      message: "Prihlášku sa nepodarilo odoslať. Skúste to neskôr alebo zavolajte na +421 911 606 206.",
      success: false,
    });
  }
}
