/**
 * Where to send someone once they are signed in.
 *
 * Opening a console page while signed out remembers that page and goes to
 * `/signin`. After sign-in — which may have gone through an e-mailed link that
 * opened a new tab — the person is taken there. Only paths inside the console
 * are ever followed (`safePath`).
 */
import { safePath } from "./routes";

const KEY = "rebound-admin-next";

/** Remember where to come back to after signing in. */
export function rememberNext(path: string | null | undefined): void {
  if (typeof window === "undefined") return;
  const safe = safePath(path);
  try {
    if (safe === null) window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY, safe);
  } catch {
    /* private mode: sign-in still works, it just lands on the first page */
  }
}

/** The place to go after signing in (and forget it). */
export function takeNext(): string {
  if (typeof window === "undefined") return "/";
  try {
    const stored = safePath(window.localStorage.getItem(KEY));
    window.localStorage.removeItem(KEY);
    return stored ?? "/";
  } catch {
    return "/";
  }
}
