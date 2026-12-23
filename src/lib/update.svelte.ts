import { layoutStore } from './layout.svelte';
import { hasOwnPageTabs, noteOpenTabs } from './restore';

/**
 * Chrome installs an extension update only while none of its pages are open, or when Chrome
 * restarts. A new tab page is nearly always open, so Chrolander applies the update itself:
 * quietly once every Chrolander tab has been out of sight for a while, or when the user clicks
 * "Update ready".
 */

/** chrome.storage.session, so new tabs opened later know too. Chrome clears it on update. */
const READY_KEY = 'u';
const QUIET_MS = 30_000;

/** Something typed or open in a Chrolander tab that a reload would lose. */
function inUse(view: Window): boolean {
  const doc = view.document;
  if (doc.querySelector('dialog[open], :popover-open')) return true;
  // In Settings, device names are always filled in, so only the feedback message counts. On the
  // new tab page it is the search box and section renaming; closed dialogs keep old text.
  const fields = view.location.pathname === '/settings.html' ? 'textarea' : 'input';
  return [...doc.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(fields)].some(
    (f) => !f.closest('dialog') && f.value.trim(),
  );
}

class UpdateStore {
  ready = $state(false);
  #timer = 0;

  async init(): Promise<void> {
    chrome.runtime.onUpdateAvailable.addListener(({ version }) => {
      void chrome.storage.session.set({ [READY_KEY]: version });
      this.#setReady();
    });
    if ((await chrome.storage.session.get(READY_KEY))[READY_KEY]) this.#setReady();
  }

  /** The user clicked "Update ready". */
  async applyNow(): Promise<void> {
    if (chrome.extension.getViews().some((v) => v !== window && inUse(v))) {
      layoutStore.showToast('Finish what you are typing in your other Chrolander tabs, then update');
      return;
    }
    await this.#apply();
  }

  #setReady(): void {
    if (this.ready) return;
    this.ready = true;
    document.addEventListener('visibilitychange', () => this.#arm());
    this.#arm();
  }

  /** Try again each time this tab goes out of sight. */
  #arm(): void {
    window.clearTimeout(this.#timer);
    if (document.hidden) this.#timer = window.setTimeout(() => void this.#applyQuietly(), QUIET_MS);
  }

  async #applyQuietly(): Promise<void> {
    if (await hasOwnPageTabs()) return;
    if (chrome.extension.getViews().some((v) => !v.document.hidden || inUse(v))) return;
    await this.#apply();
  }

  async #apply(): Promise<void> {
    // The lock is never released, so when several tabs get here only one reloads.
    await navigator.locks.request('update', { ifAvailable: true }, async (lock) => {
      if (!lock) return;
      await noteOpenTabs();
      chrome.runtime.reload();
      await new Promise(() => {});
    });
  }
}

export const updateStore = new UpdateStore();
