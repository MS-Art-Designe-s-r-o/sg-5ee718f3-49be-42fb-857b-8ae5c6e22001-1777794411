// Normalizácia a validácia identifikačných údajov vodiča (User).
// Bez DB — testovateľné. Chybové výstupy obsahujú len NÁZVY polí.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_LEN = 191;

/** Povinný text (meno / priezvisko): trim, 1–191 znakov; inak null. */
export function normalizeRequiredName(v: string): string | null {
  const s = String(v ?? "").trim();
  if (!s || s.length > MAX_LEN) return null;
  return s;
}

/** E-mail: trim + malé písmená; neplatný formát alebo dĺžka → null. */
export function normalizeDriverEmail(v: string): string | null {
  const s = String(v ?? "").trim().toLowerCase();
  if (!s || s.length > MAX_LEN || !EMAIL_RE.test(s)) return null;
  return s;
}

/** Voliteľný text (telefón, miesto striedania): trim; prázdne → null; príliš dlhé → undefined. */
export function normalizeOptionalText(v: string | null, max = MAX_LEN): string | null | undefined {
  if (v === null) return null;
  const s = String(v ?? "").trim();
  if (!s) return null;
  if (s.length > max) return undefined;
  return s;
}

/** Volací znak: trim + veľké písmená; prázdne → null; príliš dlhé → undefined. */
export function normalizeVolaciZnak(v: string | null): string | null | undefined {
  if (v === null) return null;
  const s = String(v ?? "").trim().toUpperCase();
  if (!s) return null;
  if (s.length > MAX_LEN) return undefined;
  return s;
}
