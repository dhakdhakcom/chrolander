<script lang="ts">
  import { deviceStore, lastSeenText } from '../lib/devices.svelte';
  import { layoutStore, visibilityOf } from '../lib/layout.svelte';
  import { ui } from '../lib/ui.svelte';

  let dialog: HTMLDialogElement;
  let kind = $state<'all' | 'local' | 'some'>('all');
  let chosen = $state<Set<string>>(new Set());

  const panel = $derived(ui.visibilityPanelId ? layoutStore.panel(ui.visibilityPanelId) : undefined);
  const error = $derived(kind === 'some' && !chosen.size ? 'Choose at least one device.' : '');

  $effect(() => {
    if (panel && !dialog.open) {
      const v = visibilityOf(panel);
      kind = v.kind;
      chosen = new Set(v.kind === 'some' ? v.devices.filter((id) => deviceStore.get(id)) : [deviceStore.thisId]);
      dialog.showModal();
    } else if (!panel && dialog.open) {
      dialog.close();
    }
  });

  function toggle(id: string, on: boolean) {
    const next = new Set(chosen);
    if (on) next.add(id);
    else next.delete(id);
    chosen = next;
    kind = 'some';
  }

  function close() {
    ui.visibilityPanelId = null;
  }

  function submit(e: SubmitEvent) {
    e.preventDefault();
    if (!panel || error) return;
    const id = panel.id;
    close();
    void layoutStore.setVisibility(id, kind === 'some' ? { kind, devices: [...chosen] } : { kind });
  }

  const optClass =
    'flex cursor-pointer gap-3 rounded-lg border px-3 py-2.5 text-sm has-[:checked]:border-[var(--accent)] has-[:checked]:bg-[color-mix(in_srgb,var(--accent)_8%,transparent)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--accent)] border-[var(--border)]';
</script>

<dialog
  bind:this={dialog}
  class="m-auto w-[min(30rem,calc(100vw-2rem))] rounded-xl border border-[var(--border)] bg-[var(--surface)] p-0 text-[var(--text)] shadow-2xl backdrop:bg-black/40"
  aria-labelledby="vis-dialog-title"
  onclose={close}
>
  <form class="flex flex-col gap-3 p-5" onsubmit={submit} novalidate>
    <h2 id="vis-dialog-title" class="text-base font-semibold">Show “{panel?.title}” on</h2>

    <div class="flex flex-col gap-2" role="radiogroup" aria-labelledby="vis-dialog-title">
      <label class={optClass}>
        <input type="radio" name="vis" value="all" bind:group={kind} class="mt-0.5 accent-[var(--accent)]" />
        <span><span class="block font-medium">All your devices</span><span class="text-[var(--muted)]">Syncs to every computer signed in to this Chrome profile.</span></span>
      </label>
      <label class={optClass}>
        <input type="radio" name="vis" value="local" bind:group={kind} class="mt-0.5 accent-[var(--accent)]" />
        <span><span class="block font-medium">This device only</span><span class="text-[var(--muted)]">Not synced. Stays in this computer’s storage and doesn’t use sync space.</span></span>
      </label>
      <label class={optClass}>
        <input type="radio" name="vis" value="some" bind:group={kind} class="mt-0.5 accent-[var(--accent)]" />
        <span><span class="block font-medium">Chosen devices</span><span class="text-[var(--muted)]">Syncs everywhere, but only shows on the devices you tick.</span></span>
      </label>
    </div>

    <fieldset class="ml-7 flex flex-col gap-1 {kind === 'some' ? '' : 'opacity-60'}" aria-label="Devices">
      {#each deviceStore.sorted as d (d.id)}
        <label class="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-sm hover:bg-[var(--surface-2)]">
          <input type="checkbox" class="size-4 accent-[var(--accent)]" checked={kind === 'some' && chosen.has(d.id)} onchange={(e) => toggle(d.id, e.currentTarget.checked)} />
          <span class="min-w-0 flex-1 truncate">{deviceStore.label(d.id)}</span>
          <span class="shrink-0 text-xs text-[var(--muted)]">{lastSeenText(d)}</span>
        </label>
      {/each}
    </fieldset>

    <p class="text-xs text-[var(--muted)]">
      A device appears in this list once Chrolander has opened on it. Rename or remove devices in
      <a class="text-[var(--accent)] hover:underline" href={chrome.runtime.getURL('settings.html#devices')} target="_blank">Settings</a>.
    </p>

    {#if error}
      <p class="text-sm text-red-600 dark:text-red-400" role="alert">{error}</p>
    {/if}

    <div class="flex justify-end gap-2 pt-1">
      <button type="button" class="rounded-md px-3 py-1.5 text-sm hover:bg-[var(--surface-2)]" onclick={close}>Cancel</button>
      <button
        type="submit"
        disabled={!!error}
        class="rounded-md bg-[var(--accent)] px-3 py-1.5 text-sm font-medium text-[var(--on-accent)] hover:opacity-90 disabled:opacity-50">Save</button
      >
    </div>
  </form>
</dialog>
