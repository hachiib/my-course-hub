import { deleteCookie, getCookies, setCookie } from "@std/http/cookie";

// Store a one-time flash message in a cookie
export function setFlash(headers: Headers, message: string): void {
  setCookie(headers, {
    name:     "flash",
    value:    encodeURIComponent(message),
    path:     "/",
    httpOnly: true,
    sameSite: "Lax",
  });
}

// Read and immediately clear the flash cookie (one-time use)
export function getFlash(requestHeaders: Headers, responseHeaders: Headers): string | null {
  const { flash } = getCookies(requestHeaders);
  if (flash) {
    deleteCookie(responseHeaders, "flash", { path: "/" });
    return decodeURIComponent(flash);
  }
  return null;
}
