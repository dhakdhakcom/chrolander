import { fetchMeta, hasSiteAccess, requestSiteAccess, TransientFetchError } from './fetchMeta';
import { normalizeUrl } from './url';

/** Per-machine card details, cached in chrome.storage.local under `m:<normalised url>`. */
export interface CardMeta {
  title?: string;
  description?: string;
  /** When the details were last fetched from the site (ms since epoch). */
  fetchedAt?: number;
  /** After a failure that may pass (offline, timeout), don't try again before this time. 0 = no wait. */
  retryAfter?: number;
}

const PREFIX = 'm:';
/** Local flag: the user said "Not now" to site access. */
const DECLINED_KEY = 'siteAccessDeclined';
const CONCURRENCY = 3;
const RETRY_MS = 60 * 60 * 1000;

class MetaStore {
  byUrl = $state<Record<string, CardMeta>>({});
  /** null until checked. */
  siteAccess = $state<boolean | null>(null);
  declined = $state(false);
  /** Normalised URLs currently being fetched. */
  loading = $state<Record<string, true>>({});

  #queue: { url: string; force: boolean }[] = [];
  #running = 0;

  async init(): Promise<void> {
    const all = await chrome.storage.local.get(null);
    const out: Record<string, CardMeta> = {};
    for (const [k, v] of Object.entries(all)) if (k.startsWith(PREFIX)) out[k.slice(PREFIX.length)] = v as CardMeta;
    this.byUrl = out;
    this.declined = all[DECLINED_KEY] === true;
    this.siteAccess = await hasSiteAccess();
    chrome.permissions.onAdded.addListener(async () => (this.siteAccess = await hasSiteAccess()));
    chrome.permissions.onRemoved.addListener(async () => (this.siteAccess = await hasSiteAccess()));
  }

  get(url: string): CardMeta | undefined {
    return this.byUrl[normalizeUrl(url)];
  }

  isLoading(url: string): boolean {
    return !!this.loading[normalizeUrl(url)];
  }

  /** Merge details for a URL. With onlyIfMissing, an existing title is kept. */
  set(url: string, meta: CardMeta, { onlyIfMissing = false } = {}): void {
    const key = normalizeUrl(url);
    const prev = this.byUrl[key];
    if (onlyIfMissing && prev?.title) return;
    const next: CardMeta = { ...prev };
    for (const [k, v] of Object.entries(meta)) if (v !== undefined) (next as Record<string, unknown>)[k] = v;
    this.byUrl[key] = next;
    void chrome.storage.local.set({ [PREFIX + key]: $state.snapshot(next) });
  }

  /** Ask for site access. Call only from a click or key press. */
  async requestAccess(): Promise<boolean> {
    const ok = await requestSiteAccess();
    this.siteAccess = ok;
    if (ok) this.setDeclined(false);
    return ok;
  }

  setDeclined(v: boolean): void {
    this.declined = v;
    void chrome.storage.local.set({ [DECLINED_KEY]: v });
  }

  /** Queue a fetch. Without `force`, URLs fetched before are skipped. */
  fetch(url: string, force = false): void {
    if (!this.siteAccess) return;
    const key = normalizeUrl(url);
    const known = this.byUrl[key];
    // Versions before 0.10 stored every failure as an empty result: give those one more try.
    const oldFailure = !!known?.fetchedAt && !known.title && !known.description && known.retryAfter === undefined;
    const done = !!known?.fetchedAt && !oldFailure;
    if (this.loading[key] || (!force && (done || (known?.retryAfter ?? 0) > Date.now()))) return;
    if (this.#queue.some((q) => normalizeUrl(q.url) === key)) return;
    this.#queue.push({ url, force });
    this.loading[key] = true;
    this.#pump();
  }

  /** Fetch every URL that has never been fetched (after access is granted, or on another machine). */
  fetchMissing(urls: string[]): void {
    for (const u of urls) this.fetch(u);
  }

  #pump(): void {
    while (this.#running < CONCURRENCY && this.#queue.length) {
      const { url } = this.#queue.shift()!;
      this.#running++;
      void fetchMeta(url)
        .then(
          // Remember a permanent failure too, so we don't retry on every new tab.
          (meta) => this.set(url, { ...(meta ?? { fetchedAt: Date.now() }), retryAfter: 0 }),
          (err) => {
            // Offline, timeout or server error: try again on a new tab in an hour.
            if (err instanceof TransientFetchError) this.set(url, { retryAfter: Date.now() + RETRY_MS });
          },
        )
        .finally(() => {
          delete this.loading[normalizeUrl(url)];
          this.#running--;
          this.#pump();
        });
    }
  }
}

export const metaStore = new MetaStore();
