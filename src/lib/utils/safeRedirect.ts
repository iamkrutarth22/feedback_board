// Turns an untrusted "where to go after login" value into a path that is
// guaranteed to stay on this site. Anything suspicious becomes the fallback.
export function safeRedirectPath(next: unknown, fallback = "/"): string {
  if (typeof next !== "string") return fallback; // missing, or repeated (array)

  // Must be a path on this site: one leading slash, not "//host" (which
  // browsers read as another site) and no backslashes (some browsers treat
  // "/\host" like "//host").
  if (!next.startsWith("/") || next.startsWith("//") || next.includes("\\")) {
    return fallback;
  }
  // Tabs and newlines are stripped by browsers, so "/\t/evil.com" would turn
  // into "//evil.com". Reject all control characters.
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f]/.test(next)) return fallback;

  try {
    // Resolve against a dummy origin and confirm we did not leave it.
    const url = new URL(next, "http://localhost");
    if (url.origin !== "http://localhost") return fallback;

    const path = url.pathname + url.search + url.hash;
    // Avoid redirect loops back into the auth pages.
    if (
      url.pathname.startsWith("/login") ||
      url.pathname.startsWith("/signup")
    ) {
      return fallback;
    }
    return path;
  } catch {
    return fallback;
  }
}
