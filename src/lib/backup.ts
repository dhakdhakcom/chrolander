import { sanitizeSettings, type Settings } from './settings.svelte';
import { isPanelColor } from './colors';
import type { Layout, Panel } from './types';
import { isAllowedUrl, isValidId, newId } from './url';

export interface Backup {
  app: 'chrolander';
  version: 1;
  exportedAt: string;
  layout: Layout;
  settings: Settings;
}

export function makeBackup(layout: Layout, settings: Settings): Backup {
  return { app: 'chrolander', version: 1, exportedAt: new Date().toISOString(), layout, settings };
}

export function downloadJson(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** Validate an imported file. Throws an Error with a user-facing message if it isn't usable. */
export function parseBackup(text: string): { layout: Layout; settings?: Settings } {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('That file isn’t valid JSON.');
  }
  const d = data as Partial<Backup>;
  if (!d || d.app !== 'chrolander' || !d.layout || !Array.isArray(d.layout.panels)) {
    throw new Error('That file isn’t a Chrolander export.');
  }
  const seen = new Set<string>();
  const uid = (id: unknown) => {
    let s = isValidId(id) ? id : newId();
    while (seen.has(s)) s = newId();
    seen.add(s);
    return s;
  };
  const panels = d.layout.panels.map((p): Panel => ({
    ...(isPanelColor(p?.color) ? { color: p.color } : {}),
    ...(p?.local === true ? { local: true } : {}),
    ...(p?.local !== true && Array.isArray(p?.devices) && p.devices.some(isValidId) ? { devices: p.devices.filter(isValidId) } : {}),
    id: uid(p?.id),
    title: String(p?.title ?? 'Panel').slice(0, 100) || 'Panel',
    collapsed: p?.collapsed === true,
    cards: (Array.isArray(p?.cards) ? p.cards : [])
      .filter((c) => c && typeof c.url === 'string' && isAllowedUrl(c.url))
      .map((c) => {
        const card: { id: string; url: string; name?: string } = { id: uid(c.id), url: c.url };
        if (typeof c.name === 'string' && c.name.trim()) card.name = c.name.trim().slice(0, 100);
        return card;
      }),
  }));
  return { layout: { panels }, settings: d.settings ? sanitizeSettings(d.settings) : undefined };
}
