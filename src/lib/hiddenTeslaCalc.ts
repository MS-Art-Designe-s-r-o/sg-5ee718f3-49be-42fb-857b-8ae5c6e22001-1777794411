/** Unguessable path of the unlisted Tesla taxi calculation. Do not link it from the public site. */
export const HIDDEN_TESLA_CALC_SLUG = "kalkulacia-tesla-27ad292ef93b";
export const HIDDEN_TESLA_CALC_PATH = `/interne/${HIDDEN_TESLA_CALC_SLUG}`;

export function isHiddenInternalPath(pathname: string | undefined | null): boolean {
  if (!pathname) return false;
  const path = pathname.split("?")[0].split("#")[0];
  return /^\/((en|de|hu|pl)\/)?interne(\/|$)/.test(path);
}
