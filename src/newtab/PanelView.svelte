<script lang="ts">
  import { dnd, insertionIndex } from '../lib/dnd.svelte';
  import { layoutStore } from '../lib/layout.svelte';
  import { metaStore } from '../lib/meta.svelte';
  import { isAllowedUrl, parseUserUrl } from '../lib/url';
  import type { Panel } from '../lib/types';
  import { ui } from '../lib/ui.svelte';
  import CardView from './CardView.svelte';
  import Menu, { type MenuItem } from './Menu.svelte';

  import { settingsStore } from '../lib/settings.svelte';
  import { PANEL_COLORS, isPanelColor, type PanelColor } from '../lib/colors';
  import Icon from './Icon.svelte';
  import { deviceStore } from '../lib/devices.svelte';
  import { search, shownCards } from '../lib/search.svelte';

  let { panel, index, dropBefore = false }: { panel: Panel; index: number; dropBefore?: boolean } = $props();
  let section: HTMLElement;
  let list = $state<HTMLUListElement>();
  const target = $derived(dnd.cardTarget?.panelId === panel.id ? dnd.cardTarget.index : null);
  const draggingPanel = $derived(dnd.item?.kind === 'panel' && dnd.item.panelId === panel.id);

  const shownOn = $derived(panel.devices?.length ? panel.devices.map((id) => deviceStore.label(id)).join(', ') : '');
  /** Cards drawn: the matches while searching. Sections open while searching. */
  const cards = $derived(shownCards(panel));
  const collapsed = $derived(panel.collapsed && !search.active);
  const tint = $derived(isPanelColor(panel.color) ? PANEL_COLORS[panel.color].hex : null);

  /** Cards, tabs, windows and links dragged in from elsewhere can land here; panels can't. */
  function accepts(e: DragEvent): boolean {
    if (dnd.item) return dnd.item.kind !== 'panel';
    return !!e.dataTransfer?.types.includes('text/uri-list');
  }

  function onDragOver(e: DragEvent) {
    if (!accepts(e)) return;
    e.preventDefault();
    let i = panel.cards.length;
    // While searching only some cards are drawn, so drops go to the end of the section.
    if (list && !search.active && e.clientY >= list.getBoundingClientRect().top) {
      i = insertionIndex([...list.querySelectorAll(':scope > li[data-card]')], e.clientX, e.clientY);
    }
    if (target !== i) dnd.cardTarget = { panelId: panel.id, index: i };
    if (e.dataTransfer) e.dataTransfer.dropEffect = dnd.item?.kind === 'card' ? 'move' : 'copy';
  }

  function onDragLeave(e: DragEvent) {
    if (!section.contains(e.relatedTarget as Node | null) && target !== null) dnd.cardTarget = null;
  }

  function droppedUrl(dt: DataTransfer | null): string | null {
    if (!dt) return null;
    const uri = dt.getData('text/uri-list').split(/\r?\n/).find((l) => l && !l.startsWith('#'));
    return parseUserUrl(uri || dt.getData('text/plain'));
  }

  function onDrop(e: DragEvent) {
    if (!accepts(e)) return;
    e.preventDefault();
    const i = target ?? panel.cards.length;
    const item = dnd.item;
    dnd.end();
    if (item?.kind === 'card') {
      layoutStore.moveCard(item.cardId, panel.id, i);
      return;
    }
    if (item?.kind === 'window') {
      const { added } = layoutStore.addCards(panel.id, item.tabs, i);
      for (const t of added) if (t.title && t.title !== t.url) metaStore.set(t.url, { title: t.title }, { onlyIfMissing: true });
      return;
    }
    const url = item?.kind === 'tab' ? item.url : droppedUrl(e.dataTransfer);
    if (!url) return;
    if (!isAllowedUrl(url)) {
      layoutStore.showToast('This kind of page can’t be saved as a shortcut.');
      return;
    }
    const { added } = layoutStore.addCard(panel.id, url, undefined, i);
    if (!added) layoutStore.showToast(`Already in ${panel.title}`);
    else if (item?.kind === 'tab' && item.title !== url) metaStore.set(url, { title: item.title }, { onlyIfMissing: true });
  }
  const bodyId = $derived(`panel-body-${panel.id}`);
  const renaming = $derived(layoutStore.renamingPanelId === panel.id);

  function focusSelect(el: HTMLInputElement) {
    el.focus();
    el.select();
  }

  function onRenameKey(e: KeyboardEvent) {
    const el = e.currentTarget as HTMLInputElement;
    if (e.key === 'Enter') el.blur();
    else if (e.key === 'Escape') {
      el.value = panel.title;
      el.blur();
    }
  }

  const colorItems = $derived<MenuItem[]>([
    { label: 'Default', swatch: null, checked: !tint, action: () => layoutStore.setColor(panel.id, null) },
    ...(Object.entries(PANEL_COLORS) as [PanelColor, { label: string; hex: string }][]).map(
      ([key, c]): MenuItem => ({ label: c.label, swatch: c.hex, checked: panel.color === key, action: () => layoutStore.setColor(panel.id, key) }),
    ),
  ]);

  const items = $derived<MenuItem[]>([
    { label: 'Add shortcut', icon: 'plus', action: () => ui.openAdd(panel.id) },
    ...(panel.cards.length ? [{ label: 'Open all in new tabs', icon: 'openAll' as const, action: () => layoutStore.openAll(panel.id) }] : []),
    { label: 'Rename', icon: 'rename', action: () => (layoutStore.renamingPanelId = panel.id) },
    { label: 'Colors', icon: 'palette', submenu: colorItems },
    { label: 'Show on devices…', icon: 'device', action: () => ui.openVisibility(panel.id) },
    ...(index > 0 ? [{ label: 'Move up', icon: 'up' as const, action: () => layoutStore.movePanel(panel.id, index - 1) }] : []),
    ...(index < layoutStore.visiblePanels.length - 1
      ? [{ label: 'Move down', icon: 'down' as const, action: () => layoutStore.movePanel(panel.id, index + 2) }]
      : []),
    { label: 'Delete section', icon: 'trash', action: () => layoutStore.deletePanel(panel.id), danger: true },
  ]);
</script>

<section
  bind:this={section}
  data-panel
  class="relative min-w-0 rounded-xl border bg-[var(--surface)] {tint ? 'tinted' : ''} {dropBefore ? 'panel-drop-before' : ''} transition-colors {target !== null ? 'border-[var(--accent)]' : layoutStore.highlightId === panel.id ? 'flash border-[var(--accent)]' : 'border-[var(--border)]'} {draggingPanel ? 'opacity-40' : ''}"
  style={tint ? `--panel-tint: ${tint}` : undefined}
  aria-labelledby="panel-title-{panel.id}"
  ondragover={onDragOver}
  ondragleave={onDragLeave}
  ondrop={onDrop}
>
  <div class="flex items-center gap-1 pr-2">
    <span
      class="ml-1.5 flex h-7 w-4 shrink-0 cursor-grab items-center justify-center text-[var(--muted)] opacity-50 hover:opacity-100 active:cursor-grabbing"
      draggable={!search.active}
      role="img"
      aria-label="Drag to reorder section"
      title="Drag to reorder"
      ondragstart={(e) => {
        dnd.start(e, { kind: 'panel', panelId: panel.id });
        e.dataTransfer?.setDragImage(section, 24, 20);
      }}
      ondragend={() => dnd.end()}
    >
      <svg viewBox="0 0 8 14" class="h-3.5 w-2" fill="currentColor" aria-hidden="true"
        ><circle cx="2" cy="2" r="1.2" /><circle cx="6" cy="2" r="1.2" /><circle cx="2" cy="7" r="1.2" /><circle cx="6" cy="7" r="1.2" /><circle cx="2" cy="12" r="1.2" /><circle cx="6" cy="12" r="1.2" /></svg
      >
    </span>
    {#if renaming}
      <div class="flex flex-1 items-center gap-2 py-2 pr-4 pl-1">
        <svg class="size-4 shrink-0 text-[var(--muted)]" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 6l4 4 4-4" /></svg>
        <input
          id="panel-title-{panel.id}"
          class="min-w-0 flex-1 rounded-md border border-[var(--accent)] bg-[var(--surface)] px-2 py-1 text-base font-bold outline-none"
          value={panel.title}
          aria-label="Section name"
          use:focusSelect
          onkeydown={onRenameKey}
          onblur={(e) => layoutStore.renamePanel(panel.id, e.currentTarget.value)}
        />
      </div>
    {:else}
      <h2 class="min-w-0 flex-1">
        <button
          type="button"
          id="panel-title-{panel.id}"
          class="flex w-full items-center gap-2 py-3 pr-2 pl-1 text-left text-base font-bold tracking-[-0.01em]"
          aria-expanded={!collapsed}
          aria-controls={bodyId}
          title="Double-click to rename"
          onclick={() => !search.active && layoutStore.toggleCollapsed(panel.id)}
          ondblclick={() => (layoutStore.renamingPanelId = panel.id)}
        >
          <svg
            class="size-4 shrink-0 text-[var(--muted)] transition-transform {collapsed ? '-rotate-90' : ''}"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            aria-hidden="true"><path d="M4 6l4 4 4-4" /></svg>
          <span class="truncate">{panel.title}</span>
          {#if collapsed}
            <span class="ml-0.5 shrink-0 rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-xs font-medium text-[var(--muted)]" data-count
              >{panel.cards.length} shortcut{panel.cards.length === 1 ? '' : 's'}</span
            >
          {:else}
            <span class="ml-0.5 text-xs font-normal text-[var(--muted)]" data-count
              >{search.active && cards.length !== panel.cards.length ? `${cards.length} of ${panel.cards.length}` : panel.cards.length}</span
            >
          {/if}
          {#if panel.local}
            <span class="flex shrink-0 items-center text-[var(--muted)]" title="Kept on this device only, not synced">
              <Icon name="device" class="size-3.5" /><span class="sr-only">(this device only)</span>
            </span>
          {:else if shownOn}
            <span class="flex shrink-0 items-center text-[var(--muted)]" title="Shown on {shownOn}">
              <Icon name="devices" class="size-3.5" /><span class="sr-only">(shown on {shownOn})</span>
            </span>
          {/if}
        </button>
      </h2>
    {/if}
    {#if panel.cards.length}
      <button
        type="button"
        class="flex size-7 shrink-0 items-center justify-center rounded-md text-[var(--muted)] hover:bg-[var(--border)] hover:text-[var(--text)]"
        aria-label="Open all {panel.cards.length} shortcuts in {panel.title} in new tabs"
        title="Open all in new tabs"
        onclick={() => layoutStore.openAll(panel.id)}
      >
        <Icon name="openAll" class="size-4" />
      </button>
    {/if}
    <Menu id={panel.id} label="Options for section {panel.title}" {items} />
  </div>

  {#if !collapsed}
    <div id={bodyId} class="px-4 pb-4">
      {#if panel.cards.length === 0}
        <p class="mb-3 text-sm text-[var(--muted)]">Drag a tab from the right, or click + to add a shortcut.</p>
      {/if}
      <ul
        bind:this={list}
        class="grid gap-3 {settingsStore.value.density === 'compact' ? 'grid-cols-[repeat(auto-fill,minmax(160px,1fr))]' : 'grid-cols-[repeat(auto-fill,minmax(200px,1fr))]'}"
      >
        {#each cards as card, i (card.id)}
          <li data-card class="relative {target === i ? 'drop-before' : ''}"><CardView {card} panelId={panel.id} /></li>
        {/each}
        <li class="relative {target === panel.cards.length ? 'drop-before' : ''}" hidden={search.active}>
          <button
            type="button"
            class="flex h-full min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--border)] text-sm text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
            onclick={() => ui.openAdd(panel.id)}
          >
            <span class="text-lg leading-none" aria-hidden="true">+</span> Add shortcut
          </button>
        </li>
      </ul>
    </div>
  {/if}
</section>
