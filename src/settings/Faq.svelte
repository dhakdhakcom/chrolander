<script lang="ts">
  function openExtensionPage() {
    void chrome.tabs.create({ url: `chrome://extensions/?id=${chrome.runtime.id}` });
  }
  const link = 'font-medium text-[var(--accent)] hover:underline';
</script>

{#snippet q(question: string, answer: import('svelte').Snippet)}
  <details class="group border-b border-[var(--border)] last:border-b-0">
    <summary
      class="flex cursor-pointer list-none items-center justify-between gap-4 py-3.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] [&::-webkit-details-marker]:hidden"
    >
      {question}
      <svg viewBox="0 0 16 16" class="size-4 shrink-0 text-[var(--muted)] transition-transform group-open:rotate-90" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
        ><path d="M6 3.5l4.5 4.5L6 12.5" /></svg
      >
    </summary>
    <div class="space-y-2 pb-4 text-sm leading-relaxed text-[var(--muted)]">{@render answer()}</div>
  </details>
{/snippet}

<div class="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5">
  {#snippet a0()}
    <p>
      Chrome shows this to people who use <strong>Enhanced Safe Browsing</strong> when an extension comes from a new developer. It is not a
      sign that anything was found wrong with Chrolander. Chrome lifts the warning on its own once the developer has been in good standing for
      a few months.
    </p>
    <p>
      Chrolander keeps everything in your own Chrome: it has no servers, no accounts and no tracking. It asks only for what it needs to list
      your open tabs, show site icons and save your shortcuts. Access to websites is optional and used only to read a card's title and
      description.
    </p>
    <p>To install it anyway, click <strong>Continue to install</strong>.</p>
  {/snippet}
  {@render q('Why does Chrome say Chrolander is "not trusted" by Enhanced Safe Browsing?', a0)}

  {#snippet a1()}
    <p>Any of these work:</p>
    <ul class="list-disc space-y-1 pl-5">
      <li>Drag a tab from the open tabs list on the right into a section.</li>
      <li>Drag a window heading into a section to save every tab in that window at once.</li>
      <li>Click <strong>+</strong> at the end of a section and type the address.</li>
      <li>Paste a link anywhere on the page. It goes into your first section.</li>
    </ul>
  {/snippet}
  {@render q('How do I add a shortcut?', a1)}

  {#snippet a2()}
    <p>
      Chrolander asks for this only so it can read the title and short description of the sites you save, which it shows on each card. Chrome
      describes the permission in broad terms, but Chrolander never changes pages, never runs anything on them, and only reads a site when
      you add or refresh a card for it.
    </p>
    <p>
      It is optional. If you choose <strong>Not now</strong>, cards still work and show the tab title and icon instead. You can grant or remove
      access at any time under <em>Site access</em> on
      <button type="button" class={link} onclick={openExtensionPage}>Chrolander's page in Chrome's extension settings</button>.
    </p>
  {/snippet}
  {@render q('Why does Chrolander ask to "read and change" data on websites?', a2)}

  {#snippet a3()}
    <p>
      Either site access is turned off (see above), or the site doesn't publish a description, or it refused the request. Open the card's
      <strong>⋯</strong> menu and choose <strong>Refresh details</strong> to try again.
    </p>
  {/snippet}
  {@render q('Why do some cards have no description?', a3)}

  {#snippet a4()}
    <p>
      Yes, when you are signed in to Chrome with sync turned on. Your sections, shortcuts, friendly names, colors and settings follow you to
      your other computers. To choose where a section appears, open its <strong>⋯</strong> menu and pick <strong>Show on devices…</strong>: all
      your devices, this device only (never synced), or the computers you tick.
    </p>
    <p>Card descriptions are fetched again on each computer, so they can take a moment to appear the first time.</p>
  {/snippet}
  {@render q('Do my sections sync between computers?', a4)}

  {#snippet a4b()}
    <p>
      Yes. In the section's <strong>⋯</strong> menu choose <strong>Show on devices…</strong>, then <strong>Chosen devices</strong>, and tick
      the computers you want. Each computer appears in the list once Chrolander has opened on it, with a name like "Windows PC" that you can
      change under <strong>Devices</strong> in Settings.
    </p>
    <p>
      A section shown on chosen devices still syncs everywhere, so it uses sync space on every computer. The Devices list in Settings
      shows sections hidden on the current computer, with a button to show them there too. Reinstalling Chrolander or using a new Chrome
      profile counts as a new device; forget the old one in Settings.
    </p>
  {/snippet}
  {@render q('Can I show a section on only some of my computers?', a4b)}

  {#snippet a5()}
    <p>
      Chrome gives each extension about 100 KB of sync space, which is roughly a few hundred shortcuts. If it fills up, export a backup below,
      then set large sections to <strong>This device only</strong> (in <strong>Show on devices…</strong>) so they no longer count against the limit.
    </p>
  {/snippet}
  {@render q('Chrome says sync storage is full. What now?', a5)}

  {#snippet a6()}
    <p>
      No. Chrolander has no access to your browsing history or passwords. It sees only the tabs that are open right now, so it can list them
      on the right. Nothing is recorded unless you save a tab as a card. It reads your bookmarks only if you choose
      <strong>Import Chrome bookmarks</strong> under Backup, and gives that access back as soon as the import is done.
    </p>
  {/snippet}
  {@render q('Does Chrolander read my browsing history?', a6)}

  {#snippet a7()}
    <p>
      Use <strong>Export to file</strong> under Backup to save everything to a file, and <strong>Import from file</strong> on the other profile
      or computer. Importing replaces the current layout, and you can undo it straight away.
    </p>
    <p>
      Chrolander also keeps <strong>automatic snapshots</strong> on each computer: one a day, and one before every import or restore. If
      something goes wrong, even days later, pick a snapshot under Backup and click <strong>Restore</strong>.
    </p>
    <p>
      Coming from Chrome bookmarks? <strong>Import Chrome bookmarks</strong> under Backup turns the folders you pick into sections. Big
      folders are split into sections of 50 so they fit in sync storage.
    </p>
  {/snippet}
  {@render q('How do I back up or move my shortcuts?', a7)}

  {#snippet a8()}
    <ul class="list-disc space-y-1 pl-5">
      <li>
        Start typing anywhere on the new tab page (or press <kbd>/</kbd>) to search your shortcuts and open tabs. <kbd>Enter</kbd> opens
        the first match, <kbd>↓</kbd> moves to the results and <kbd>Esc</kbd> clears the search.
      </li>
      <li>
        Use the arrow keys to move between cards and <kbd>Enter</kbd> to open one. <kbd>Delete</kbd> moves the selected card to the Trash.
        In the open tabs list, <kbd>↑</kbd> and <kbd>↓</kbd> move between tabs.
      </li>
      <li>The double-arrow icon at the top right collapses or expands every section at once.</li>
      <li>Ctrl-click (Cmd-click on Mac) a card to open it in the background.</li>
      <li>The <strong>Open all</strong> icon in a section header opens every card in that section. More than 10 asks first.</li>
      <li>Double-click a section title to rename it.</li>
      <li>Every card and section menu has <strong>Move to</strong> and <strong>Move up / down</strong>, so you can reorder without dragging.</li>
      <li>
        Deleted something by mistake? Click <strong>Undo</strong> in the message at the bottom of the page, or open the <strong>Trash</strong>
        (bin icon at the top right of the new tab page) and click <strong>Restore</strong> to put it back where it was. The Trash keeps
        deletions for 30 days, grouped by day, on the computer where you deleted them.
      </li>
    </ul>
  {/snippet}
  {@render q('Any shortcuts worth knowing?', a8)}

  {#snippet aUpdate()}
    <p>
      Chrome downloads new versions by itself, usually within a few hours of release. Chrolander switches to one when all its tabs have been
      out of sight for 30 seconds and you have nothing unfinished in them. If you see <strong>Update ready</strong> at the top of the new tab page, click
      it to switch straight away. Your shortcuts and open tabs stay as they are.
    </p>
  {/snippet}
  {@render q('How does Chrolander update?', aUpdate)}

  {#snippet a9()}
    <p>
      Turn Chrolander off or remove it on
      <button type="button" class={link} onclick={openExtensionPage}>its page in Chrome's extension settings</button>. Export a backup first if
      you might come back.
    </p>
  {/snippet}
  {@render q("How do I get Chrome's usual new tab page back?", a9)}
</div>
