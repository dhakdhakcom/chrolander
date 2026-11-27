/** Pastel section colours. Each is a light pastel; the CSS tints it down for dark mode. */
export const PANEL_COLORS = {
  rose: { label: 'Rose', hex: '#f9c6cf' },
  peach: { label: 'Peach', hex: '#fbd3b5' },
  butter: { label: 'Butter', hex: '#f8e7a1' },
  lime: { label: 'Lime', hex: '#dcefb0' },
  mint: { label: 'Mint', hex: '#bde8cf' },
  aqua: { label: 'Aqua', hex: '#b5e5e8' },
  sky: { label: 'Sky', hex: '#bcd8f7' },
  lavender: { label: 'Lavender', hex: '#cfcaf5' },
  lilac: { label: 'Lilac', hex: '#e6c6f0' },
} as const;

export type PanelColor = keyof typeof PANEL_COLORS;

export function isPanelColor(c: unknown): c is PanelColor {
  return typeof c === 'string' && Object.hasOwn(PANEL_COLORS, c);
}
