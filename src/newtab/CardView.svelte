<script lang="ts">
  import { tick } from 'svelte';
  import { dnd } from '../lib/dnd.svelte';
  import { layoutStore } from '../lib/layout.svelte';
  import { metaStore } from '../lib/meta.svelte';
  import { settingsStore } from '../lib/settings.svelte';
  import type { Card } from '../lib/types';
  import { ui } from '../lib/ui.svelte';
  import { faviconUrl, hostname } from '../lib/url';
  import Menu, { type MenuItem } from './Menu.svelte';
  import { arrowDirection, cardLinks, moveFromCard } from '../lib/keynav';

  let { card, panelId }: { card: Card; panelId: string } = $props();
  const domain = $derived(hostname(card.url));
  const meta = $derived(metaStore.get(card.url));
  const label = $derived(card.name || meta?.title || domain);
  const loading = $derived(metaStore.isLoading(card.url));

  async function refresh() {
    if (!metaStore.siteAccess && !(await metaStore.requestAccess())) return;
    metaStore.fetch(card.url, true);
  }
  const dragging = $derived(dnd.item?.kind === 'card' && dnd.item.cardId === card.id);
  let menu: Menu;

  function open(e: MouseEvent) {
    // Plain click: foreground tab. Ctrl/Cmd-click or middle-click: background tab.
    if (e.button > 1) return;
    e.preventDefault();
    const background = e.ctrlKey || e.metaKey || e.button === 1 || settingsStore.value.openIn === 'background';
    void chrome.tabs.create({ url: card.url, active: !background });
  }

  /** Arrow keys move between cards; Delete moves the card to the trash (with Undo). */
  function onKey(e: KeyboardEvent) {
    const dir = arrowDirection(e);
    const link = e.currentTarget as HTMLElement;
    if (dir) {
      e.preventDefault();
      if (!moveFromCard(link, dir) && dir === 'up') document.querySelector<HTMLElement>('[data-search]')?.focus();
      return;
    }
    if (e.key === 'Delete' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      const links = cardLinks();
      const i = links.indexOf(link);
      const next = links[i + 1] ?? links[i - 1];
      layoutStore.deleteCard(card.id);
      void tick().then(() => next?.focus());
    }
  }

  const position = $derived.by(() => {
    const cards = layoutStore.panel(panelId)?.cards ?? [];
    return { index: cards.findIndex((c) => c.id === card.id), count: cards.length };
  });

  /** Keyboard alternative to dragging a card within its section. Keeps focus on the card. */
  async function shift(by: -1 | 1) {
    const { index } = position;
    layoutStore.moveCard(card.id, panelId, by < 0 ? index - 1 : index + 2);
    await tick();
    document.querySelector<HTMLElement>(`[data-card-id="${card.id}"] a`)?.focus();
  }

  const items = $derived<MenuItem[]>([
    { label: 'Edit', icon: 'edit', action: () => ui.openEdit(card.id, card.url, card.name ?? '') },
    { label: 'Refresh details', icon: 'refresh', action: () => void refresh() },
    ...(position.index > 0 ? [{ label: 'Move left', icon: 'left' as const, action: () => void shift(-1) }] : []),
    ...(position.index >= 0 && position.index < position.count - 1
      ? [{ label: 'Move right', icon: 'right' as const, action: () => void shift(1) }]
      : []),
    ...layoutStore.visiblePanels
      .filter((p) => p.id !== panelId)
      .map((p): MenuItem => ({ label: `Move to ${p.title}`, icon: 'move', action: () => layoutStore.moveCard(card.id, p.id, p.cards.length) })),
    { label: 'Delete', icon: 'trash', action: () => layoutStore.deleteCard(card.id), danger: true },
  ]);
</script>

<div
  class="group relative rounded-lg border bg-[var(--surface-2)] {settingsStore.value.density === 'compact' ? 'h-12' : 'h-[4.75rem]'} transition-colors hover:border-[var(--accent)] {layoutStore.highlightId === card.id ? 'flash border-[var(--accent)]' : 'border-[var(--border)]'} {dragging ? 'opacity-40' : ''}"
  role="group"
  aria-label={label}
  data-card-id={card.id}
  draggable="true"
  ondragstart={(e) => dnd.start(e, { kind: 'card', cardId: card.id }, card.url)}
  ondragend={() => dnd.end()}
  oncontextmenu={(e) => {
    e.preventDefault();
    menu.open();
  }}
>
  <a
    href={card.url}
    draggable="false"
    onclick={open}
    onauxclick={open}
    onkeydown={onKey}
    aria-keyshortcuts="Delete"
    class="flex h-full items-center gap-3 rounded-lg px-3 pr-9 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
  >
    <img
      src={faviconUrl(card.url)}
      alt=""
      width="20"
      height="20"
      draggable="false"
      class="size-5 shrink-0 {loading ? 'animate-pulse' : ''}"
    />
    <span class="min-w-0">
      <span class="block truncate text-sm font-medium">{label}</span>
      {#if settingsStore.value.density === 'comfortable'}
        <span class="block truncate text-xs text-[var(--muted)]" title={meta?.description}>{meta?.description || '\u00a0'}</span>
        <span class="block truncate text-[11px] text-[var(--muted)] opacity-80">{domain}</span>
      {/if}
    </span>
  </a>
  <div class="absolute top-1/2 right-1.5 -translate-y-1/2 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 has-[:popover-open]:opacity-100">
    <Menu bind:this={menu} id={card.id} label="Options for {label}" {items} />
  </div>
</div>
