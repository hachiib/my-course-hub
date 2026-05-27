import { deleteCookie, getCookies, setCookie } from "@std/http/cookie";
import { escape } from "./validation.ts";

export interface Session {
  username: string;
}

// In-memory session store: sessionId → session data.
// Trade-off: fast and simple, but sessions are lost on server restart.
// Production apps would persist this in a database or Redis.
const sessionStore = new Map<string, Session>();

export function createSession(headers: Headers, username: string): void {
  const sessionId = crypto.randomUUID(); // unguessable random ID
  sessionStore.set(sessionId, { username });
  setCookie(headers, {
    name:     "session_id",
    value:    sessionId,
    path:     "/",
    httpOnly: true,  // JS in the browser cannot read this cookie — blocks XSS token theft
    sameSite: "Lax", // cookie not sent on cross-site requests — blocks CSRF attacks
  });
}

// Reads the session_id cookie and looks it up in the store — one fast Map lookup, no DB query
export function currentSession(requestHeaders: Headers): Session | null {
  const { session_id } = getCookies(requestHeaders);
  if (!session_id) return null;
  return sessionStore.get(session_id) ?? null;
}

export function deleteSession(requestHeaders: Headers, responseHeaders: Headers): void {
  const { session_id } = getCookies(requestHeaders);
  if (session_id) {
    sessionStore.delete(session_id);
    deleteCookie(responseHeaders, "session_id", { path: "/" });
  }
}

// HTML view: login form content (no layout wrapper — render() adds that)
export function loginView(data: { error?: string }): string {
  return `
    <div class="container">
      <div class="auth-box">
        <h1>Admin Login</h1>
        <p class="auth-subtitle">Access the programme management dashboard.</p>

        <form action="/login" method="POST" class="auth-form" novalidate>
          <div class="form-group">
            <label for="username">Username</label>
            <input type="text" id="username" name="username"
              autocomplete="username" required>
          </div>
          <div class="form-group">
            <label for="password">Password</label>
            <input type="password" id="password" name="password"
              autocomplete="current-password" required>
          </div>

          ${data.error
            ? `<p class="error-msg" role="alert">${escape(data.error)}</p>`
            : ""}

          <button type="submit" class="btn btn-primary btn-full">Login</button>
        </form>
      </div>
    </div>
  `;
}
