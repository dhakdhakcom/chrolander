<script lang="ts">
  import { layoutStore } from '../lib/layout.svelte';
  import { metaStore } from '../lib/meta.svelte';
  import { ui } from '../lib/ui.svelte';
  import { parseUserUrl } from '../lib/url';

  let dialog: HTMLDialogElement;
  let url = $state('');
  let name = $state('');
  let error = $state('');

  const dlg = $derived(ui.cardDialog);
  const panelTitle = $derived(
    dlg?.mode === 'add' ? layoutStore.panel(dlg.panelId)?.title : undefined,
  );

  $effect(() => {
    if (dlg && !dialog.open) {
      url = dlg.mode === 'edit' ? dlg.url : '';
      name = dlg.mode === 'edit' ? dlg.name : '';
      error = '';
      dialog.showModal();
    } else if (!dlg && dialog.open) {
      dialog.close();
    }
  });

  function submit(e: SubmitEvent) {
    e.preventDefault();
    if (!dlg) return;
    const parsed = parseUserUrl(url);
    if (!parsed) {
      error = 'Enter a web address, like example.com or https://example.com/page';
      return;
    }
    if (dlg.mode === 'add') {
      // First card added by hand: ask for site access while we still have the user's click.
      if (metaStore.siteAccess === false && !metaStore.declined) void metaStore.requestAccess();
      const { added } = layoutStore.addCard(dlg.panelId, parsed, name);
      if (!added) {
        error = 'That address is already in this section.';
        return;
      }
    } else if (!layoutStore.updateCard(dlg.cardId, parsed, name)) {
      error = 'Another shortcut in this section already uses that address.';
      return;
    }
    ui.close();
  }
</script>

<dialog
  bind:this={dialog}
  class="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-xl border border-[var(--border)] bg-[var(--surface)] p-0 text-[var(--text)] shadow-2xl backdrop:bg-black/40"
  aria-labelledby="card-dialog-title"
  onclose={() => ui.close()}
>
  <form class="flex flex-col gap-4 p-5" onsubmit={submit} novalidate>
    <h2 id="card-dialog-title" class="text-base font-semibold">
      {dlg?.mode === 'edit' ? 'Edit shortcut' : `Add shortcut${panelTitle ? ` to ${panelTitle}` : ''}`}
    </h2>

    <label class="flex flex-col gap-1.5 text-sm">
      <span class="font-medium">Web address</span>
      <!-- svelte-ignore a11y_autofocus -->
      <input
        bind:value={url}
        oninput={() => (error = '')}
        type="text"
        inputmode="url"
        autocomplete="url"
        spellcheck="false"
        placeholder="example.com"
        required
        autofocus
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? 'card-dialog-error' : undefined}
        class="rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 outline-none focus:border-[var(--accent)]"
      />
    </label>

    <label class="flex flex-col gap-1.5 text-sm">
      <span class="font-medium">Friendly name <span class="font-normal text-[var(--muted)]">(optional)</span></span>
      <input
        bind:value={name}
        type="text"
        autocomplete="off"
        class="rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 outline-none focus:border-[var(--accent)]"
      />
    </label>

    {#if error}
      <p id="card-dialog-error" class="text-sm text-red-600 dark:text-red-400" role="alert">{error}</p>
    {/if}

    <div class="flex justify-end gap-2 pt-1">
      <button
        type="button"
        class="rounded-md px-3 py-1.5 text-sm hover:bg-[var(--surface-2)]"
        onclick={() => ui.close()}>Cancel</button
      >
      <button type="submit" class="rounded-md bg-[var(--accent)] px-3 py-1.5 text-sm font-medium text-[var(--on-accent)] hover:opacity-90"
        >{dlg?.mode === 'edit' ? 'Save' : 'Add'}</button
      >
    </div>
  </form>
</dialog>
