import type { Layout } from './types';
import { newId } from './url';

/*
 * Automatic local snapshots of the layout, kept in chrome.storage.local (never synced), so a
 * sync mishap, a bad import or a slip can be undone from Settings > Backup even days later.
 *   S -> Snapshot[]   newest first, at most MAX_SNAPSHOTS
 * One "daily" snapshot is taken when a Chrolander page opens and the newest is a day old,
 * and one before each import, restore or bookmark import.
 */
export type SnapshotReason = 'daily' | 'import' | 'restore' | 'bookmarks';

export interface Snapshot {
  id: string;
  /** When it was taken (ms since epoch). */
  at: number;
  reason: SnapshotReason;
  layout: Layout;
}

const KEY = 'S';
export const MAX_SNAPSHOTS = 10;
const DAY_MS = 24 * 60 * 60 * 1000;

export const REASON_LABELS: Record<SnapshotReason, string> = {
  daily: 'Daily',
  import: 'Before import',
  restore: 'Before restore',
  bookmarks: 'Before bookmark import',
};

export async function listSnapshots(): Promise<Snapshot[]> {
  const got = await chrome.storage.local.get(KEY);
  const list = got[KEY];
  return Array.isArray(list) ? (list as Snapshot[]).filter((s) => s && Array.isArray(s.layout?.panels)) : [];
}

function cardCount(l: Layout): number {
  return l.panels.reduce((n, p) => n + p.cards.length, 0);
}

/**
 * Save a snapshot of `layout`. A daily one is skipped when the newest snapshot is less than
 * a day old. Empty layouts and exact repeats of the newest snapshot are never stored.
 */
export async function takeSnapshot(layout: Layout, reason: SnapshotReason, now = Date.now()): Promise<boolean> {
  if (!cardCount(layout)) return false;
  const list = await listSnapshots();
  const newest = list[0];
  if (reason === 'daily' && newest && now - newest.at < DAY_MS) return false;
  if (newest && JSON.stringify(newest.layout) === JSON.stringify(layout)) return false;
  const next = [{ id: newId(), at: now, reason, layout }, ...list].slice(0, MAX_SNAPSHOTS);
  await chrome.storage.local.set({ [KEY]: next });
  return true;
}

export function describeSnapshot(s: Snapshot): string {
  const n = cardCount(s.layout);
  const p = s.layout.panels.length;
  return `${p} section${p === 1 ? '' : 's'}, ${n} shortcut${n === 1 ? '' : 's'}`;
}
