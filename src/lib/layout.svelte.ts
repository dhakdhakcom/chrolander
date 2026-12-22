import { defaultLayout, loadLayout, markSaved, onLayoutChanged, saveLayout, SectionTooBigError } from './storage';
import type { PanelColor } from './colors';
import type { Card, Layout, Panel } from './types';
import { trashStore, type TrashEntry } from './trash.svelte';
import { deviceStore } from './devices.svelte';
import { hostname, newId, normalizeUrl } from './url';
import { takeSnapshot, type SnapshotReason } from './snapshots';
import { reviewStore } from './review.svelte';

export interface Toast {
  id: number;
  message: string;
  undo?: () => void;
  /** Label for the action button (default "Undo"). */
  actionLabel?: string;
}

const TOAST_MS = 6000;
/** Above this many cards, "Open all" asks before opening. */
const OPEN_ALL_CONFIRM = 10;

/** Who sees a section: every device, this one only (never synced), or a chosen set. */
export type Visibility = { kind: 'all' } | { kind: 'local' } | { kind: 'some'; devices: string[] };

export function visibilityOf(p: Panel): Visibility {
  if (p.local) return { kind: 'local' };
  if (p.devices?.length) return { kind: 'some', devices: p.devices };
  return { kind: 'all' };
}

/** Whether a section shows on this device. */
export function shownHere(p: Panel): boolean {
  return !!p.local || !p.devices?.length || p.devices.includes(deviceStore.thisId);
}

/** "A", "A and B", "A, B and C". */
function listNames(names: string[]): string {
  return names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

class LayoutStore {
  layout = $state<Layout>({ panels: [] });
  ready = $state(false);
  /** Card or panel id to flash briefly (duplicate drop, newly added). */
  highlightId = $state<string | null>(null);
  /** Panel whose title should switch to an inline editor. */
  renamingPanelId = $state<string | null>(null);
  toast = $state<Toast | null>(null);

  #toastTimer = 0;
  #highlightTimer = 0;

  /**
   * Sections shown on this device. Sections chosen for other devices stay in `layout`
   * (so they keep syncing and keep their place) but aren't drawn here.
   */
  visiblePanels = $derived(this.layout.panels.filter(shownHere));
  hiddenCount = $derived(this.layout.panels.length - this.visiblePanels.length);

  /** Normalised URLs of every card shown here, for the open-tabs "saved" marker. */
  savedUrls = $derived(
    new Set(this.visiblePanels.flatMap((p) => p.cards.map((c) => normalizeUrl(c.url)))),
  );

  /** The layout as last loaded or saved, to roll back to when a save is refused. */
  #saved: Layout = { panels: [] };
  /** Saves run one after another, so a rollback never undoes a later successful save. */
  #chain: Promise<void> = Promise.resolve();

  async init(): Promise<void> {
    await deviceStore.init();
    const loaded = await loadLayout();
    if (loaded) {
      this.layout = loaded;
      this.#saved = structuredClone(loaded);
      markSaved(loaded);
      void takeSnapshot(structuredClone(loaded), 'daily').catch(() => {});
    } else {
      // Not saved until the first edit: on a second computer the synced layout may not
      // have arrived yet, and writing a default now would compete with it.
      this.#saved = defaultLayout();
      this.layout = structuredClone(this.#saved);
    }
    this.ready = true;
    onLayoutChanged(async () => {
      const fresh = await loadLayout();
      if (fresh) {
        this.layout = fresh;
        this.#saved = structuredClone(fresh);
        markSaved(fresh);
      }
    });
  }

  /** Save the current layout. Rejects (after rolling back) if Chrome refuses it. */
  saveNow(): Promise<void> {
    const snap = $state.snapshot(this.layout) as Layout;
    const run = this.#chain.then(async () => {
      try {
        await saveLayout(snap);
        this.#saved = snap;
      } catch (err) {
        this.layout = structuredClone(this.#saved);
        throw err;
      }
    });
    this.#chain = run.catch(() => {});
    return run;
  }

  save(): void {
    this.saveNow().catch((err: unknown) => this.showToast(`Change undone. ${this.saveErrorMessage(err)}`));
  }

  /** Why a save was refused, and what to do about it. */
  saveErrorMessage(err: unknown): string {
    if (err instanceof SectionTooBigError) {
      return `“${err.panelTitle}” is too big to sync. Split it into two sections, or mark it “This device only”.`;
    }
    if (/quota/i.test(String(err))) return 'Chrome sync storage is full. Mark a big section “This device only”, or remove some shortcuts.';
    return 'Couldn’t save to Chrome storage. Try again.';
  }

  /**
   * Replace the whole layout (import, restore). Returns the previous layout; rejects if it
   * can't be saved. With a reason, the previous layout is kept as a local snapshot first.
   */
  async replace(layout: Layout, reason?: SnapshotReason): Promise<Layout> {
    const before = $state.snapshot(this.layout) as Layout;
    if (reason) await takeSnapshot(structuredClone(before), reason).catch(() => {});
    // A backup from another profile names devices that aren't here: show those sections everywhere.
    for (const p of layout.panels) {
      if (!p.devices) continue;
      const known = p.devices.filter((id) => deviceStore.get(id));
      if (known.length) p.devices = known;
      else delete p.devices;
    }
    this.layout = layout;
    await this.saveNow();
    return before;
  }

  /**
   * Add whole sections at the end (bookmark import), after keeping a snapshot. Rejects,
   * leaving the layout as it was, if Chrome refuses to store them.
   */
  async appendPanels(panels: Panel[]): Promise<void> {
    await takeSnapshot($state.snapshot(this.layout) as Layout, 'bookmarks').catch(() => {});
    this.layout.panels.push(...panels);
    await this.saveNow();
  }

  /** Remove sections by id (undo of a bookmark import). */
  async removePanels(ids: string[]): Promise<void> {
    const drop = new Set(ids);
    this.layout.panels = this.layout.panels.filter((p) => !drop.has(p.id));
    await this.saveNow();
  }

  panel(id: string): Panel | undefined {
    return this.layout.panels.find((p) => p.id === id);
  }

  // ---- feedback ---------------------------------------------------------

  showToast(message: string, undo?: () => void, actionLabel?: string): void {
    clearTimeout(this.#toastTimer);
    this.toast = { id: Date.now(), message, undo, actionLabel };
    this.#toastTimer = window.setTimeout(() => (this.toast = null), TOAST_MS);
  }

  dismissToast(): void {
    clearTimeout(this.#toastTimer);
    this.toast = null;
  }

  flash(id: string): void {
    clearTimeout(this.#highlightTimer);
    this.highlightId = id;
    this.#highlightTimer = window.setTimeout(() => (this.highlightId = null), 1600);
  }

  /** Run a destructive change and offer an Undo that restores the previous layout. */
  #withUndo(message: string, change: () => void): void {
    const before = $state.snapshot(this.layout) as Layout;
    change();
    this.save();
    this.showToast(message, () => {
      this.layout = before;
      this.save();
      this.dismissToast();
    });
  }

  // ---- panels -----------------------------------------------------------

  toggleCollapsed(panelId: string): void {
    const p = this.panel(panelId);
    if (!p) return;
    p.collapsed = !p.collapsed;
    this.save();
  }

  /** Collapse (or expand) every section shown on this device, in one save. */
  setAllCollapsed(collapsed: boolean): void {
    let changed = false;
    for (const p of this.visiblePanels) {
      if (p.collapsed !== collapsed) {
        p.collapsed = collapsed;
        changed = true;
      }
    }
    if (changed) this.save();
  }

  addPanel(title = 'New section'): string {
    const id = newId();
    this.layout.panels.push({ id, title, collapsed: false, cards: [] });
    this.save();
    this.renamingPanelId = id;
    return id;
  }

  renamePanel(panelId: string, title: string): void {
    const p = this.panel(panelId);
    const t = title.trim();
    if (p && t && t !== p.title) {
      p.title = t;
      this.save();
    }
    this.renamingPanelId = null;
  }

  setColor(panelId: string, color: PanelColor | null): void {
    const p = this.panel(panelId);
    if (!p || (p.color ?? null) === color) return;
    if (color) p.color = color;
    else delete p.color;
    this.save();
  }

  /**
   * Choose where a section shows. "local" keeps it in this device's storage only; "some"
   * syncs it everywhere but draws it only on the chosen devices.
   */
  async setVisibility(panelId: string, vis: Visibility): Promise<void> {
    const p = this.panel(panelId);
    if (!p) return;
    const devices = vis.kind === 'some' ? [...new Set(vis.devices)].filter((id) => deviceStore.get(id)) : [];
    if (vis.kind === 'some' && !devices.length) return;
    const before = { local: p.local, devices: p.devices ? [...p.devices] : undefined };
    const wasLocal = !!p.local;
    delete p.local;
    delete p.devices;
    if (vis.kind === 'local') p.local = true;
    if (vis.kind === 'some') p.devices = devices;
    if (wasLocal === !!p.local && JSON.stringify(before.devices ?? []) === JSON.stringify(p.devices ?? [])) return;
    try {
      await this.saveNow();
    } catch (err) {
      this.showToast(`Couldn’t change where “${p.title}” shows. ${this.saveErrorMessage(err)}`);
      return;
    }
    const title = p.title;
    if (vis.kind === 'local') return this.showToast(`“${title}” is now kept on this device only`);
    if (vis.kind === 'all') return this.showToast(`“${title}” now shows on all your devices`);
    const names = devices.map((id) => deviceStore.get(id)!.name);
    if (devices.includes(deviceStore.thisId)) {
      return this.showToast(devices.length === 1 ? `“${title}” now shows on this device only, and still syncs` : `“${title}” now shows on ${listNames(names)}`);
    }
    // It just disappeared from this page: say where it went, and offer a way back.
    this.showToast(`“${title}” is hidden here. It shows on ${listNames(names)}.`, () => {
      this.dismissToast();
      const q = this.panel(panelId);
      if (!q) return;
      delete q.local;
      delete q.devices;
      if (before.local) q.local = true;
      if (before.devices) q.devices = before.devices;
      this.save();
    });
  }

  /** Open every card in a panel in background tabs. Asks first when there are many. */
  openAll(panelId: string): void {
    const p = this.panel(panelId);
    if (!p || !p.cards.length) return;
    const urls = p.cards.map((c) => c.url);
    const go = () => {
      this.dismissToast();
      for (const url of urls) void chrome.tabs.create({ url, active: false });
    };
    if (urls.length > OPEN_ALL_CONFIRM) this.showToast(`Open ${urls.length} tabs from “${p.title}”?`, go, 'Open all');
    else go();
  }

  /** Move a section (with its cards) to the trash. Undo restores it. */
  deletePanel(panelId: string): void {
    const panels = this.layout.panels;
    const i = panels.findIndex((x) => x.id === panelId);
    if (i < 0) return;
    const p = $state.snapshot(panels[i]) as Panel;
    const trashId = trashStore.add({
      kind: 'panel',
      panel: p,
      from: { index: i, prevId: panels[i - 1]?.id, nextId: panels[i + 1]?.id },
    });
    this.layout.panels = panels.filter((x) => x.id !== panelId);
    this.save();
    const n = p.cards.length;
    this.#trashToast(`Moved “${p.title}”${n ? ` and ${n} shortcut${n === 1 ? '' : 's'}` : ''} to Trash`, trashId);
  }

  #trashToast(message: string, trashId: string): void {
    this.showToast(message, () => {
      this.dismissToast();
      this.restore(trashId, { quiet: true });
    });
  }

  // ---- trash ------------------------------------------------------------

  /**
   * Put a trashed card or section back where it was. A card whose section is in the trash
   * brings that section back too; if the section is gone for good it is rebuilt (same
   * name, colour and place). A card already in its section
   * just highlights the existing one. Returns a message describing what happened, or
   * null if the entry no longer exists. `quiet` skips the toast unless nothing moved.
   */
  restore(trashId: string, { quiet = false } = {}): string | null {
    const entry = trashStore.get(trashId);
    if (!entry) return null;
    trashStore.remove(trashId);
    const msg = entry.kind === 'card' ? this.#restoreCard(entry) : this.#restorePanel(entry);
    this.save();
    if (!quiet || msg.startsWith('Already')) this.showToast(msg);
    return msg;
  }

  /** Slot for an item between remembered neighbours, else at its old index. */
  #slot<T extends { id: string }>(list: T[], from: { index: number; prevId?: string; nextId?: string }): number {
    const prev = from.prevId ? list.findIndex((x) => x.id === from.prevId) : -1;
    if (prev >= 0) return prev + 1;
    const next = from.nextId ? list.findIndex((x) => x.id === from.nextId) : -1;
    if (next >= 0) return next;
    return Math.min(Math.max(from.index, 0), list.length);
  }

  #restoreCard(entry: Extract<TrashEntry, { kind: 'card' }>): string {
    const { card, from } = entry;
    const label = card.name || hostname(card.url);
    let p = this.panel(from.panelId);
    let also = '';
    if (!p) {
      // Its section is in the trash too: that is where the card belongs, so bring it back.
      const sectionEntry = trashStore.entries.find((e) => e.kind === 'panel' && e.panel.id === from.panelId);
      if (sectionEntry?.kind === 'panel') {
        trashStore.remove(sectionEntry.id);
        this.#restorePanel(sectionEntry);
        p = this.panel(from.panelId);
        also = ' (section restored too)';
      }
    }
    if (!p) {
      const rebuilt: Panel = { id: from.panelId, title: from.panelTitle, collapsed: false, cards: [] };
      if (from.panelColor) rebuilt.color = from.panelColor;
      if (from.panelLocal) rebuilt.local = true;
      const panels = this.layout.panels;
      panels.splice(Math.min(from.panelIndex, panels.length), 0, rebuilt);
      p = this.panel(rebuilt.id)!;
    }
    const norm = normalizeUrl(card.url);
    const dup = p.cards.find((c) => normalizeUrl(c.url) === norm);
    if (p.collapsed) p.collapsed = false;
    if (dup) {
      this.flash(dup.id);
      return `Already in ${p.title}`;
    }
    const id = p.cards.some((c) => c.id === card.id) ? newId() : card.id;
    p.cards.splice(this.#slot(p.cards, from), 0, { ...card, id });
    this.flash(id);
    return `Restored “${label}” to ${p.title}${also}`;
  }

  #restorePanel(entry: Extract<TrashEntry, { kind: 'panel' }>): string {
    const panel = entry.panel;
    const existing = this.panel(panel.id);
    if (existing) {
      // A card restore rebuilt this section meanwhile: merge the rest back in.
      const seen = new Set(existing.cards.map((c) => normalizeUrl(c.url)));
      const ids = new Set(existing.cards.map((c) => c.id));
      for (const c of panel.cards) {
        if (seen.has(normalizeUrl(c.url))) continue;
        existing.cards.push(ids.has(c.id) ? { ...c, id: newId() } : c);
      }
      this.flash(existing.id);
      return `Restored “${panel.title}”`;
    }
    const panels = this.layout.panels;
    panels.splice(this.#slot(panels, entry.from), 0, panel);
    this.flash(panel.id);
    return `Restored “${panel.title}”`;
  }

  // ---- cards ------------------------------------------------------------

  /**
   * Add a card. If the URL is already in that panel, highlight the existing card instead.
   * Returns the id of the new or existing card.
   */
  addCard(panelId: string, url: string, name?: string, index?: number): { id: string; added: boolean } {
    const p = this.panel(panelId);
    if (!p) throw new Error('No such panel');
    const norm = normalizeUrl(url);
    const existing = p.cards.find((c) => normalizeUrl(c.url) === norm);
    if (existing) {
      if (p.collapsed) p.collapsed = false;
      this.flash(existing.id);
      return { id: existing.id, added: false };
    }
    const card: Card = { id: newId(), url };
    const n = name?.trim();
    if (n) card.name = n;
    p.cards.splice(index ?? p.cards.length, 0, card);
    if (p.collapsed) p.collapsed = false;
    this.save();
    this.flash(card.id);
    reviewStore.noteSaved(1);
    return { id: card.id, added: true };
  }

  /**
   * Add several shortcuts at once (a dragged window). Skips URLs already in the panel and
   * repeats within the batch. Offers Undo. Returns the number added.
   */
  addCards(panelId: string, items: { url: string; title?: string }[], index?: number): { added: { url: string; title?: string }[]; skipped: number } {
    const p = this.panel(panelId);
    if (!p) return { added: [], skipped: items.length };
    const seen = new Set(p.cards.map((c) => normalizeUrl(c.url)));
    const fresh = items.filter((it) => {
      const n = normalizeUrl(it.url);
      if (seen.has(n)) return false;
      seen.add(n);
      return true;
    });
    const skipped = items.length - fresh.length;
    if (!fresh.length) {
      if (p.collapsed) p.collapsed = false;
      this.save();
      this.showToast(items.length === 1 ? `That tab is already in ${p.title}` : `Those tabs are all already in ${p.title}`);
      return { added: [], skipped };
    }
    const note = skipped ? ` (${skipped} already there)` : '';
    this.#withUndo(`Added ${fresh.length} shortcut${fresh.length === 1 ? '' : 's'} to ${p.title}${note}`, () => {
      const cards = fresh.map((it): Card => ({ id: newId(), url: it.url }));
      p.cards.splice(index ?? p.cards.length, 0, ...cards);
      if (p.collapsed) p.collapsed = false;
      this.flash(p.id);
    });
    reviewStore.noteSaved(fresh.length);
    return { added: fresh, skipped };
  }

  findCard(cardId: string): { panel: Panel; card: Card } | undefined {
    for (const panel of this.layout.panels) {
      const card = panel.cards.find((c) => c.id === cardId);
      if (card) return { panel, card };
    }
  }

  /** Update a card's URL and/or name. Returns false if the new URL duplicates another card in the panel. */
  updateCard(cardId: string, url: string, name: string): boolean {
    const found = this.findCard(cardId);
    if (!found) return false;
    const norm = normalizeUrl(url);
    const dup = found.panel.cards.find((c) => c.id !== cardId && normalizeUrl(c.url) === norm);
    if (dup) {
      this.flash(dup.id);
      return false;
    }
    found.card.url = url;
    const n = name.trim();
    if (n) found.card.name = n;
    else delete found.card.name;
    this.save();
    return true;
  }

  /**
   * Move a card to `index` in another (or the same) panel. If the target panel already holds
   * the same URL, the existing card is highlighted and nothing moves.
   */
  moveCard(cardId: string, toPanelId: string, index: number): void {
    const found = this.findCard(cardId);
    const to = this.panel(toPanelId);
    if (!found || !to) return;
    const from = found.panel;
    if (from.id !== to.id) {
      const norm = normalizeUrl(found.card.url);
      const dup = to.cards.find((c) => normalizeUrl(c.url) === norm);
      if (dup) {
        this.flash(dup.id);
        this.showToast(`Already in ${to.title}`);
        return;
      }
    }
    const fromIndex = from.cards.findIndex((c) => c.id === cardId);
    if (from.id === to.id && (index === fromIndex || index === fromIndex + 1)) return;
    const [card] = from.cards.splice(fromIndex, 1);
    if (from.id === to.id && fromIndex < index) index--;
    to.cards.splice(Math.min(index, to.cards.length), 0, card);
    if (to.collapsed) to.collapsed = false;
    this.save();
    this.flash(card.id);
  }

  /** Move a section to before `index` in the sections shown here (index = length: the end). */
  movePanel(panelId: string, visibleIndex: number): void {
    const panels = this.layout.panels;
    const shown = this.visiblePanels;
    const index =
      visibleIndex < shown.length
        ? panels.findIndex((p) => p.id === shown[visibleIndex].id)
        : shown.length
          ? panels.findIndex((p) => p.id === shown[shown.length - 1].id) + 1
          : panels.length;
    const from = panels.findIndex((p) => p.id === panelId);
    if (from < 0 || index === from || index === from + 1) return;
    const [p] = panels.splice(from, 1);
    panels.splice(from < index ? index - 1 : index, 0, p);
    this.save();
  }

  /** Move a card to the trash. Undo restores it. */
  deleteCard(cardId: string): void {
    const found = this.findCard(cardId);
    if (!found) return;
    const { panel, card } = found;
    const i = panel.cards.findIndex((c) => c.id === cardId);
    const trashId = trashStore.add({
      kind: 'card',
      card: $state.snapshot(card) as Card,
      from: {
        panelId: panel.id,
        panelTitle: panel.title,
        ...(panel.color ? { panelColor: panel.color } : {}),
        ...(panel.local ? { panelLocal: true } : {}),
        panelIndex: this.layout.panels.findIndex((p) => p.id === panel.id),
        index: i,
        prevId: panel.cards[i - 1]?.id,
        nextId: panel.cards[i + 1]?.id,
      },
    });
    panel.cards = panel.cards.filter((c) => c.id !== cardId);
    this.save();
    this.#trashToast(`Moved “${card.name || hostname(card.url)}” to Trash`, trashId);
  }
}

export const layoutStore = new LayoutStore();
