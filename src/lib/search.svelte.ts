import { metaStore } from './meta.svelte';
import type { Card, Panel } from './types';

/** The new tab page's search box: one query that filters cards and open tabs. */
class SearchStore {
  query = $state('');
  /** Lower-cased words of the query; empty when not searching. */
  terms = $derived(this.query.toLowerCase().split(/\s+/).filter(Boolean));
  active = $derived(this.terms.length > 0);

  /** Whether every word of the query appears somewhere in these fields. */
  matches(...fields: (string | undefined)[]): boolean {
    if (!this.terms.length) return true;
    const hay = fields.filter(Boolean).join('\n').toLowerCase();
    return this.terms.every((t) => hay.includes(t));
  }

  clear(): void {
    this.query = '';
  }
}

export const search = new SearchStore();


/** Whether a card matches the search: its name, fetched title and description, or address. */
export function cardMatches(card: Card): boolean {
  const m = metaStore.get(card.url);
  return search.matches(card.name, m?.title, m?.description, card.url);
}

/** The cards of a section to draw: all of them, or the matches while searching. */
export function shownCards(panel: Panel): Card[] {
  if (!search.active || search.matches(panel.title)) return panel.cards;
  return panel.cards.filter(cardMatches);
}
