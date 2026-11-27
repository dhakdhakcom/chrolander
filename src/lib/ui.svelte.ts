/** State for the single shared add/edit shortcut dialog. */
export type CardDialogState =
  | { mode: 'add'; panelId: string }
  | { mode: 'edit'; cardId: string; url: string; name: string };

class UiStore {
  cardDialog = $state<CardDialogState | null>(null);

  openAdd(panelId: string): void {
    this.cardDialog = { mode: 'add', panelId };
  }

  openEdit(cardId: string, url: string, name: string): void {
    this.cardDialog = { mode: 'edit', cardId, url, name };
  }

  close(): void {
    this.cardDialog = null;
  }
}

export const ui = new UiStore();
