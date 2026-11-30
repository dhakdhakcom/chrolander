<script lang="ts">
  import { onMount } from 'svelte';
  import { downloadJson, makeBackup, parseBackup } from '../lib/backup';
  import { layoutStore, shownHere } from '../lib/layout.svelte';
  import { deviceStore, lastSeenText, MAX_DEVICE_NAME } from '../lib/devices.svelte';
  import { settingsStore, type Settings } from '../lib/settings.svelte';
  import type { Layout } from '../lib/types';
  import Logo from '../newtab/Logo.svelte';
  import { browserVersion, extensionVersion } from '../lib/about';
  import Faq from './Faq.svelte';
  import Feedback from './Feedback.svelte';
  import Legal from './Legal.svelte';
  import Snapshots from './Snapshots.svelte';
  import BookmarkImport from './BookmarkImport.svelte';

  onMount(() => void layoutStore.init());

  // #privacy and #terms show a policy page; any other hash scrolls the settings page.
  const docFromHash = () => (location.hash === '#privacy' ? 'privacy' : location.hash === '#terms' ? 'terms' : null);
  let doc = $state<'privacy' | 'terms' | null>(docFromHash());
  onMount(() => {
    const onHash = () => {
      const next = docFromHash();
      if (next !== doc) {
        doc = next;
        if (next) scrollTo(0, 0);
      }
    };
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  });
  $effect(() => {
    document.title = doc === 'privacy' ? 'Chrolander privacy policy' : doc === 'terms' ? 'Chrolander terms of service' : 'Chrolander settings';
  });

  const version = extensionVersion();
  const nav = [
    { id: 'general', label: 'General' },
    { id: 'devices', label: 'Devices' },
    { id: 'backup', label: 'Backup' },
    { id: 'help', label: 'Help' },
    { id: 'feedback', label: 'Feedback' },
    { id: 'about', label: 'About' },
  ];

  const s = $derived(settingsStore.value);
  let fileInput = $state<HTMLInputElement>();
  let status = $state<{ text: string; error?: boolean } | null>(null);
  let undoLayout = $state<{ layout: Layout; settings: Settings } | null>(null);

  function counts(l: Layout) {
    const cards = l.panels.reduce((n, p) => n + p.cards.length, 0);
    return `${l.panels.length} panel${l.panels.length === 1 ? '' : 's'} and ${cards} shortcut${cards === 1 ? '' : 's'}`;
  }

  function exportLayout() {
    const date = new Date().toISOString().slice(0, 10);
    downloadJson(makeBackup($state.snapshot(layoutStore.layout) as Layout, $state.snapshot(s) as Settings), `chrolander-${date}.json`);
    status = { text: `Exported ${counts(layoutStore.layout)}.` };
  }

  async function importFile(e: Event) {
    const file = (e.currentTarget as HTMLInputElement).files?.[0];
    (e.currentTarget as HTMLInputElement).value = '';
    if (!file) return;
    let parsed: ReturnType<typeof parseBackup>;
    try {
      parsed = parseBackup(await file.text());
    } catch (err) {
      status = { text: (err as Error).message, error: true };
      return;
    }
    const { layout, settings } = parsed;
    try {
      const prevSettings = $state.snapshot(s) as Settings;
      const prevLayout = await layoutStore.replace(layout, 'import');
      if (settings) settingsStore.update(settings);
      undoLayout = { layout: prevLayout, settings: prevSettings };
      status = { text: `Imported ${counts(layout)}. Your previous layout was replaced.` };
    } catch (err) {
      status = { text: `Nothing was imported. ${layoutStore.saveErrorMessage(err)}`, error: true };
    }
  }

  async function undoImport() {
    if (!undoLayout) return;
    try {
      await layoutStore.replace(undoLayout.layout);
    } catch (err) {
      status = { text: `Couldn’t undo the import. ${layoutStore.saveErrorMessage(err)}`, error: true };
      return;
    }
    settingsStore.update(undoLayout.settings);
    undoLayout = null;
    status = { text: 'Import undone. Your previous layout is back.' };
  }

  const hiddenHere = $derived(layoutStore.layout.panels.filter((p) => !shownHere(p)));

  function renameDevice(id: string, el: HTMLInputElement) {
    deviceStore.rename(id, el.value);
    el.value = deviceStore.get(id)?.name ?? el.value;
  }

  function showHereToo(panelId: string) {
    const p = layoutStore.panel(panelId);
    if (p?.devices) void layoutStore.setVisibility(panelId, { kind: 'some', devices: [...p.devices, deviceStore.thisId] });
  }

  type Opt<T> = { value: T; label: string };
  const themes: Opt<Settings['theme']>[] = [
    { value: 'system', label: 'Match system' },
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
  ];
  const densities: Opt<Settings['density']>[] = [
    { value: 'comfortable', label: 'Comfortable: name, description and domain' },
    { value: 'compact', label: 'Compact: icon and name only' },
  ];
  const columns: Opt<Settings['columns']>[] = [
    { value: 1, label: '1 column' },
    { value: 2, label: '2 columns' },
    { value: 3, label: '3 columns' },
    { value: 4, label: '4 columns' },
  ];
  const openIns: Opt<Settings['openIn']>[] = [
    { value: 'foreground', label: 'Switch to the new tab' },
    { value: 'background', label: 'Open in the background' },
  ];
</script>

{#snippet radios<T extends string | number>(name: string, legend: string, hint: string, opts: Opt<T>[], current: T, set: (v: T) => void)}
  <div class="border-b border-[var(--border)] py-5">
    <h2 id="{name}-label" class="mb-1 text-sm font-semibold">{legend}</h2>
    {#if hint}<p class="mb-3 text-sm text-[var(--muted)]">{hint}</p>{:else}<div class="mb-3"></div>{/if}
    <div class="flex flex-wrap gap-2" role="radiogroup" aria-labelledby="{name}-label">
      {#each opts as o (o.value)}
        <label
          class="flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm has-[:checked]:border-[var(--accent)] has-[:checked]:bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--accent)] {current === o.value ? '' : 'border-[var(--border)]'}"
        >
          <input type="radio" {name} class="accent-[var(--accent)]" checked={current === o.value} onchange={() => set(o.value)} />
          {o.label}
        </label>
      {/each}
    </div>
  </div>
{/snippet}

<main id="top" class="mx-auto max-w-2xl px-5 py-10">
  <div class="mb-6 flex items-center gap-2.5">
    <Logo size={28} />
    <span class="wordmark text-lg font-extrabold tracking-[-0.03em]">Chrolander</span>
  </div>
  {#if doc}
    <a href="#top" class="mb-4 inline-flex items-center gap-1 text-sm font-medium text-[var(--accent)] hover:underline"
      ><svg viewBox="0 0 16 16" class="size-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
        ><path d="M10 3.5L5.5 8l4.5 4.5" /></svg
      >Back to settings</a
    >
    <Legal {doc} />
  {:else}
  <h1 class="mb-1 text-xl font-semibold tracking-tight">Settings</h1>
  <p class="mb-4 text-sm text-[var(--muted)]">Changes apply straight away and sync to your other computers.</p>
  <nav aria-label="Settings sections" class="mb-6 flex flex-wrap gap-1 text-sm">
    {#each nav as n (n.id)}
      <a href="#{n.id}" class="rounded-md px-2.5 py-1 font-medium text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]">{n.label}</a>
    {/each}
  </nav>

  <section id="general" class="scroll-mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5" aria-label="Appearance and behavior">
    {@render radios('theme', 'Theme', '', themes, s.theme, (v) => settingsStore.update({ theme: v }))}
    {@render radios('density', 'Card size', '', densities, s.density, (v) => settingsStore.update({ density: v }))}
    {@render radios('columns', 'Section layout', 'Extra columns appear when the window is wide enough.', columns, s.columns, (v) =>
      settingsStore.update({ columns: v }),
    )}
    {@render radios('openIn', 'When you click a card', 'Ctrl-click (Cmd-click on Mac) always opens in the background.', openIns, s.openIn, (v) =>
      settingsStore.update({ openIn: v }),
    )}
    <div class="flex items-center justify-between gap-4 py-5">
      <label for="showTabs" class="text-sm">
        <span class="block font-semibold">Open tabs panel</span>
        <span class="text-[var(--muted)]">Show your open tabs on the right of the new tab page.</span>
      </label>
      <input
        id="showTabs"
        type="checkbox"
        role="switch"
        class="size-5 accent-[var(--accent)]"
        checked={s.showTabs}
        onchange={(e) => settingsStore.update({ showTabs: e.currentTarget.checked })}
      />
    </div>
  </section>

  <h2 id="devices" class="mt-10 mb-1 scroll-mt-6 text-base font-semibold">Devices</h2>
  <p class="mb-4 text-sm text-[var(--muted)]">
    Computers where Chrolander has opened with this Chrome profile. Use a section’s <strong>Show on devices…</strong> menu item to choose
    where it appears. Names sync to your other devices through Chrome sync.
  </p>
  <ul class="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)]">
    {#each deviceStore.sorted as d (d.id)}
      <li class="flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
        <input
          class="min-w-0 flex-1 rounded-md border border-transparent bg-transparent px-2 py-1 font-medium outline-none hover:border-[var(--border)] focus:border-[var(--accent)]"
          value={d.name}
          maxlength={MAX_DEVICE_NAME}
          aria-label="Name of {d.name}"
          onkeydown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          onblur={(e) => renameDevice(d.id, e.currentTarget)}
        />
        {#if d.id === deviceStore.thisId}
          <span class="rounded-full bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] px-2 py-0.5 text-xs font-medium text-[var(--accent)]">This device</span>
        {/if}
        <span class="text-xs text-[var(--muted)]">{lastSeenText(d)}</span>
        {#if d.id !== deviceStore.thisId}
          <button
            type="button"
            class="rounded-md px-2 py-1 text-xs font-medium text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
            title="Remove from the list. It comes back if Chrolander opens on it again."
            onclick={() => deviceStore.forget(d.id)}>Forget</button
          >
        {/if}
      </li>
    {/each}
  </ul>
  {#if hiddenHere.length}
    <h3 class="mt-5 mb-2 text-sm font-semibold">Hidden on this device</h3>
    <ul class="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)]">
      {#each hiddenHere as p (p.id)}
        <li class="flex items-center gap-3 px-4 py-3 text-sm">
          <span class="min-w-0 flex-1">
            <span class="block truncate font-medium">{p.title}</span>
            <span class="text-xs text-[var(--muted)]">Shown on {(p.devices ?? []).map((id) => deviceStore.label(id)).join(', ')}</span>
          </span>
          <button
            type="button"
            class="shrink-0 rounded-md border border-[var(--border)] px-2.5 py-1 text-xs font-medium hover:bg-[var(--surface-2)]"
            onclick={() => showHereToo(p.id)}>Show here too</button
          >
        </li>
      {/each}
    </ul>
  {/if}

  <h2 id="backup" class="mt-10 mb-1 scroll-mt-6 text-base font-semibold">Backup</h2>
  <p class="mb-4 text-sm text-[var(--muted)]">
    Save your sections, shortcuts and settings to a file, or restore them from one. Importing a file replaces your current layout.
  </p>
  <div class="flex flex-wrap gap-2">
    <button type="button" class="rounded-md bg-[var(--accent)] px-3.5 py-2 text-sm font-medium text-[var(--on-accent)] hover:opacity-90" onclick={exportLayout}
      >Export to file</button
    >
    <button
      type="button"
      class="rounded-md border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm font-medium hover:bg-[var(--surface-2)]"
      onclick={() => fileInput?.click()}>Import from file…</button
    >
    <input bind:this={fileInput} type="file" accept="application/json,.json" class="hidden" onchange={importFile} />
  </div>
  <div aria-live="polite">
    {#if status}
      <p class="mt-4 flex flex-wrap items-center gap-3 text-sm {status.error ? 'text-red-600 dark:text-red-400' : ''}">
        {status.text}
        {#if undoLayout && !status.error}
          <button type="button" class="font-semibold text-[var(--accent)] hover:underline" onclick={undoImport}>Undo import</button>
        {/if}
      </p>
    {/if}
  </div>
  <Snapshots />
  <BookmarkImport />

  <h2 id="help" class="mt-10 mb-1 scroll-mt-6 text-base font-semibold">Help</h2>
  <p class="mb-4 text-sm text-[var(--muted)]">Answers to common questions.</p>
  <Faq />

  <h2 id="feedback" class="mt-10 mb-1 scroll-mt-6 text-base font-semibold">Feedback</h2>
  <p class="mb-4 text-sm text-[var(--muted)]">Found a bug or have an idea? Tell us.</p>
  <Feedback />

  <h2 id="about" class="mt-10 mb-4 scroll-mt-6 text-base font-semibold">About</h2>
  <div class="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 text-sm">
    <div class="flex items-center gap-3">
      <Logo size={40} />
      <div>
        <p class="font-semibold">Chrolander <span class="font-normal text-[var(--muted)]">version {version}</span></p>
        <p class="text-[var(--muted)]">A new tab page for your favorite sites and open tabs.</p>
      </div>
    </div>
    <dl class="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 border-t border-[var(--border)] pt-4 text-[var(--muted)]">
      <dt>Version</dt>
      <dd class="font-mono text-[var(--text)]">{version}</dd>
      <dt>Chrome</dt>
      <dd class="font-mono text-[var(--text)]">{browserVersion()}</dd>
    </dl>
    <div class="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-[var(--border)] pt-4">
      <a href="#privacy" class="font-medium text-[var(--accent)] hover:underline">Privacy Policy</a>
      <a href="#terms" class="font-medium text-[var(--accent)] hover:underline">Terms of Service</a>
    </div>
  </div>
  {/if}
</main>
