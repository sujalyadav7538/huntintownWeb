export type AuthIntent = "post" | "respond";

/** Kept in history state so a crafted link cannot put arbitrary text on the login page. */
export interface AuthNavigationState {
  listingTitle?: string;
}

const RETURNING_KEY = "huntintown:returning";

/** Login URL that brings the visitor back to `next` once they are signed in. */
export function loginPath(next: string, intent?: AuthIntent): string {
  const params = new URLSearchParams({ next });
  if (intent) params.set("intent", intent);
  return `/login?${params}`;
}

/** Only same-site paths are honoured, so `next` cannot redirect elsewhere. */
export function nextPath(search: string, fallback = "/explore"): string {
  const next = new URLSearchParams(search).get("next");
  if (!next || !/^\/(?![/\\])/.test(next) || /^\/login\b/.test(next)) return fallback;
  return next;
}

export function readIntent(search: string): AuthIntent | null {
  const intent = new URLSearchParams(search).get("intent");
  return intent === "post" || intent === "respond" ? intent : null;
}

export function isReturningVisitor(): boolean {
  try {
    return localStorage.getItem(RETURNING_KEY) === "1";
  } catch {
    return false;
  }
}

export function rememberVisitor(): void {
  try {
    localStorage.setItem(RETURNING_KEY, "1");
  } catch {
    // Storage blocked: they simply see the first-visit wording again.
  }
}