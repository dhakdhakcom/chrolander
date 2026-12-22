/**
 * A one-time "Enjoying Chrolander? Rate it" link.
 *
 * It appears only right after the user saves a shortcut (a success moment), and only once
 * they have saved 10 shortcuts or have used Chrolander for 7 days. Never on the first day.
 * Once shown it never comes back, on any computer. Nothing leaves the browser: the
 * counters live in chrome.storage.local under `R`, and a synced `r` = 1 marks it as done.
 */
interface ReviewState {
  /** First time this version ran on this computer (ms since epoch). */
  f: number;
  /** Shortcuts saved since then (plus any that existed when counting began). */
  n: number;
  /** 1 once the link has been shown. */
  d?: 1;
}

const LOCAL_KEY = 'R';
const SYNC_KEY = 'r';
const DAY_MS = 24 * 60 * 60 * 1000;
const MIN_CARDS = 10;
const MIN_DAYS = 7;
/** Let the "added" highlight and toast land before the link shows. */
const SHOW_DELAY_MS = 1500;

function isState(v: unknown): v is ReviewState {
  const r = v as ReviewState;
  return !!r && typeof r === 'object' && Number.isFinite(r.f) && Number.isFinite(r.n);
}

/** The Chrome Web Store reviews page for this extension. */
export function reviewUrl(): string {
  return `https://chromewebstore.google.com/detail/${chrome.runtime.id}/reviews`;
}

class ReviewStore {
  visible = $state(false);
  #s: ReviewState | null = null;

  /** `existingCards`: shortcuts already saved, so people upgrading start with their count. */
  async init(existingCards: number): Promise<void> {
    const [loc, syn] = await Promise.all([chrome.storage.local.get(LOCAL_KEY), chrome.storage.sync.get(SYNC_KEY)]);
    const saved = loc[LOCAL_KEY];
    if (isState(saved)) {
      this.#s = saved;
      if (syn[SYNC_KEY] === 1) this.#s.d = 1;
      return;
    }
    this.#s = { f: Date.now(), n: existingCards };
    if (syn[SYNC_KEY] === 1) this.#s.d = 1;
    this.#write();
  }

  /** Call after shortcuts were saved. Shows the link when it is due. */
  noteSaved(count: number): void {
    const s = this.#s;
    if (!s || s.d || count <= 0) return;
    s.n += count;
    const age = Date.now() - s.f;
    if (age >= DAY_MS && (s.n >= MIN_CARDS || age >= MIN_DAYS * DAY_MS)) {
      s.d = 1;
      void chrome.storage.sync.set({ [SYNC_KEY]: 1 }).catch(() => {});
      window.setTimeout(() => (this.visible = true), SHOW_DELAY_MS);
    }
    this.#write();
  }

  dismiss(): void {
    this.visible = false;
  }

  #write(): void {
    if (this.#s) void chrome.storage.local.set({ [LOCAL_KEY]: { ...this.#s } }).catch(() => {});
  }
}

export const reviewStore = new ReviewStore();
