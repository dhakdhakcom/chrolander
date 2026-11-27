<script lang="ts">
  import { browserVersion, extensionVersion, feedbackIssueUrl, FEEDBACK_ISSUES_URL, platformName } from '../lib/about';
  import { layoutStore } from '../lib/layout.svelte';
  import { hasSiteAccess } from '../lib/fetchMeta';
  import { onMount } from 'svelte';

  type Kind = 'Bug' | 'Idea' | 'Question' | 'Other';
  const kinds: { value: Kind; label: string }[] = [
    { value: 'Bug', label: 'Something is broken' },
    { value: 'Idea', label: 'An idea' },
    { value: 'Question', label: 'A question' },
    { value: 'Other', label: 'Something else' },
  ];

  let kind = $state<Kind>('Idea');
  let message = $state('');
  let includeDetails = $state(true);
  let note = $state<string | null>(null);
  let siteAccess = $state<boolean | null>(null);
  onMount(() => void hasSiteAccess().then((v) => (siteAccess = v)).catch(() => {}));

  const details = $derived.by(() => {
    const panels = layoutStore.layout.panels;
    const cards = panels.reduce((n, p) => n + p.cards.length, 0);
    const access = siteAccess === null ? 'unknown' : siteAccess ? 'on' : 'off';
    return [
      `Chrolander ${extensionVersion()}`,
      `Chrome ${browserVersion()} on ${platformName()}`,
      `${panels.length} section${panels.length === 1 ? '' : 's'}, ${cards} card${cards === 1 ? '' : 's'}, site access ${access}`,
    ].join('\n');
  });

  const body = $derived(message.trim() + (includeDetails ? `\n\n---\n${details}` : ''));
  const ready = $derived(message.trim().length > 0);

  const titles: Record<Kind, string> = { Bug: 'Bug', Idea: 'Idea', Question: 'Question', Other: 'Feedback' };
  const subject = $derived.by(() => {
    const first = message.trim().split('\n')[0].slice(0, 70);
    return `${titles[kind]}: ${first}${first.length === 70 ? '…' : ''}`;
  });

  function openIssue(e: SubmitEvent) {
    e.preventDefault();
    const href = ready ? feedbackIssueUrl(subject, body) : null;
    if (!href) return;
    void chrome.tabs.create({ url: href });
    note = 'GitHub opened in a new tab with your message filled in. Sign in if asked, then click Create.';
  }

  async function copy() {
    if (!ready) return;
    try {
      await navigator.clipboard.writeText(`${subject}\n\n${body}`);
      note = 'Copied. Paste it into an email or message to the developer.';
    } catch {
      note = 'Couldn’t copy. Select the text and copy it by hand.';
    }
  }

  const field =
    'w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm focus-visible:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]';
</script>

<form class="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5" onsubmit={openIssue}>
  <fieldset class="mb-4">
    <legend class="mb-2 text-sm font-semibold">What’s it about?</legend>
    <div class="flex flex-wrap gap-2">
      {#each kinds as k (k.value)}
        <label
          class="flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-sm has-[:checked]:border-[var(--accent)] has-[:checked]:bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--accent)] {kind === k.value ? '' : 'border-[var(--border)]'}"
        >
          <input type="radio" name="kind" class="accent-[var(--accent)]" value={k.value} bind:group={kind} />
          {k.label}
        </label>
      {/each}
    </div>
  </fieldset>

  <label for="fb-message" class="mb-2 block text-sm font-semibold">Your message</label>
  <textarea
    id="fb-message"
    rows="5"
    class="{field} resize-y"
    placeholder={kind === 'Bug' ? 'What did you do, what did you expect, and what happened instead?' : 'Tell us what’s on your mind.'}
    bind:value={message}
    maxlength="2000"
    required
  ></textarea>

  <label class="mt-3 flex cursor-pointer items-start gap-2 text-sm">
    <input type="checkbox" class="mt-0.5 accent-[var(--accent)]" bind:checked={includeDetails} />
    <span>
      Include technical details
      <span class="block text-[var(--muted)]">Versions and counts only, never your shortcuts or tabs:</span>
    </span>
  </label>
  {#if includeDetails}
    <pre class="mt-2 ml-6 rounded-md bg-[var(--surface-2)] px-3 py-2 font-mono text-xs whitespace-pre-wrap text-[var(--muted)]">{details}</pre>
  {/if}

  <div class="mt-4 flex flex-wrap items-center gap-2">
    {#if FEEDBACK_ISSUES_URL}
      <button type="submit" class="rounded-md bg-[var(--accent)] px-3.5 py-2 text-sm font-medium text-[var(--on-accent)] hover:opacity-90 disabled:opacity-50" disabled={!ready}
        >Post on GitHub</button
      >
    {/if}
    <button
      type="button"
      class="rounded-md border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm font-medium hover:bg-[var(--surface-2)] disabled:opacity-50"
      disabled={!ready}
      onclick={copy}>Copy message</button
    >
  </div>
  <p class="mt-3 text-xs text-[var(--muted)]" aria-live="polite">
    {note ??
      (FEEDBACK_ISSUES_URL
        ? 'Feedback is posted as a public GitHub issue, which needs a free GitHub account. Nothing is sent until you click Create on GitHub.'
        : 'Chrolander has no server. Nothing is sent until you send it yourself.')}
  </p>
</form>
