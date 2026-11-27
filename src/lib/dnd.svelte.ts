/**
 * Native HTML5 drag and drop state. Native DnD (rather than a library) keeps the bundle
 * small, lets a tab be *copied* into a panel, and also accepts links dragged in from
 * other windows or the address bar.
 */
export type DragItem =
  | { kind: 'tab'; url: string; title: string }
  | { kind: 'window'; tabs: { url: string; title: string }[] }
  | { kind: 'card'; cardId: string }
  | { kind: 'panel'; panelId: string };

class DndStore {
  item = $state<DragItem | null>(null);
  /** Where a card or tab would land: before `index` in `panelId` (index = length means at the end). */
  cardTarget = $state<{ panelId: string; index: number } | null>(null);
  /** Where a dragged panel would land: before this index. */
  panelTarget = $state<number | null>(null);

  /** `url` may hold several URLs, one per line (a dragged window). */
  start(e: DragEvent, item: DragItem, url?: string): void {
    this.item = item;
    const dt = e.dataTransfer;
    if (!dt) return;
    if (url) {
      dt.setData('text/uri-list', url.replaceAll('\n', '\r\n'));
      dt.setData('text/plain', url);
    } else {
      dt.setData('application/x-chrolander', item.kind);
    }
    dt.effectAllowed = item.kind === 'tab' || item.kind === 'window' ? 'copy' : item.kind === 'card' ? 'copyMove' : 'move';
  }

  end(): void {
    this.item = null;
    this.cardTarget = null;
    this.panelTarget = null;
  }
}

export const dnd = new DndStore();

/**
 * Insertion index for a pointer over a grid/list of items laid out in reading order:
 * the first item whose box is below the pointer, or on the same row and to its right of centre.
 */
export function insertionIndex(items: Element[], x: number, y: number): number {
  for (let i = 0; i < items.length; i++) {
    const r = items[i].getBoundingClientRect();
    if (y < r.top) return i;
    if (y <= r.bottom && x < r.left + r.width / 2) return i;
  }
  return items.length;
}

/** Vertical-only variant for the panel stack. */
export function verticalIndex(items: Element[], y: number): number {
  for (let i = 0; i < items.length; i++) {
    const r = items[i].getBoundingClientRect();
    if (y < r.top + r.height / 2) return i;
  }
  return items.length;
}
