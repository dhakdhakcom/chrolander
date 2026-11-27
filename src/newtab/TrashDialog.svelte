<script lang="ts">
  import { layoutStore } from '../lib/layout.svelte';
  import { metaStore } from '../lib/meta.svelte';
  import { PURGE_DAYS, trashStore, type TrashEntry } from '../lib/trash.svelte';
  import { faviconUrl, hostname } from '../lib/url';
  import Icon from './Icon.svelte';

  let dialog: HTMLDialogElement;
  /** Inline status line with an optional undo (the page toast sits under the modal). */
  let note = $state<{ text: string; undo?: () => void } | null>(null);
  let noteTimer = 0;

  $effect(() => {
    if (trashStore.open && !dialog.open) {
      note = null;
      dialog.showModal();
    } else if (!trashStore.open && dialog.open) dialog.close();
  });

  function say(text: string, undo?: () => void) {
    clearTimeout(noteTimer);
    note = { text, undo };
    noteTimer = window.setTimeout(() => (note = null), 6000);
  }

  function title(e: TrashEntry): string {
    if (e.kind === 'panel') return e.panel.title;
    return e.card.name || metaStore.get(e.card.url)?.title || hostname(e.card.url);
  }

  function detail(e: TrashEntry): string {
    if (e.kind === 'panel') {
      const n = e.panel.cards.length;
      return `Section · ${n ? `${n} shortcut${n === 1 ? '' : 's'}` : 'empty'}`;
    }
    return `${hostname(e.card.url)} · from ${e.from.panelTitle}`;
  }

  const time = (t: number) => new Date(t).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

  function restore(e: TrashEntry) {
    const msg = layoutStore.restore(e.id, { quiet: true });
    if (msg) say(msg);
  }

  function deleteForever(e: TrashEntry) {
    const snap = $state.snapshot(e) as TrashEntry;
    trashStore.remove(e.id);
    say(`Deleted “${title(snap)}” forever`, () => {
      trashStore.putBack([snap]);
      note = null;
    });
  }

  function emptyTrash() {
    const was = trashStore.clear();
    say(`Deleted ${was.length} item${was.length === 1 ? '' : 's'} forever`, () => {
      trashStore.putBack(was);
      note = null;
    });
  }

  function preview(e: Extract<TrashEntry, { kind: 'panel' }>): string {
    const names = e.panel.cards.slice(0, 4).map((c) => c.name || hostname(c.url));
    return names.join(', ') + (e.panel.cards.length > 4 ? ', …' : '');
  }
</script>

<dialog
  bind:this={dialog}
  class="m-auto flex max-h-[min(40rem,calc(100vh-4rem))] w-[min(36rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] p-0 text-[var(--text)] shadow-2xl backdrop:bg-black/40 [&:not([open])]:hidden"
  aria-labelledby="trash-title"
  onclose={() => (trashStore.open = false)}
>
  <header class="flex items-center gap-3 border-b border-[var(--border)] px-5 py-4">
    <Icon name="trash" class="size-5 text-[var(--muted)]" />
    <div class="min-w-0 flex-1">
      <h2 id="trash-title" class="text-base font-semibold">Trash</h2>
      <p class="text-xs text-[var(--muted)]">Kept on this device for {PURGE_DAYS} days, then deleted for good.</p>
    </div>
    {#if trashStore.entries.length}
      <button
        type="button"
        class="rounded-md px-2.5 py-1.5 text-sm font-medium text-red-600 hover:bg-red-500/10 dark:text-red-400"
        onclick={emptyTrash}>Empty trash</button
      >
    {/if}
    <button
      type="button"
      class="flex size-8 items-center justify-center rounded-md text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
      aria-label="Close"
      onclick={() => (trashStore.open = false)}>✕</button
    >
  </header>

  <div class="min-h-0 flex-1 overflow-y-auto px-3 py-2">
    {#if !trashStore.entries.length}
      <div class="flex flex-col items-center gap-2 px-6 py-12 text-center text-sm text-[var(--muted)]">
        <Icon name="trash" class="size-8 opacity-50" />
        <p>Trash is empty. Deleted shortcuts and sections show up here.</p>
      </div>
    {:else}
      {#each trashStore.groups as g (g.day)}
        <section aria-labelledby="trash-day-{g.day}" class="py-1">
          <h3
            id="trash-day-{g.day}"
            class="sticky top-0 z-10 bg-[var(--surface)] px-2 pt-2 pb-1 text-xs font-semibold tracking-wide text-[var(--muted)] uppercase"
          >
            {g.label}
          </h3>
          <ul class="flex flex-col">
            {#each g.items as e (e.id)}
              <li class="group flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-[var(--surface-2)]">
                {#if e.kind === 'card'}
                  <img src={faviconUrl(e.card.url)} alt="" class="size-5 shrink-0 rounded" />
                {:else}
                  <span class="flex size-5 shrink-0 items-center justify-center text-[var(--accent)]"><Icon name="section" class="size-5" /></span>
                {/if}
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-medium">{title(e)}</p>
                  <p class="truncate text-xs text-[var(--muted)]">
                    {detail(e)}{#if e.kind === 'panel' && e.panel.cards.length}<span class="opacity-80">{' · '}{preview(e)}</span>{/if}
                  </p>
                </div>
                <span class="shrink-0 text-xs text-[var(--muted)] tabular-nums">{time(e.deletedAt)}</span>
                <button
                  type="button"
                  class="inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-sm font-medium text-[var(--accent)] hover:bg-[color-mix(in_srgb,var(--accent)_12%,transparent)]"
                  title="Put it back where it was"
                  onclick={() => restore(e)}><Icon name="restore" class="size-4" />Restore</button
                >
                <button
                  type="button"
                  class="flex size-7 shrink-0 items-center justify-center rounded-md text-[var(--muted)] hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400"
                  aria-label="Delete “{title(e)}” forever"
                  title="Delete forever"
                  onclick={() => deleteForever(e)}><Icon name="trash" class="size-4" /></button
                >
              </li>
            {/each}
          </ul>
        </section>
      {/each}
    {/if}
  </div>

  <footer class="min-h-11 border-t border-[var(--border)] px-5 py-2.5 text-sm" aria-live="polite">
    {#if note}
      <div class="flex items-center gap-3">
        <span class="flex-1 truncate">{note.text}</span>
        {#if note.undo}
          <button type="button" class="rounded-md px-2 py-0.5 font-semibold text-[var(--accent)] hover:bg-[var(--surface-2)]" onclick={note.undo}
            >Undo</button
          >
        {/if}
      </div>
    {:else}
      <span class="text-[var(--muted)]">{trashStore.entries.length} item{trashStore.entries.length === 1 ? '' : 's'}</span>
    {/if}
  </footer>
</dialog>
