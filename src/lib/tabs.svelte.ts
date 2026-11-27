export interface TabInfo {
  id: number;
  windowId: number;
  title: string;
  url: string;
  active: boolean;
}

export interface WindowGroup {
  windowId: number;
  current: boolean;
  tabs: TabInfo[];
}

const OWN_PAGES = [chrome.runtime.getURL(''), 'chrome://newtab', 'chrome://new-tab-page'];

function isOwnPage(url: string): boolean {
  return OWN_PAGES.some((p) => url.startsWith(p));
}

class TabsStore {
  groups = $state<WindowGroup[]>([]);
  #pending = 0;
  #currentWindowId = -1;

  async init(): Promise<void> {
    this.#currentWindowId = (await chrome.windows.getCurrent()).id ?? -1;
    await this.refresh();
    const schedule = () => this.schedule();
    chrome.tabs.onCreated.addListener(schedule);
    chrome.tabs.onRemoved.addListener(schedule);
    chrome.tabs.onMoved.addListener(schedule);
    chrome.tabs.onAttached.addListener(schedule);
    chrome.tabs.onDetached.addListener(schedule);
    chrome.tabs.onActivated.addListener(schedule);
    chrome.tabs.onUpdated.addListener((_id, info) => {
      if (info.title !== undefined || info.url !== undefined || info.status === 'complete') schedule();
    });
    chrome.windows.onRemoved.addListener(schedule);
  }

  /** Coalesce bursts of tab events into one query per frame. */
  schedule(): void {
    if (this.#pending) return;
    this.#pending = requestAnimationFrame(() => {
      this.#pending = 0;
      void this.refresh();
    });
  }

  async refresh(): Promise<void> {
    const tabs = await chrome.tabs.query({});
    const byWindow = new Map<number, TabInfo[]>();
    for (const t of tabs) {
      const url = t.url || t.pendingUrl || '';
      if (t.id === undefined || !url || isOwnPage(url)) continue;
      const list = byWindow.get(t.windowId) ?? [];
      list.push({ id: t.id, windowId: t.windowId, title: t.title || url, url, active: t.active });
      byWindow.set(t.windowId, list);
    }
    this.groups = [...byWindow.entries()]
      .map(([windowId, list]) => ({ windowId, current: windowId === this.#currentWindowId, tabs: list }))
      .sort((a, b) => Number(b.current) - Number(a.current));
  }

  async focus(tab: TabInfo): Promise<void> {
    await chrome.tabs.update(tab.id, { active: true });
    await chrome.windows.update(tab.windowId, { focused: true });
  }

  async close(tab: TabInfo): Promise<void> {
    await chrome.tabs.remove(tab.id);
  }
}

export const tabsStore = new TabsStore();
