// Jednoduchý parser multipart/form-data pre Pages API (bez ďalšej závislosti).
import type { NextApiRequest } from "next";

export type MultipartFile = {
  field: string;
  filename: string;
  mime: string;
  data: Buffer;
};

export type MultipartResult = {
  fields: Record<string, string[]>;
  files: MultipartFile[];
};

export async function readRequestBuffer(req: NextApiRequest, maxBytes: number): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buf.length;
    if (size > maxBytes) {
      const err = new Error("PAYLOAD_TOO_LARGE");
      (err as Error & { status: number }).status = 413;
      throw err;
    }
    chunks.push(buf);
  }
  return Buffer.concat(chunks);
}

function headerValue(headers: string, name: string): string | undefined {
  const re = new RegExp(`${name}=("([^"]*)"|([^;\\s]+))`, "i");
  const m = headers.match(re);
  return m ? (m[2] ?? m[3]) : undefined;
}

function decodeFilename(headers: string): string {
  const star = headers.match(/filename\*=(?:UTF-8''|utf-8'')([^;\s]+)/i);
  if (star) {
    try {
      return decodeURIComponent(star[1]);
    } catch {
      /* fallback below */
    }
  }
  return headerValue(headers, "filename") ?? "";
}

export function parseMultipart(body: Buffer, contentType: string | undefined): MultipartResult {
  const m = contentType?.match(/boundary=(?:"([^"]+)"|([^;]+))/i);
  const boundary = (m?.[1] || m?.[2] || "").trim();
  if (!boundary) throw new Error("MISSING_BOUNDARY");

  const delim = Buffer.from(`--${boundary}`);
  const fields: Record<string, string[]> = {};
  const files: MultipartFile[] = [];

  let start = body.indexOf(delim);
  if (start < 0) throw new Error("INVALID_MULTIPART");

  while (start >= 0) {
    let pos = start + delim.length;
    if (body[pos] === 45 && body[pos + 1] === 45) break; // closing --
    if (body[pos] === 13 && body[pos + 1] === 10) pos += 2;
    else if (body[pos] === 10) pos += 1;

    const next = body.indexOf(delim, pos);
    if (next < 0) break;
    let part = body.subarray(pos, next);
    if (part.length >= 2 && part[part.length - 2] === 13 && part[part.length - 1] === 10) {
      part = part.subarray(0, part.length - 2);
    } else if (part.length >= 1 && part[part.length - 1] === 10) {
      part = part.subarray(0, part.length - 1);
    }

    const sep = part.indexOf("\r\n\r\n");
    const sepN = sep >= 0 ? sep : part.indexOf("\n\n");
    const headerEnd = sep >= 0 ? sep : sepN;
    const bodyStart = sep >= 0 ? sep + 4 : sepN >= 0 ? sepN + 2 : -1;
    if (headerEnd < 0 || bodyStart < 0) {
      start = next;
      continue;
    }

    const rawHeaders = part.subarray(0, headerEnd).toString("utf8");
    const content = part.subarray(bodyStart);
    const disposition = rawHeaders.split(/\r?\n/).find((l) => /^content-disposition:/i.test(l)) ?? "";
    const name = headerValue(disposition, "name");
    if (!name) {
      start = next;
      continue;
    }
    const filename = decodeFilename(disposition);
    const mimeLine = rawHeaders.split(/\r?\n/).find((l) => /^content-type:/i.test(l));
    const mime = mimeLine ? mimeLine.split(":").slice(1).join(":").trim() : "application/octet-stream";

    if (filename) {
      files.push({ field: name, filename, mime, data: Buffer.from(content) });
    } else {
      const value = content.toString("utf8");
      (fields[name] ??= []).push(value);
    }
    start = next;
  }

  return { fields, files };
}

export function field(fields: Record<string, string[]>, name: string): string {
  return (fields[name]?.[0] ?? "").trim();
}

export function fieldAll(fields: Record<string, string[]>, name: string): string[] {
  return (fields[name] ?? []).map((v) => v.trim()).filter(Boolean);
}
