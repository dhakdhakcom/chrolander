/** Normalise a URL for duplicate checks and "already saved" markers. */
export function normalizeUrl(raw: string): string {
  try {
    const u = new URL(raw);
    u.hash = '';
    let s = u.toString();
    if (u.pathname === '/' && !u.search) s = s.replace(/\/$/, '');
    return s;
  } catch {
    return raw.trim();
  }
}

export function hostname(raw: string): string {
  try {
    return new URL(raw).hostname.replace(/^www\./, '');
  } catch {
    return raw;
  }
}

/** Chrome's built-in favicon service (needs the "favicon" permission, no network). */
export function faviconUrl(pageUrl: string, size = 32): string {
  const u = new URL(chrome.runtime.getURL('/_favicon/'));
  u.searchParams.set('pageUrl', pageUrl);
  u.searchParams.set('size', String(size));
  return u.toString();
}

export function newId(): string {
  // Short ids keep the synced layout compact.
  return Math.random().toString(36).slice(2, 10);
}

/**
 * Turn what the user typed or pasted into a URL, or null if it doesn't look like one.
 * Bare hosts ("example.com", "localhost:3000") get https:// (http:// for localhost).
 */
export function parseUserUrl(input: string): string | null {
  const s = input.trim();
  if (!s || /\s/.test(s)) return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(s) && !/^[^:/]+:\d+(\/|$)/.test(s)) {
    try {
      const u = new URL(s);
      if (['http:', 'https:', 'ftp:', 'file:', 'chrome:', 'chrome-extension:'].includes(u.protocol)) return u.toString();
    } catch {
      /* fall through */
    }
    return null;
  }
  const local = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?(\/|$)/i.test(s);
  if (!local && !/^[^/]+\.[a-z]{2,}(:\d+)?(\/|$|\?|#)/i.test(s)) return null;
  try {
    return new URL((local ? 'http://' : 'https://') + s).toString();
  } catch {
    return null;
  }
}
