/** User settings, synced under key `s` in chrome.storage.sync. */
export interface Settings {
  theme: 'system' | 'light' | 'dark';
  density: 'compact' | 'comfortable';
  /** Panel columns: 1, or a 2–4 column grid. */
  columns: 1 | 2 | 3 | 4;
  openIn: 'foreground' | 'background';
  showTabs: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  density: 'comfortable',
  columns: 1,
  openIn: 'foreground',
  showTabs: true,
};

const KEY = 's';
const THEME_CACHE = 'chrolander-theme';

export function sanitizeSettings(raw: unknown): Settings {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<Settings>;
  const pick = <K extends keyof Settings>(k: K, ok: readonly Settings[K][]): Settings[K] =>
    ok.includes(r[k] as Settings[K]) ? (r[k] as Settings[K]) : DEFAULT_SETTINGS[k];
  return {
    theme: pick('theme', ['system', 'light', 'dark']),
    density: pick('density', ['compact', 'comfortable']),
    columns: pick('columns', [1, 2, 3, 4]),
    openIn: pick('openIn', ['foreground', 'background']),
    showTabs: typeof r.showTabs === 'boolean' ? r.showTabs : DEFAULT_SETTINGS.showTabs,
  };
}

const media = matchMedia('(prefers-color-scheme: dark)');

/** Apply the theme to <html>. Also cached in localStorage so the next page load paints right away. */
export function applyTheme(theme: Settings['theme']): void {
  const dark = theme === 'dark' || (theme === 'system' && media.matches);
  document.documentElement.classList.toggle('dark', dark);
  try {
    localStorage.setItem(THEME_CACHE, theme);
  } catch {
    /* storage unavailable: fine, we just lose the fast path */
  }
}

/** Synchronous best guess before chrome.storage answers, to avoid a flash of the wrong theme. */
export function applyCachedTheme(): void {
  let cached: Settings['theme'] = 'system';
  try {
    cached = sanitizeSettings({ theme: localStorage.getItem(THEME_CACHE) }).theme;
  } catch {
    /* ignore */
  }
  applyTheme(cached);
}

class SettingsStore {
  value = $state<Settings>({ ...DEFAULT_SETTINGS });

  async init(): Promise<void> {
    const got = await chrome.storage.sync.get(KEY);
    this.value = sanitizeSettings(got[KEY]);
    applyTheme(this.value.theme);
    media.addEventListener('change', () => applyTheme(this.value.theme));
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'sync' && changes[KEY]) {
        this.value = sanitizeSettings(changes[KEY].newValue);
        applyTheme(this.value.theme);
      }
    });
  }

  update(patch: Partial<Settings>): void {
    this.value = sanitizeSettings({ ...this.value, ...patch });
    applyTheme(this.value.theme);
    void chrome.storage.sync.set({ [KEY]: $state.snapshot(this.value) });
  }
}

export const settingsStore = new SettingsStore();
