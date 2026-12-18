/** Public Meta Pixel id ("Ee-taxike.sk - FB pixel"). Overridable, not a secret. */
export const DEFAULT_META_PIXEL_ID = "4025255964199680";

type Fbq = (...args: unknown[]) => void;

/**
 * Pixel id from NEXT_PUBLIC_META_PIXEL_ID, falling back to the site default.
 * Only digits are accepted so the value can be embedded in the loader snippet.
 */
export function getMetaPixelId(): string {
  const raw = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim();
  if (raw && /^\d+$/.test(raw)) return raw;
  return DEFAULT_META_PIXEL_ID;
}

/**
 * Official Meta base code. Fires PageView once, when this snippet runs.
 * Client-side route changes are tracked separately and must not call this again
 * on the first load (Next.js `routeChangeComplete` does not fire then).
 */
export function metaPixelBootstrap(pixelId: string): string {
  const id = /^\d+$/.test(pixelId) ? pixelId : DEFAULT_META_PIXEL_ID;
  return `!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${id}');
fbq('track', 'PageView');`;
}

/** Safe fbq('track', ...) — missing or blocked pixel must not throw. */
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
