<script lang="ts">
  import { layoutStore } from '../lib/layout.svelte';
</script>

<div class="pointer-events-none fixed inset-x-0 bottom-5 flex justify-center" aria-live="polite">
  {#if layoutStore.toast}
    {#key layoutStore.toast.id}
      <div
        class="pointer-events-auto flex items-center gap-4 rounded-lg bg-[#1b1f24] py-2.5 pr-2.5 pl-4 text-sm text-white shadow-xl dark:bg-[#e8eaee] dark:text-[#1b1f24]"
      >
        <span>{layoutStore.toast.message}</span>
        {#if layoutStore.toast.undo}
          <button
            type="button"
            class="rounded-md px-2.5 py-1 font-semibold text-[#8fb3ff] hover:bg-white/10 dark:text-[#2f6fed] dark:hover:bg-black/5"
            onclick={() => layoutStore.toast?.undo?.()}>{layoutStore.toast.actionLabel ?? 'Undo'}</button
          >
        {/if}
        <button
          type="button"
          class="rounded-md px-1.5 py-1 opacity-70 hover:opacity-100"
          aria-label="Dismiss"
          onclick={() => layoutStore.dismissToast()}>✕</button
        >
      </div>
    {/key}
  {/if}
</div>
