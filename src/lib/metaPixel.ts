/** Public Meta Pixel ids. Overridable, not secrets. */
export const DEFAULT_META_PIXEL_ID = "4025255964199680";
export const DEFAULT_META_PIXEL_ID_SECONDARY = "1590213968970415";
export const DEFAULT_META_PIXEL_IDS = [
  DEFAULT_META_PIXEL_ID,
  DEFAULT_META_PIXEL_ID_SECONDARY,
] as const;

const PIXEL_ID_RE = /^\d+$/;

type Fbq = (...args: unknown[]) => void;

/**
 * Parse a comma-separated pixel id list. Trims entries, keeps digit-only ids,
 * drops duplicates (first occurrence wins), and ignores everything else.
 */
export function parseMetaPixelIds(raw: string | undefined | null): string[] {
  if (raw == null) return [];
  const seen = new Set<string>();
  const ids: string[] = [];
  for (const part of raw.split(",")) {
    const id = part.trim();
    if (!PIXEL_ID_RE.test(id) || seen.has(id)) continue;
    seen.add(id);
    ids.push(id);
  }
  return ids;
}

function defaultMetaPixelIds(): string[] {
  return [...DEFAULT_META_PIXEL_IDS];
}

/**
 * Pixel ids from NEXT_PUBLIC_META_PIXEL_ID, falling back to both site defaults.
 * Accepts a single id or a comma-separated list so existing single-id config
 * keeps working.
 */
export function getMetaPixelIds(): string[] {
  const parsed = parseMetaPixelIds(process.env.NEXT_PUBLIC_META_PIXEL_ID);
  return parsed.length > 0 ? parsed : defaultMetaPixelIds();
}

/** First configured pixel id. Kept for callers that still expect one value. */
export function getMetaPixelId(): string {
  return getMetaPixelIds()[0] ?? DEFAULT_META_PIXEL_ID;
}

function resolvePixelIds(pixelIds: string | readonly string[]): string[] {
  const raw = typeof pixelIds === "string" ? pixelIds : pixelIds.join(",");
  const parsed = parseMetaPixelIds(raw);
  return parsed.length > 0 ? parsed : defaultMetaPixelIds();
}

/**
 * Official Meta base code. Initialises every configured pixel, then fires
 * PageView once for all of them. Client-side route changes are tracked
 * separately and must not call this again on the first load (Next.js
 * `routeChangeComplete` does not fire then).
 */
export function metaPixelBootstrap(pixelIds: string | readonly string[]): string {
  const ids = resolvePixelIds(pixelIds);
  const inits = ids.map((id) => `fbq('init', '${id}');`).join("\n");
  return `!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
${inits}
fbq('track', 'PageView');`;
}

/** Noscript fallback URL for one pixel id. */
export function metaPixelNoscriptSrc(pixelId: string): string {
  const id = PIXEL_ID_RE.test(pixelId) ? pixelId : DEFAULT_META_PIXEL_ID;
  return `https://www.facebook.com/tr?id=${id}&ev=PageView&noscript=1`;
}

/**
 * Safe fbq('track', ...) — missing or blocked pixel must not throw.
 * After multiple `fbq('init', ...)` calls, `track` delivers the event to every
 * initialized pixel.
 */
export function trackMeta(event: string, params?: Record<string, unknown>): void {
  if (typeof window === "undefined") return;
  const fbq = (window as Window & { fbq?: Fbq }).fbq;
  if (typeof fbq !== "function") return;
  try {
    if (params) fbq("track", event, params);
    else fbq("track", event);
  } catch {
    // Ad blockers and partial loads can throw; analytics must not break the page.
  }
}
