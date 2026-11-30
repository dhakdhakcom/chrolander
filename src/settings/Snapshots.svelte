<script lang="ts">
  import { onMount } from 'svelte';
  import { layoutStore } from '../lib/layout.svelte';
  import { describeSnapshot, listSnapshots, MAX_SNAPSHOTS, REASON_LABELS, type Snapshot } from '../lib/snapshots';
  import type { Layout } from '../lib/types';

  let list = $state<Snapshot[]>([]);
  let status = $state<{ text: string; error?: boolean } | null>(null);
  let undoLayout = $state<Layout | null>(null);

  const refresh = async () => (list = await listSnapshots());
  onMount(() => {
    void refresh();
    const onChange = (changes: Record<string, unknown>, area: string) => {
      if (area === 'local' && 'S' in changes) void refresh();
    };
    chrome.storage.onChanged.addListener(onChange);
    return () => chrome.storage.onChanged.removeListener(onChange);
  });

  const fmt = new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

  async function restore(s: Snapshot) {
    try {
      undoLayout = await layoutStore.replace($state.snapshot(s.layout) as Layout, 'restore');
      status = { text: `Restored the layout from ${fmt.format(s.at)}. Your layout before that was kept as a snapshot too.` };
    } catch (err) {
      undoLayout = null;
      status = { text: `Couldn’t restore. ${layoutStore.saveErrorMessage(err)}`, error: true };
    }
  }

  async function undo() {
    if (!undoLayout) return;
    try {
      await layoutStore.replace($state.snapshot(undoLayout) as Layout);
      undoLayout = null;
      status = { text: 'Restore undone.' };
    } catch (err) {
      status = { text: `Couldn’t undo. ${layoutStore.saveErrorMessage(err)}`, error: true };
    }
  }
</script>

<div class="mt-8">
  <h3 class="mb-1 text-sm font-semibold">Automatic snapshots</h3>
  <p class="mb-3 text-sm text-[var(--muted)]">
    Chrolander keeps a copy of your sections once a day, and before every import or restore. The last {MAX_SNAPSHOTS} are kept on this
    computer only. Restoring replaces your current layout.
  </p>
  {#if list.length}
    <ul class="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)]">
      {#each list as s (s.id)}
        <li class="flex items-center gap-3 px-4 py-2.5 text-sm">
          <span class="min-w-0 flex-1">
            <span class="block font-medium">{fmt.format(s.at)}</span>
            <span class="text-xs text-[var(--muted)]">{REASON_LABELS[s.reason] ?? 'Snapshot'} · {describeSnapshot(s)}</span>
          </span>
          <button
            type="button"
            class="shrink-0 rounded-md border border-[var(--border)] px-2.5 py-1 text-xs font-medium hover:bg-[var(--surface-2)]"
            aria-label="Restore the layout from {fmt.format(s.at)}"
            onclick={() => restore(s)}>Restore</button
          >
        </li>
      {/each}
    </ul>
  {:else}
    <p class="rounded-xl border border-dashed border-[var(--border)] px-4 py-3 text-sm text-[var(--muted)]">
      No snapshots yet. The first one is taken the next time you open a new tab with at least one shortcut.
    </p>
  {/if}
  <div aria-live="polite">
    {#if status}
      <p class="mt-3 flex flex-wrap items-center gap-3 text-sm {status.error ? 'text-red-600 dark:text-red-400' : ''}">
        {status.text}
        {#if undoLayout && !status.error}
          <button type="button" class="font-semibold text-[var(--accent)] hover:underline" onclick={undo}>Undo restore</button>
        {/if}
      </p>
    {/if}
  </div>
</div>
