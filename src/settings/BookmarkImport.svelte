<script lang="ts">
  import { foldersToPanels, readBookmarkFolders, type BookmarkFolder } from '../lib/bookmarks';
  import { layoutStore } from '../lib/layout.svelte';
  import { normalizeUrl } from '../lib/url';

  let folders = $state<BookmarkFolder[] | null>(null);
  let picked = $state<Record<string, boolean>>({});
  let status = $state<{ text: string; error?: boolean } | null>(null);
  let added = $state<string[] | null>(null);
  let busy = $state(false);

  const chosen = $derived(folders?.filter((f) => picked[f.id]) ?? []);
  const chosenLinks = $derived(chosen.reduce((n, f) => n + f.links.length, 0));

  async function start() {
    status = null;
    added = null;
    let got: BookmarkFolder[] | null;
    try {
      got = await readBookmarkFolders();
    } catch {
      status = { text: 'Couldn’t read your bookmarks. Try again.', error: true };
      return;
    }
    if (!got) {
      status = { text: 'Bookmark access wasn’t allowed, so nothing was imported.' };
      return;
    }
    if (!got.length) {
      status = { text: 'You have no bookmark folders with links in them.' };
      return;
    }
    folders = got;
    picked = {};
  }

  /** Keep bookmark titles as the cards' titles on this computer, without replacing fetched ones. */
  async function keepTitles(list: BookmarkFolder[]) {
    const titles = new Map<string, string>();
    for (const f of list) {
      for (const l of f.links) {
        const k = 'm:' + normalizeUrl(l.url);
        if (l.title && l.title !== l.url && !titles.has(k)) titles.set(k, l.title);
      }
    }
    if (!titles.size) return;
    const existing = await chrome.storage.local.get([...titles.keys()]);
    const items: Record<string, unknown> = {};
    for (const [k, title] of titles) if (!(existing[k] as { title?: string } | undefined)?.title) items[k] = { ...(existing[k] ?? {}), title };
    if (Object.keys(items).length) await chrome.storage.local.set(items);
  }

  async function importChosen() {
    if (!chosen.length || busy) return;
    busy = true;
    const panels = foldersToPanels($state.snapshot(chosen) as BookmarkFolder[]);
    try {
      await keepTitles($state.snapshot(chosen) as BookmarkFolder[]);
      await layoutStore.appendPanels(panels);
      const n = panels.reduce((k, p) => k + p.cards.length, 0);
      added = panels.map((p) => p.id);
      status = { text: `Added ${panels.length} section${panels.length === 1 ? '' : 's'} with ${n} shortcut${n === 1 ? '' : 's'} to the end of your new tab page.` };
      folders = null;
    } catch (err) {
      status = { text: `Nothing was imported. ${layoutStore.saveErrorMessage(err)} Try fewer folders.`, error: true };
    } finally {
      busy = false;
    }
  }

  async function undo() {
    if (!added) return;
    try {
      await layoutStore.removePanels(added);
      added = null;
      status = { text: 'Bookmark import undone.' };
    } catch (err) {
      status = { text: `Couldn’t undo. ${layoutStore.saveErrorMessage(err)}`, error: true };
    }
  }

  function setAll(on: boolean) {
    picked = Object.fromEntries((folders ?? []).map((f) => [f.id, on]));
  }
</script>

<div class="mt-8">
  <h3 class="mb-1 text-sm font-semibold">Import Chrome bookmarks</h3>
  <p class="mb-3 text-sm text-[var(--muted)]">
    Turn bookmark folders into sections. Chrome asks you to allow access to your bookmarks once. Chrolander reads them, then gives the
    access back straight away.
  </p>
  {#if !folders}
    <button
      type="button"
      class="rounded-md border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm font-medium hover:bg-[var(--surface-2)]"
      onclick={start}>Import Chrome bookmarks…</button
    >
  {:else}
    <div class="rounded-xl border border-[var(--border)] bg-[var(--surface)]">
      <div class="flex items-center justify-between gap-3 border-b border-[var(--border)] px-4 py-2.5 text-sm">
        <span class="font-medium">Choose folders <span class="font-normal text-[var(--muted)]">({folders.length})</span></span>
        <span class="flex gap-3 text-xs">
          <button type="button" class="font-medium text-[var(--accent)] hover:underline" onclick={() => setAll(true)}>Select all</button>
          <button type="button" class="font-medium text-[var(--accent)] hover:underline" onclick={() => setAll(false)}>Clear</button>
        </span>
      </div>
      <ul class="max-h-80 divide-y divide-[var(--border)] overflow-y-auto">
        {#each folders as f (f.id)}
          <li>
            <label class="flex cursor-pointer items-center gap-3 px-4 py-2 text-sm hover:bg-[var(--surface-2)]">
              <input type="checkbox" class="size-4 accent-[var(--accent)]" bind:checked={picked[f.id]} />
              <span class="min-w-0 flex-1 truncate" title={f.path}>{f.path}</span>
              <span class="shrink-0 text-xs text-[var(--muted)]">{f.links.length}</span>
            </label>
          </li>
        {/each}
      </ul>
      <div class="flex flex-wrap items-center gap-2 border-t border-[var(--border)] px-4 py-3">
        <button
          type="button"
          class="rounded-md bg-[var(--accent)] px-3.5 py-2 text-sm font-medium text-[var(--on-accent)] hover:opacity-90 disabled:opacity-50"
          disabled={!chosen.length || busy}
          onclick={importChosen}
          >{chosen.length ? `Add ${chosen.length} folder${chosen.length === 1 ? '' : 's'} (${chosenLinks} links)` : 'Add folders'}</button
        >
        <button type="button" class="rounded-md px-3 py-2 text-sm font-medium text-[var(--muted)] hover:bg-[var(--surface-2)]" onclick={() => (folders = null)}
          >Cancel</button
        >
        <span class="text-xs text-[var(--muted)]">Each folder becomes a section. Links in subfolders go in their own sections.</span>
      </div>
    </div>
  {/if}
  <div aria-live="polite">
    {#if status}
      <p class="mt-3 flex flex-wrap items-center gap-3 text-sm {status.error ? 'text-red-600 dark:text-red-400' : ''}">
        {status.text}
        {#if added && !status.error}
          <button type="button" class="font-semibold text-[var(--accent)] hover:underline" onclick={undo}>Undo</button>
        {/if}
      </p>
    {/if}
  </div>
</div>
