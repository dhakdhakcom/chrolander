import type { Card, Panel } from './types';
import { newId } from './url';

/*
 * Trash, kept on this device only (chrome.storage.local key `T`, newest first):
 *   T -> TrashEntry[]
 * Deleted cards remember their section and neighbours, deleted sections their position,
 * so a restore puts them back where they were. Entries older than PURGE_DAYS are removed.
 */
export const PURGE_DAYS = 30;
const KEY = 'T';
const MAX_ENTRIES = 1000;
const DAY = 86_400_000;

/** Where a card was, enough to rebuild its section if that is gone too. */
export interface CardOrigin {
  panelId: string;
  panelTitle: string;
  panelColor?: string;
  panelLocal?: boolean;
  /** Index of the section in the layout, and of the card in the section. */
  panelIndex: number;
  index: number;
  /** Neighbouring card ids, used first so a restore survives later reorders. */
  prevId?: string;
  nextId?: string;
}

export interface PanelOrigin {
  index: number;
  /** Neighbouring section ids. */
  prevId?: string;
  nextId?: string;
}

export type TrashEntry =
  | { id: string; deletedAt: number; kind: 'card'; card: Card; from: CardOrigin }
  | { id: string; deletedAt: number; kind: 'panel'; panel: Panel; from: PanelOrigin };

export type NewTrashEntry =
  | { kind: 'card'; card: Card; from: CardOrigin }
  | { kind: 'panel'; panel: Panel; from: PanelOrigin };

function sanitize(raw: unknown): TrashEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (e): e is TrashEntry =>
      !!e &&
      typeof e === 'object' &&
      typeof e.id === 'string' &&
      typeof e.deletedAt === 'number' &&
      ((e.kind === 'card' && e.card && typeof e.card.url === 'string' && e.from) ||
        (e.kind === 'panel' && e.panel && Array.isArray(e.panel.cards) && e.from)),
  );
}

/** Start of the local day, used for grouping. */
export function dayStart(t: number): number {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function dayLabel(start: number, now = Date.now()): string {
  const today = dayStart(now);
  if (start === today) return 'Today';
  if (start === dayStart(today - DAY / 2)) return 'Yesterday';
  const d = new Date(start);
  const sameYear = d.getFullYear() === new Date(now).getFullYear();
  return d.toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    ...(sameYear ? {} : { year: 'numeric' }),
  });
}

class TrashStore {
  entries = $state<TrashEntry[]>([]);
  open = $state(false);
  #lastWritten = '';

  /** Entries grouped by local day, newest day first. */
  groups = $derived.by(() => {
    const out: { day: number; label: string; items: TrashEntry[] }[] = [];
    for (const e of this.entries) {
      const day = dayStart(e.deletedAt);
      let g = out[out.length - 1];
      if (!g || g.day !== day) out.push((g = { day, label: dayLabel(day), items: [] }));
      g.items.push(e);
    }
    return out;
  });

  async init(): Promise<void> {
    const got = await chrome.storage.local.get(KEY);
    this.#set(sanitize(got[KEY]));
    if (this.#purge()) this.#save();
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local' || !changes[KEY]) return;
      const v = changes[KEY].newValue;
      if (JSON.stringify(v ?? []) === this.#lastWritten) return; // our own write
      this.#set(sanitize(v));
    });
  }

  #set(list: TrashEntry[]): void {
    this.entries = list.sort((a, b) => b.deletedAt - a.deletedAt);
    this.#lastWritten = JSON.stringify(list);
  }

  /** Drop entries older than PURGE_DAYS. Returns true if anything went. */
  #purge(): boolean {
    const cutoff = Date.now() - PURGE_DAYS * DAY;
    const kept = this.entries.filter((e) => e.deletedAt >= cutoff);
    if (kept.length === this.entries.length) return false;
    this.entries = kept;
    return true;
  }

  #save(): void {
    const snap = $state.snapshot(this.entries) as TrashEntry[];
    this.#lastWritten = JSON.stringify(snap);
    void chrome.storage.local.set({ [KEY]: snap }).catch(() => {
      /* local quota is 10 MB; nothing useful to do if it fails */
    });
  }

  add(entry: NewTrashEntry): string {
    const id = newId();
    const full = { ...entry, id, deletedAt: Date.now() } as TrashEntry;
    this.entries = [full, ...this.entries].slice(0, MAX_ENTRIES);
    this.#purge();
    this.#save();
    return id;
  }

  get(id: string): TrashEntry | undefined {
    return this.entries.find((e) => e.id === id);
  }

  /** Remove an entry (after a restore, or "Delete forever"). */
  remove(id: string): void {
    const before = this.entries.length;
    this.entries = this.entries.filter((e) => e.id !== id);
    if (this.entries.length !== before) this.#save();
  }

  /** Empty the trash. Returns what was in it, for undo. */
  clear(): TrashEntry[] {
    const was = $state.snapshot(this.entries) as TrashEntry[];
    this.entries = [];
    this.#save();
    return was;
  }

  /** Put entries back (undo of "Delete forever" / "Empty trash"). */
  putBack(list: TrashEntry[]): void {
    const ids = new Set(this.entries.map((e) => e.id));
    this.entries = [...this.entries, ...list.filter((e) => !ids.has(e.id))].sort((a, b) => b.deletedAt - a.deletedAt);
    this.#save();
  }
}

export const trashStore = new TrashStore();
