import { setFlash } from "./flash.ts";

// Returns a 303 redirect response — optionally sets a flash message cookie
export default function redirect(headers: Headers, location: string, flash?: string): Response {
  if (flash) setFlash(headers, flash);
  headers.set("location", location);
  return new Response(null, { headers, status: 303 });
}
