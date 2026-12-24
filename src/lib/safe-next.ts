/**
 * Where to go after logging in. Only pages on this website are allowed:
 * browsers read "//evil.com", "/\evil.com" and "/<tab>/evil.com" as other
 * websites, so checking for a leading slash is not enough.
 */
export function safeNext(next: unknown, fallback = "/account"): string {
  if (typeof next !== "string" || !next.startsWith("/") || /[\\\u0000-\u001f\u007f]/.test(next)) return fallback;
  try {
    const base = "https://shop.invalid";
    const url = new URL(next, base);
    return url.origin === base && !url.pathname.startsWith("//") ? url.pathname + url.search + url.hash : fallback;
  } catch {
    return fallback;
  }
}
