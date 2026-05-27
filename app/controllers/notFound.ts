import render from "../views/render.ts";
import type { RouteContext } from "../views/router.ts";

export function notFoundController(ctx: RouteContext): Response {
  return render(() => `
    <div class="container" style="padding:4rem 1rem;text-align:center">
      <h1>404 — Page Not Found</h1>
      <p>The requested resource does not exist.</p>
      <a href="/" class="btn btn-primary" style="margin-top:1rem">Go Home</a>
    </div>
  `, {}, ctx.request, 404);
}
