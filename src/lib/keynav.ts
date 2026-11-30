/**
 * Arrow-key movement between cards (and between open tabs), by position on screen, so it
 * follows the grid across sections and columns.
 */
export type Direction = 'up' | 'down' | 'left' | 'right';

const KEYS: Record<string, Direction> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };

export function arrowDirection(e: KeyboardEvent): Direction | null {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return null;
  return KEYS[e.key] ?? null;
}

/** The closest element in `dir` from `from`, or null. Prefers ones in line with it. */
export function nearest(from: Element, candidates: Element[], dir: Direction): HTMLElement | null {
  const a = from.getBoundingClientRect();
  const ax = a.left + a.width / 2;
  const ay = a.top + a.height / 2;
  let best: HTMLElement | null = null;
  let bestScore = Infinity;
  for (const el of candidates) {
    if (el === from) continue;
    const b = el.getBoundingClientRect();
    if (!b.width && !b.height) continue;
    const bx = b.left + b.width / 2;
    const by = b.top + b.height / 2;
    // Distance along the direction of travel, and how far off that line it is.
    let along: number;
    let across: number;
    if (dir === 'down') [along, across] = [b.top - a.bottom, Math.abs(bx - ax)];
    else if (dir === 'up') [along, across] = [a.top - b.bottom, Math.abs(bx - ax)];
    else if (dir === 'right') [along, across] = [b.left - a.right, Math.abs(by - ay)];
    else [along, across] = [a.left - b.right, Math.abs(by - ay)];
    if (along < -2) continue;
    // Left/right stay on the same row of cards.
    if ((dir === 'left' || dir === 'right') && across > a.height / 2) continue;
    const score = along + across * 2;
    if (score < bestScore) {
      bestScore = score;
      best = el as HTMLElement;
    }
  }
  return best;
}

/** Card links on the page, in reading order. */
export function cardLinks(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>('[data-card-id] > a')];
}

/**
 * Left/right past the end of a row go to the next/previous card in reading order, so
 * every card can be reached with the arrow keys alone.
 */
export function moveFromCard(from: HTMLElement, dir: Direction): boolean {
  const links = cardLinks();
  let to = nearest(from, links, dir);
  if (!to && (dir === 'left' || dir === 'right')) {
    const i = links.indexOf(from);
    to = links[dir === 'right' ? i + 1 : i - 1] ?? null;
  }
  if (!to) return false;
  to.focus();
  to.scrollIntoView({ block: 'nearest' });
  return true;
}
