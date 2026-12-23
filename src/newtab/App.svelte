<script lang="ts">
  import { onMount } from 'svelte';
  import { dnd } from '../lib/dnd.svelte';
  import { layoutStore } from '../lib/layout.svelte';
  import { metaStore } from '../lib/meta.svelte';
  import { tabsStore } from '../lib/tabs.svelte';
  import { trashStore } from '../lib/trash.svelte';
  import { settingsStore } from '../lib/settings.svelte';
  import { updateStore } from '../lib/update.svelte';
  import { insertionIndex } from '../lib/dnd.svelte';
  import { parseUserUrl } from '../lib/url';
  import AccessBanner from './AccessBanner.svelte';
  import CardDialog from './CardDialog.svelte';
  import Logo from './Logo.svelte';
  import PanelView from './PanelView.svelte';
  import TabsPanel from './TabsPanel.svelte';
  import ToastView from './ToastView.svelte';
  import ReviewPrompt from './ReviewPrompt.svelte';
  import { reviewStore } from '../lib/review.svelte';
  import TrashDialog from './TrashDialog.svelte';
  import VisibilityDialog from './VisibilityDialog.svelte';
  import Icon from './Icon.svelte';
  import SearchBox from './SearchBox.svelte';
  import { search, shownCards } from '../lib/search.svelte';

  onMount(() => {
    void layoutStore
      .init()
      .then(() => reviewStore.init(layoutStore.layout.panels.reduce((n, p) => n + p.cards.length, 0)))
      .catch(() => {});
    void metaStore.init();
    void tabsStore.init();
    void trashStore.init();
    void updateStore.init();
  });

  // Fetch details for any card that has never been fetched on this machine.
  $effect(() => {
    if (!metaStore.siteAccess || !layoutStore.ready) return;
    metaStore.fetchMissing(layoutStore.visiblePanels.flatMap((p) => p.cards.map((c) => c.url)));
  });

  let stack = $state<HTMLElement>();

  /** "Collapse all" while any section is open, else "Expand all". */
  const anyOpen = $derived(layoutStore.visiblePanels.some((p) => !p.collapsed));

  /** While searching, only sections with a match are drawn. */
  const drawnPanels = $derived(
    search.active ? layoutStore.visiblePanels.filter((p) => shownCards(p).length) : layoutStore.visiblePanels,
  );

  function onPanelDragOver(e: DragEvent) {
    if (dnd.item?.kind !== 'panel' || !stack) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
    const i = insertionIndex([...stack.querySelectorAll(':scope > [data-panel]')], e.clientX, e.clientY);
    if (dnd.panelTarget !== i) dnd.panelTarget = i;
  }

  const colClass = { 1: 'grid-cols-1', 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-2 xl:grid-cols-3', 4: 'lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4' } as const;

  function onPanelDragOverEnd(e: DragEvent) {
    if (dnd.item?.kind !== 'panel') return;
    e.preventDefault();
    dnd.panelTarget = layoutStore.visiblePanels.length;
  }

  function onPanelDrop(e: DragEvent) {
    const item = dnd.item;
    if (item?.kind !== 'panel') return;
    e.preventDefault();
    const i = dnd.panelTarget;
    dnd.end();
    if (i !== null) layoutStore.movePanel(item.panelId, i);
  }

  /** Pasting a URL anywhere outside a text field adds it to the first panel. */
  function onPaste(e: ClipboardEvent) {
    const t = e.target;
    if (t instanceof Element && t.closest('input, textarea, [contenteditable], dialog')) return;
    const url = parseUserUrl(e.clipboardData?.getData('text/plain') ?? '');
    if (!url) return;
    e.preventDefault();
    const first = layoutStore.visiblePanels[0] ?? layoutStore.panel(layoutStore.addPanel('Favorites'));
    if (!first) return;
    layoutStore.renamingPanelId = null;
    const { added } = layoutStore.addCard(first.id, url);
    layoutStore.showToast(added ? `Added to ${first.title}` : `Already in ${first.title}`);
  }
</script>

<svelte:window onpaste={onPaste} />

<div class="flex h-full">
  <main class="min-w-0 flex-1 overflow-y-auto px-6 py-6 md:px-10">
    <header class="mb-8 flex items-center justify-between gap-4">
      <div class="flex shrink-0 items-center gap-3">
        <Logo size={40} />
        <div class="leading-none">
          <h1 class="wordmark text-[1.85rem] font-extrabold tracking-[-0.035em]">Chrolander</h1>
          <p class="mt-1 text-xs font-medium tracking-wide text-[var(--muted)]">Your Chrome landing page</p>
        </div>
      </div>
      <SearchBox />
      <div class="flex shrink-0 items-center gap-1">
      {#if updateStore.ready}
        <button
          type="button"
          class="mr-1 rounded-full bg-[var(--accent)] px-3 py-1 text-xs font-semibold text-[var(--on-accent)] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          title="A new version of Chrolander is ready. Click to switch to it now."
          onclick={() => updateStore.applyNow()}>Update ready</button
        >
      {/if}
      {#if layoutStore.visiblePanels.length > 1}
        <button
          type="button"
          class="flex size-8 items-center justify-center rounded-md text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
          aria-label={anyOpen ? 'Collapse all sections' : 'Expand all sections'}
          title={anyOpen ? 'Collapse all sections' : 'Expand all sections'}
          onclick={() => layoutStore.setAllCollapsed(anyOpen)}
        >
          <Icon name={anyOpen ? 'collapseAll' : 'expandAll'} class="size-[18px]" />
        </button>
      {/if}
      <button
        type="button"
        class="relative flex size-8 items-center justify-center rounded-md text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
        aria-label={trashStore.entries.length ? `Trash, ${trashStore.entries.length} item${trashStore.entries.length === 1 ? '' : 's'}` : 'Trash'}
        title="Trash"
        onclick={() => (trashStore.open = true)}
      >
        <Icon name="trash" class="size-[18px]" />
        {#if trashStore.entries.length}
          <span
            class="absolute -top-0.5 -right-0.5 min-w-4 rounded-full bg-[var(--accent)] px-1 text-center text-[10px] leading-4 font-semibold text-[var(--on-accent)]"
            aria-hidden="true">{trashStore.entries.length > 99 ? '99+' : trashStore.entries.length}</span
          >
        {/if}
      </button>
      <button
        type="button"
        class="flex size-8 items-center justify-center rounded-md text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
        aria-label="Settings"
        title="Settings"
        onclick={() => chrome.tabs.create({ url: chrome.runtime.getURL('settings.html') })}
      >
        <svg viewBox="0 0 20 20" class="size-[18px]" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"
          ><circle cx="10" cy="10" r="2.6" /><path
            d="M10 1.8v2.1M10 16.1v2.1M18.2 10h-2.1M3.9 10H1.8M15.8 4.2l-1.5 1.5M5.7 14.3l-1.5 1.5M15.8 15.8l-1.5-1.5M5.7 5.7 4.2 4.2"
          /><circle cx="10" cy="10" r="5.6" /></svg
        >
      </button>
      </div>
    </header>

    {#if layoutStore.ready}
      <AccessBanner />
      <div
        bind:this={stack}
        class="relative grid items-start gap-4 {colClass[settingsStore.value.columns]}"
        data-cols={settingsStore.value.columns}
        role="list"
        aria-label="Sections"
        ondragover={onPanelDragOver}
        ondrop={onPanelDrop}
      >
        {#each drawnPanels as panel, i (panel.id)}
          <PanelView {panel} index={layoutStore.visiblePanels.indexOf(panel)} dropBefore={!search.active && dnd.panelTarget === i} />
        {/each}
      </div>
      {#if search.active && !drawnPanels.length}
        <p class="py-6 text-sm text-[var(--muted)]" role="status">No shortcuts match “{search.query.trim()}”.</p>
      {/if}
      <div class="mt-4 mb-20 flex flex-wrap items-center gap-4">
      <button
        type="button"
        class="btn-brand inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] {dnd.panelTarget === layoutStore.visiblePanels.length ? 'ring-4 ring-[color-mix(in_srgb,var(--accent)_35%,transparent)]' : ''}"
        ondragover={onPanelDragOverEnd}
        ondrop={onPanelDrop}
        onclick={() => layoutStore.addPanel()}
      >
        <span class="text-base leading-none" aria-hidden="true">+</span> New Section
      </button>
      {#if layoutStore.hiddenCount}
        <a
          href={chrome.runtime.getURL('settings.html#devices')}
          target="_blank"
          class="text-sm text-[var(--muted)] hover:text-[var(--text)] hover:underline"
          >{layoutStore.hiddenCount} section{layoutStore.hiddenCount === 1 ? ' is' : 's are'} hidden on this device</a
        >
      {/if}
      </div>
    {/if}
  </main>

  {#if settingsStore.value.showTabs}
    <TabsPanel />
  {/if}
</div>

<CardDialog />
<TrashDialog />
<VisibilityDialog />
<ToastView />
<ReviewPrompt />
