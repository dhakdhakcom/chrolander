import { isPanelColor } from './colors';
import type { Card, Layout, Panel } from './types';
import { isValidId, newId } from './url';

/*
 * Synced layout format (chrome.storage.sync, ~100 KB total, 8 KB per item):
 *   o        -> string[]                     order of the synced panels
 *   p:<id>   -> { t, c?, r?, v?, k: [id, url, name?][] }   one panel per key
 * `v` lists the device ids a section is shown on (absent = all devices).
 * Short keys keep a few hundred cards inside the quota.
 *
 * "This device only" panels live in chrome.storage.local under one key:
 *   L        -> { a: string[], p: { [id]: CompactPanel } }
 * where `a` is the full panel order on this device (synced and local ids), so local
 * panels keep their place among the synced ones.
 */
type CompactCard = [id: string, url: string, name?: string];
interface CompactPanel {
  t: string;
  c?: 1;
  /** Colour key. */
  r?: string;
  /** Device ids this section is shown on. */
  v?: string[];
  k: CompactCard[];
}
interface LocalData {
  a: string[];
  p: Record<string, CompactPanel>;
}

const ORDER_KEY = 'o';
const PANEL_PREFIX = 'p:';
const LOCAL_KEY = 'L';

function toCompact(p: Panel): CompactPanel {
  const out: CompactPanel = {
    t: p.title,
    k: p.cards.map((c) => (c.name ? [c.id, c.url, c.name] : [c.id, c.url])),
  };
  if (p.collapsed) out.c = 1;
  if (p.color) out.r = p.color;
  if (p.devices?.length && !p.local) out.v = p.devices;
  return out;
}

function fromCompact(id: string, cp: CompactPanel, local: boolean): Panel {
  const p: Panel = {
    id,
    title: cp.t,
    collapsed: cp.c === 1,
    cards: (cp.k ?? []).map(([cid, url, name]): Card => (name ? { id: cid, url, name } : { id: cid, url })),
  };
  if (isPanelColor(cp.r)) p.color = cp.r;
  if (local) p.local = true;
  else if (Array.isArray(cp.v)) {
    const v = cp.v.filter(isValidId);
    if (v.length) p.devices = v;
  }
  return p;
}

export function defaultLayout(): Layout {
  return { panels: [{ id: newId(), title: 'Favorites', collapsed: false, cards: [] }] };
}

/**
 * Merge the synced order with this device's order. Synced panels follow the synced order
 * (so reorders made elsewhere show up), local panels keep their slot, and synced panels
 * new to this device are placed after their synced predecessor.
 */
export function mergeOrder(synced: string[], device: string[] | undefined, localIds: Set<string>): string[] {
  const syncedSet = new Set(synced);
  const order = (device ?? []).filter((id) => syncedSet.has(id) || localIds.has(id));
  const seen = new Set(order);
  for (const id of localIds) if (!seen.has(id)) (order.push(id), seen.add(id));
  for (let i = 0; i < synced.length; i++) {
    const id = synced[i];
    if (seen.has(id)) continue;
    const prev = i > 0 ? order.indexOf(synced[i - 1]) : -1;
    order.splice(prev + 1, 0, id);
    seen.add(id);
  }
  // Fill the synced slots in synced order.
  let k = 0;
  return order.map((id) => (syncedSet.has(id) ? synced[k++] : id));
}

export async function loadLayout(): Promise<Layout | null> {
  const [all, loc] = await Promise.all([chrome.storage.sync.get(null), chrome.storage.local.get(LOCAL_KEY)]);
  const order = all[ORDER_KEY] as string[] | undefined;
  const local = loc[LOCAL_KEY] as LocalData | undefined;
  if (!order && !local) return null;
  const syncedOrder = (order ?? []).filter((id) => all[PANEL_PREFIX + id]);
  const localPanels = local?.p ?? {};
  const localIds = new Set(Object.keys(localPanels).filter((id) => !syncedOrder.includes(id)));
  const panels = mergeOrder(syncedOrder, local?.a, localIds).map((id) =>
    localIds.has(id)
      ? fromCompact(id, localPanels[id], true)
      : fromCompact(id, all[PANEL_PREFIX + id] as CompactPanel, false),
  );
  return { panels };
}

/** Last serialised state per key, so we only write what changed. */
let lastWritten = new Map<string, string>();

function serialise(layout: Layout): Map<string, string> {
  const next = new Map<string, string>();
  const synced = layout.panels.filter((p) => !p.local);
  const local = layout.panels.filter((p) => p.local);
  next.set(ORDER_KEY, JSON.stringify(synced.map((p) => p.id)));
  for (const p of synced) next.set(PANEL_PREFIX + p.id, JSON.stringify(toCompact(p)));
  const data: LocalData = {
    a: layout.panels.map((p) => p.id),
    p: Object.fromEntries(local.map((p) => [p.id, toCompact(p)])),
  };
  next.set(LOCAL_KEY, JSON.stringify(data));
  return next;
}

/** chrome.storage.sync.QUOTA_BYTES_PER_ITEM: key length plus JSON length, in bytes. */
const MAX_ITEM_BYTES = 8192;
const utf8 = new TextEncoder();

/** A synced section is over Chrome's per-item limit, so nothing was saved. */
export class SectionTooBigError extends Error {
  constructor(public panelTitle: string) {
    super('Section too big to sync');
  }
}

export async function saveLayout(layout: Layout): Promise<void> {
  const next = serialise(layout);
  // Check before writing: one oversized item makes Chrome reject the whole batch.
  for (const [k, v] of next) {
    if (k.startsWith(PANEL_PREFIX) && lastWritten.get(k) !== v && utf8.encode(k + v).length > MAX_ITEM_BYTES) {
      const id = k.slice(PANEL_PREFIX.length);
      throw new SectionTooBigError(layout.panels.find((p) => p.id === id)?.title ?? 'This section');
    }
  }
  const syncItems: Record<string, unknown> = {};
  let localItem: unknown;
  for (const [k, v] of next) {
    if (lastWritten.get(k) === v) continue;
    if (k === LOCAL_KEY) localItem = JSON.parse(v);
    else syncItems[k] = JSON.parse(v);
  }
  const removed = [...lastWritten.keys()].filter((k) => !next.has(k));

  const prev = lastWritten;
  lastWritten = next;
  try {
    // Additions first and removals last, so a panel moving between sync and local
    // storage is always stored somewhere, even if a write fails part way.
    if (Object.keys(syncItems).length) await chrome.storage.sync.set(syncItems);
    if (localItem !== undefined) await chrome.storage.local.set({ [LOCAL_KEY]: localItem });
    if (removed.length) await chrome.storage.sync.remove(removed);
  } catch (err) {
    lastWritten = prev; // so the next save retries the same keys
    throw err;
  }
}

/** Seed the change tracker after a load so the first save is a no-op diff. */
export function markSaved(layout: Layout): void {
  lastWritten = serialise(layout);
}

/** Call `cb` when the layout changes in another tab or on another machine. */
export function onLayoutChanged(cb: () => void): void {
  chrome.storage.onChanged.addListener((changes, area) => {
    const ours = (k: string) =>
      area === 'sync' ? k === ORDER_KEY || k.startsWith(PANEL_PREFIX) : area === 'local' && k === LOCAL_KEY;
    // Ignore echoes of our own writes.
    const external = Object.entries(changes).some(
      ([k, c]) => ours(k) && lastWritten.get(k) !== (c.newValue === undefined ? undefined : JSON.stringify(c.newValue)),
    );
    if (external) cb();
  });
}
