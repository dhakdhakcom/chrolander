import type { CardMeta } from './meta.svelte';

const MAX_BYTES = 512 * 1024;
const TIMEOUT_MS = 8000;
const MAX_DESC = 200;

export const ALL_SITES: chrome.permissions.Permissions = { origins: ['<all_urls>'] };

export function hasSiteAccess(): Promise<boolean> {
  return chrome.permissions.contains(ALL_SITES);
}

/** Must be called from a user gesture (click, Enter key). */
export function requestSiteAccess(): Promise<boolean> {
  return chrome.permissions.request(ALL_SITES).catch(() => false);
}

function clean(s: string | null | undefined, max = 300): string | undefined {
  const t = s?.replace(/\s+/g, ' ').trim();
  if (!t) return undefined;
  return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t;
}

/** Read at most MAX_BYTES of the body: titles and meta tags live in <head>. */
async function readHead(res: Response): Promise<string> {
  const charset = /charset=([^;]+)/i.exec(res.headers.get('content-type') ?? '')?.[1]?.trim() || 'utf-8';
  let decoder: TextDecoder;
  try {
    decoder = new TextDecoder(charset);
  } catch {
    decoder = new TextDecoder();
  }
  const reader = res.body?.getReader();
  if (!reader) return '';
  let html = '';
  let bytes = 0;
  while (bytes < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    html += decoder.decode(value, { stream: true });
    if (/<\/head>|<body[\s>]/i.test(html)) break;
  }
  void reader.cancel().catch(() => {});
  return html;
}

/**
 * Parse title and description from page HTML without running the page's scripts.
 * Uses a <template>, not DOMParser: Chrome 159 crashes the tab when DOMParser meets
 * <meta name="application-title"> (Document::UpdateApplicationTitle uses the frame,
 * which a parsed document doesn't have).
 */
export function parseMeta(html: string): Pick<CardMeta, 'title' | 'description'> {
  const template = document.createElement('template');
  template.innerHTML = html;
  const page = template.content;
  const meta = (sel: string) => page.querySelector<HTMLMetaElement>(`meta[${sel}]`)?.content;
  return {
    title: clean(meta('property="og:title"') || meta('name="twitter:title"') || page.querySelector('title:not(svg *)')?.textContent, 120),
    description: clean(
      meta('name="description"') || meta('property="og:description"') || meta('name="twitter:description"'),
      MAX_DESC,
    ),
  };
}

/** The fetch failed for a reason that may pass (offline, timeout, server error): try again later. */
export class TransientFetchError extends Error {}

/**
 * Fetch a page's title and description. Returns null when the page can't be read
 * for good (not HTML, 4xx, not http). Throws TransientFetchError when it may work later.
 */
export async function fetchMeta(url: string): Promise<CardMeta | null> {
  if (!/^https?:/i.test(url)) return null;
  let res: Response;
  try {
    res = await fetch(url, {
      credentials: 'omit',
      redirect: 'follow',
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.5' },
    });
  } catch {
    throw new TransientFetchError('Network error or timeout');
  }
  if (res.status >= 500 || res.status === 429 || res.status === 408) throw new TransientFetchError(`HTTP ${res.status}`);
  if (!res.ok || !/html/i.test(res.headers.get('content-type') ?? 'text/html')) return null;
  try {
    const { title, description } = parseMeta(await readHead(res));
    return { title, description, fetchedAt: Date.now() };
  } catch {
    throw new TransientFetchError('Body read failed');
  }
}
