export interface Card {
  id: string;
  url: string;
  /** Friendly name chosen by the user. Falls back to fetched title, then hostname. */
  name?: string;
}

export interface Panel {
  id: string;
  title: string;
  collapsed: boolean;
  cards: Card[];
  /** Pastel background, a key of PANEL_COLORS. Absent = default. */
  color?: string;
  /** Kept on this device only (chrome.storage.local), never synced. */
  local?: boolean;
}

export interface Layout {
  panels: Panel[];
}
