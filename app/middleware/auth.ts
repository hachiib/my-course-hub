import { currentSession } from "../views/auth.ts";
import redirect from "../views/redirect.ts";
import type { RouteContext } from "../views/router.ts";

// Blocks the route if the user is NOT logged in → redirects to /login
export function requiresSession(ctx: RouteContext): Response | null {
  if (!currentSession(ctx.request.headers)) {
    const headers = new Headers();
    return redirect(headers, "/login");
  }
  return null; // logged in — continue to next handler
}

// Blocks the route if the user IS already logged in → redirects to /
// Used on /login so logged-in users can't see it
export function excludesSession(ctx: RouteContext): Response | null {
  if (currentSession(ctx.request.headers)) {
    const headers = new Headers();
    return redirect(headers, "/");
  }
  return null; // not logged in — continue to next handler
}
