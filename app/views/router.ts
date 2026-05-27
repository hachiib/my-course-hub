// The Router chains middleware and controllers together for each route.
// Each handler receives a RouteContext and either:
//   - returns a Response  → chain stops, that Response is sent
//   - returns null        → passes to the next handler in the chain

export interface RouteContext {
  request:   Request;
  params:    Record<string, string>;
  formData?: FormData;
  errors?:   Record<string, string>;
  validated?: Record<string, string>;
  isValid?:  boolean;
}

type AnyHandler = (ctx: RouteContext) =>
  Response | null | undefined | Promise<Response | null | undefined>;

interface Route {
  method:   string;
  pattern:  URLPattern;
  handlers: AnyHandler[];
}

export class Router {
  private globalMiddleware: AnyHandler[] = [];
  private routes: Route[] = [];

  // Runs on every request before route matching
  use(middleware: AnyHandler): void {
    this.globalMiddleware.push(middleware);
  }

  get(pathname: string, ...handlers: AnyHandler[]): void {
    this.routes.push({ method: "GET", pattern: new URLPattern({ pathname }), handlers });
  }

  post(pathname: string, ...handlers: AnyHandler[]): void {
    this.routes.push({ method: "POST", pattern: new URLPattern({ pathname }), handlers });
  }

  async handle({ request }: { request: Request }): Promise<Response | null> {
    const ctx: RouteContext = { request, params: {} };
    const url = new URL(request.url);

    // Global middleware (e.g. logging)
    for (const mw of this.globalMiddleware) {
      const res = await mw(ctx);
      if (res != null) return res;
    }

    // Route matching — first match wins
    for (const route of this.routes) {
      if (route.method !== request.method) continue;

      const match = route.pattern.exec(url.href);
      if (!match) continue;

      ctx.params = (match.pathname.groups ?? {}) as Record<string, string>;

      // Middleware chain: Response = stop and send it; null = pass to the next handler
      for (const handler of route.handlers) {
        const res = await handler(ctx);
        if (res != null) return res;
      }
    }

    return null; // no route matched — caller handles 404
  }
}
