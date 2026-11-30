<script lang="ts">
  import { dnd } from '../lib/dnd.svelte';
  import { layoutStore } from '../lib/layout.svelte';
  import { tabsStore, type TabInfo } from '../lib/tabs.svelte';
  import { metaStore } from '../lib/meta.svelte';
  import { faviconUrl, isAllowedUrl, normalizeUrl } from '../lib/url';
  import Menu, { type MenuItem } from './Menu.svelte';
  import { search } from '../lib/search.svelte';

  /** Tabs drawn per window: the matches while searching. Empty windows are left out. */
  const shown = $derived(
    tabsStore.groups
      .map((g, i) => ({ group: g, n: i + 1, tabs: search.active ? g.tabs.filter((t) => search.matches(t.title, t.url)) : g.tabs }))
      .filter((g) => g.tabs.length),
  );

  /** Up and down arrows move between tabs in the list. */
  function onTabKey(e: KeyboardEvent) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const all = [...document.querySelectorAll<HTMLElement>('[data-tab-button]')];
    const i = all.indexOf(e.currentTarget as HTMLElement);
    const to = all[e.key === 'ArrowDown' ? i + 1 : i - 1];
    if (to) {
      e.preventDefault();
      to.focus();
    }
  }

  const total = $derived(tabsStore.groups.reduce((n, g) => n + g.tabs.length, 0));
  const isSaved = (t: TabInfo) => layoutStore.savedUrls.has(normalizeUrl(t.url));

  /** Keyboard alternative to dragging a tab into a section. */
  function saveTo(tab: TabInfo, panelId: string) {
    const p = layoutStore.panel(panelId);
    if (!p) return;
    const { added } = layoutStore.addCard(panelId, tab.url);
    if (!added) layoutStore.showToast(`Already in ${p.title}`);
    else {
      if (tab.title && tab.title !== tab.url) metaStore.set(tab.url, { title: tab.title }, { onlyIfMissing: true });
      layoutStore.showToast(`Saved to ${p.title}`);
    }
  }

  const saveItems = (tab: TabInfo): MenuItem[] =>
    layoutStore.visiblePanels.map((p) => ({ label: `Save to ${p.title}`, icon: 'plus', action: () => saveTo(tab, p.id) }));
</script>

<aside
  class="flex w-72 shrink-0 flex-col border-l border-[var(--border)] bg-[var(--surface)]"
  aria-label="Open tabs"
>
  <div class="flex items-baseline justify-between px-4 pt-5 pb-3">
    <h2 class="text-sm font-semibold">Open tabs</h2>
    <span class="sr-only">Drag a tab into a section to save it, or drag a window heading to save all its tabs.</span>
    <span class="text-xs text-[var(--muted)]">{search.active ? `${shown.reduce((n, g) => n + g.tabs.length, 0)} of ${total}` : total}</span>
  </div>

  <div class="flex-1 overflow-y-auto px-2 pb-4">
    {#if search.active && !shown.length}
      <p class="px-2 pt-2 text-sm text-[var(--muted)]">No open tabs match.</p>
    {/if}
    {#each shown as { group, n: winNo, tabs } (group.windowId)}
      {@const saveable = group.tabs.filter((t) => /^https?:/i.test(t.url))}
      <div
        class="group/win mx-0 mt-2 flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium tracking-wide text-[var(--muted)] uppercase {saveable.length ? 'cursor-grab hover:bg-[var(--surface-2)] hover:text-[var(--text)] active:cursor-grabbing' : ''}"
        draggable={saveable.length > 0}
        role="group"
        aria-label="{group.current ? 'This window' : `Window ${winNo}`}, {group.tabs.length} tabs"
        title={saveable.length ? `Drag into a section to save all ${saveable.length} tabs` : undefined}
        ondragstart={(e) =>
          dnd.start(
            e,
            { kind: 'window', tabs: saveable.map((t) => ({ url: t.url, title: t.title })) },
            saveable.map((t) => t.url).join('\n'),
          )}
        ondragend={() => dnd.end()}
      >
        {#if saveable.length}
          <svg viewBox="0 0 8 14" class="h-3 w-[7px] shrink-0 opacity-50 group-hover/win:opacity-100" fill="currentColor" aria-hidden="true"
            ><circle cx="2" cy="2" r="1.2" /><circle cx="6" cy="2" r="1.2" /><circle cx="2" cy="7" r="1.2" /><circle cx="6" cy="7" r="1.2" /><circle cx="2" cy="12" r="1.2" /><circle cx="6" cy="12" r="1.2" /></svg
          >
        {/if}
        <span class="flex-1 truncate">{group.current ? 'This window' : `Window ${winNo}`}</span>
        <span class="font-normal normal-case tracking-normal">{group.tabs.length}</span>
      </div>
      <ul>
        {#each tabs as tab (tab.id)}
          <li
            class="group relative"
            draggable="true"
            ondragstart={(e) => dnd.start(e, { kind: 'tab', url: tab.url, title: tab.title }, tab.url)}
            ondragend={() => dnd.end()}
          >
            <button
              type="button"
              class="flex w-full items-center gap-2.5 rounded-md py-1.5 pr-14 pl-2 text-left hover:bg-[var(--surface-2)] {tab.active && group.current ? 'bg-[var(--surface-2)]' : ''}"
              title={tab.url}
              data-tab-button
              onclick={() => tabsStore.focus(tab)}
              onkeydown={onTabKey}
            >
              <img src={faviconUrl(tab.url, 16)} alt="" width="16" height="16" class="size-4 shrink-0" />
              <span class="min-w-0 flex-1 truncate text-[13px]">{tab.title}</span>
              {#if isSaved(tab)}
                <span class="size-1.5 shrink-0 rounded-full bg-[var(--accent)]" title="Saved as a card"></span>
                <span class="sr-only">(saved)</span>
              {/if}
            </button>
            {#if isAllowedUrl(tab.url) && layoutStore.visiblePanels.length}
              <div class="absolute top-1/2 right-7 hidden -translate-y-1/2 group-focus-within:block group-hover:block has-[:popover-open]:block">
                <Menu id="tab-{tab.id}" label="Save {tab.title} as a shortcut" items={saveItems(tab)} />
              </div>
            {/if}
            <button
              type="button"
              class="absolute top-1/2 right-1 hidden size-6 -translate-y-1/2 items-center justify-center rounded text-[var(--muted)] group-focus-within:flex group-hover:flex hover:bg-[var(--border)] hover:text-[var(--text)]"
              aria-label="Close tab {tab.title}"
              onclick={() => tabsStore.close(tab)}
            >
              <svg viewBox="0 0 16 16" class="size-3.5" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
            </button>
          </li>
        {/each}
      </ul>
    {/each}
  </div>
</aside>
