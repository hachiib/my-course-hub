import { findAdminByCredentials } from "../models/admin.ts";
import { loginView, createSession, deleteSession } from "../views/auth.ts";
import redirect from "../views/redirect.ts";
import render from "../views/render.ts";
import type { RouteContext } from "../views/router.ts";

export function showLoginController(ctx: RouteContext): Response {
  return render(loginView, {}, ctx.request);
}

export async function processLoginController(ctx: RouteContext): Promise<Response> {
  const formData = await ctx.request.formData();
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  // Hashes the submitted password and compares — plain text is never stored in the DB
  const admin = await findAdminByCredentials(username, password);

  if (!admin) {
    // Re-render the login form with the error message — no redirect
    return render(loginView, { error: "Invalid username or password." }, ctx.request);
  }

  // Credentials valid: create session → set cookie → redirect to admin dashboard
  const headers = new Headers();
  createSession(headers, admin.username);
  return redirect(headers, "/admin", `Welcome back, ${admin.username}!`);
}

export function logoutController(ctx: RouteContext): Response {
  const headers = new Headers();
  deleteSession(ctx.request.headers, headers);
  return redirect(headers, "/", "You have been logged out.");
}
