import type { RouteContext } from "../views/router.ts";

// Logs every incoming request to the terminal
export function withLogs(ctx: RouteContext): null {
  const url = new URL(ctx.request.url);
  console.log(`\n${ctx.request.method} ${url.pathname}${url.search}`);
  return null;
}
