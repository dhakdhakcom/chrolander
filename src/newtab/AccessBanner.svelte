<script lang="ts">
  import { layoutStore } from '../lib/layout.svelte';
  import { metaStore } from '../lib/meta.svelte';

  const show = $derived(
    metaStore.siteAccess === false &&
      !metaStore.declined &&
      layoutStore.layout.panels.some((p) => p.cards.length > 0),
  );
</script>

{#if show}
  <div
    class="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm"
    role="region"
    aria-label="Card details"
  >
    <p class="min-w-0 flex-1">
      <span class="font-medium">Show a short description on each card?</span>
      <span class="text-[var(--muted)]">Chrolander needs permission to read the sites you save. It only reads their title and description.</span>
    </p>
    <div class="flex gap-2">
      <button type="button" class="rounded-md px-3 py-1.5 hover:bg-[var(--surface-2)]" onclick={() => metaStore.setDeclined(true)}
        >Not now</button
      >
      <button
        type="button"
        class="rounded-md bg-[var(--accent)] px-3 py-1.5 font-medium text-[var(--on-accent)] hover:opacity-90"
        onclick={() => void metaStore.requestAccess()}>Allow</button
      >
    </div>
  </div>
{/if}
