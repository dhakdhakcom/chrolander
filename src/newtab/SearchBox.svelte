<script lang="ts">
  import { layoutStore } from '../lib/layout.svelte';
  import { search, shownCards } from '../lib/search.svelte';
  import { settingsStore } from '../lib/settings.svelte';
  import { cardLinks } from '../lib/keynav';

  let input = $state<HTMLInputElement>();

  /** Somewhere typing means something else: a text field, an open dialog or menu. */
  function busy(t: EventTarget | null): boolean {
    if (t instanceof Element && t.closest('input, textarea, select, [contenteditable], dialog, [popover]')) return true;
    return !!document.querySelector('dialog[open], :popover-open');
  }

  /** "/" or any letter or digit typed on the page goes to the search box. */
  function onWindowKey(e: KeyboardEvent) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing || !input) return;
    if (busy(e.target)) return;
    if (e.key === '/') {
      e.preventDefault();
      input.focus();
      input.select();
    } else if (e.key.length === 1 && /\S/.test(e.key)) {
      // Focusing during keydown lets the browser type this key into the box.
      input.focus();
    }
  }

  function openFirst(e: KeyboardEvent) {
    const first = layoutStore.visiblePanels.flatMap(shownCards)[0];
    if (!first) return;
    const background = e.ctrlKey || e.metaKey || settingsStore.value.openIn === 'background';
    void chrome.tabs.create({ url: first.url, active: !background });
  }

  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      if (search.query) search.clear();
      else input?.blur();
      e.preventDefault();
    } else if (e.key === 'Enter' && search.active) {
      e.preventDefault();
      openFirst(e);
    } else if (e.key === 'ArrowDown') {
      const first = cardLinks()[0];
      if (first) {
        e.preventDefault();
        first.focus();
      }
    }
  }
</script>

<svelte:window onkeydown={onWindowKey} />

<div class="relative w-full max-w-md min-w-0" role="search">
  <svg viewBox="0 0 20 20" class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[var(--muted)]" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"
    ><circle cx="8.5" cy="8.5" r="5.5" /><path d="M13 13l4.5 4.5" /></svg
  >
  <input
    bind:this={input}
    bind:value={search.query}
    type="search"
    data-search
    class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] pr-9 pl-9 text-sm outline-none placeholder:text-[var(--muted)] focus:border-[var(--accent)] [&::-webkit-search-cancel-button]:hidden"
    placeholder="Search shortcuts and tabs"
    aria-label="Search shortcuts and open tabs"
    aria-keyshortcuts="/"
    autocomplete="off"
    spellcheck="false"
    onkeydown={onKey}
  />
  {#if search.query}
    <button
      type="button"
      class="absolute top-1/2 right-1.5 flex size-6 -translate-y-1/2 items-center justify-center rounded text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
      aria-label="Clear search"
      onclick={() => {
        search.clear();
        input?.focus();
      }}
    >
      <svg viewBox="0 0 16 16" class="size-3.5" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
    </button>
  {:else}
    <kbd class="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 rounded border border-[var(--border)] px-1.5 font-sans text-[11px] text-[var(--muted)]" aria-hidden="true">/</kbd>
  {/if}
</div>
