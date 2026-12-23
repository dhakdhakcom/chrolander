/**
 * Applying an update reloads the extension. Chrome then swaps every open Chrolander new tab for
 * its own default page and closes other Chrolander tabs. So the page that applies the update
 * first notes those tabs in chrome.storage.local (key `U`), and the service worker of the new
 * version (src/background.ts) puts them back.
 */
const KEY = 'U';
const NEW_TAB = 'chrome://newtab/';
/** Ignore a note this old: the tabs it names are no longer the ones on screen. */
const MAX_AGE_MS = 60_000;

interface Note {
  /** When it was written (ms since epoch). */
  t: number;
  /** Ids of new tabs to point back at Chrolander. */
  n: number[];
  /** Other Chrolander tabs, such as Settings, to open again. */
  p: { url: string; windowId: number; index: number; active: boolean }[];
}

const isOwnPage = (tab: chrome.tabs.Tab) => !!tab.url?.startsWith(chrome.runtime.getURL(''));

/** Whether some Chrolander tab would be closed, not just swapped, by a reload. */
export async function hasOwnPageTabs(): Promise<boolean> {
  return (await chrome.tabs.query({})).some(isOwnPage);
}

export async function noteOpenTabs(): Promise<void> {
  const tabs = await chrome.tabs.query({});
  const note: Note = {
    t: Date.now(),
    n: tabs.filter((t) => t.url === NEW_TAB && t.id !== undefined).map((t) => t.id!),
    p: tabs.filter(isOwnPage).map((t) => ({ url: t.url!, windowId: t.windowId, index: t.index, active: t.active })),
  };
  await chrome.storage.local.set({ [KEY]: note });
}

export async function restoreTabs(): Promise<void> {
  const note = (await chrome.storage.local.get(KEY))[KEY] as Note | undefined;
  if (!note) return;
  await chrome.storage.local.remove(KEY);
  if (Date.now() - note.t > MAX_AGE_MS) return;
  await Promise.allSettled([
    ...note.n.map(async (id) => {
      // Leave the tab alone if it has moved on to a website in the meantime.
      // Not tabs.reload(): that reloads Chrome's page instead of asking for the new tab page again.
      if ((await chrome.tabs.get(id)).url === NEW_TAB) await chrome.tabs.update(id, { url: NEW_TAB });
    }),
    ...note.p.map((tab) => chrome.tabs.create(tab)),
  ]);
}
