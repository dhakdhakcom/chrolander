<script lang="ts">
  import { reviewStore, reviewUrl } from '../lib/review.svelte';
</script>

{#if reviewStore.visible}
  <div
    class="fixed bottom-5 left-5 z-10 flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] py-1 pr-1 pl-4 text-sm shadow-lg"
    role="status"
  >
    <span class="text-[var(--muted)]">Enjoying Chrolander?</span>
    <a
      href={reviewUrl()}
      target="_blank"
      rel="noopener"
      class="rounded-full px-2 py-1 font-semibold text-[var(--accent)] hover:underline"
      onclick={() => reviewStore.dismiss()}>Rate it</a
    >
    <button
      type="button"
      class="flex size-7 items-center justify-center rounded-full text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
      aria-label="No thanks"
      title="No thanks"
      onclick={() => reviewStore.dismiss()}>✕</button
    >
  </div>
{/if}
