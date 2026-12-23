<script lang="ts">
  import { LEGAL_UPDATED } from '../lib/about';

  let { doc }: { doc: 'privacy' | 'terms' } = $props();
</script>

<article
  class="legal rounded-xl border border-[var(--border)] bg-[var(--surface)] px-6 py-7 text-sm leading-relaxed [&_h2]:mt-7 [&_h2]:mb-2 [&_h2]:text-base [&_h2]:font-semibold [&_li]:mt-1.5 [&_p]:mt-2.5 [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:pl-5"
>
  {#if doc === 'privacy'}
    <h1 class="text-xl font-semibold tracking-tight">Privacy Policy</h1>
    <p class="text-[var(--muted)]">Last updated {LEGAL_UPDATED}</p>

    <p>
      Chrolander replaces Chrome's new tab page with sections of shortcut cards and a list of your open tabs. This policy explains exactly what
      it reads, what it stores, and where that data goes. In short: <strong>Chrolander has no servers, no accounts, no analytics and no ads.
      Your data stays in your browser</strong>, and in your Chrome sync account if you use Chrome sync.
    </p>

    <h2>What Chrolander reads</h2>
    <ul>
      <li>
        <strong>Your open tabs</strong> (title, address and icon). Chrolander shows them in the panel on the right of the new tab page so you
        can switch to them, close them, or drag them into a section. They are read while a new tab page is open and are not saved anywhere
        unless you save a tab as a card.
      </li>
      <li>
        <strong>Site icons</strong>, from Chrome's own icon cache on your computer. This makes no network request.
      </li>
      <li>
        <strong>The title and description of sites you save</strong>, only if you allow site access (see below).
      </li>
      <li>
        <strong>Your bookmarks</strong>, only when you click <em>Import Chrome bookmarks</em> in Settings and allow it. Chrolander reads the
        folders once to show them to you, adds the ones you pick as sections, and gives up bookmark access straight away.
      </li>
      <li>
        <strong>A link you paste</strong> onto the new tab page, at the moment you paste it, to turn it into a card. Chrolander never reads
        your clipboard at any other time.
      </li>
    </ul>
    <p>Chrolander does <strong>not</strong> read your browsing history, passwords, cookies, form data, or the content of pages you visit, and it reads your bookmarks only as described above.</p>

    <h2>Site access and card details</h2>
    <p>
      Site access is optional, and you are asked before it is turned on. When it is on and you add a card (or choose <em>Refresh details</em>),
      Chrolander downloads the beginning of that one page, reads its title and description, and discards the rest. The request:
    </p>
    <ul>
      <li>goes straight from your browser to that website, and to no one else;</li>
      <li>is sent without your cookies, so the site does not see you as signed in;</li>
      <li>never runs the page's scripts;</li>
      <li>reveals to that website what any normal visit would, such as your IP address and browser type.</li>
    </ul>
    <p>
      Chrolander never reads or changes pages you are browsing. You can remove site access at any time in Chrome's extension settings; cards
      then show the tab title and icon instead.
    </p>

    <h2>What Chrolander stores, and where</h2>
    <ul>
      <li>
        <strong>Your layout</strong>: sections, card addresses, friendly names, colors, order, which sections are collapsed, and your settings.
        This is kept in Chrome's extension sync storage. If you are signed in to Chrome with sync turned on, Chrome copies it to your Google
        account so it appears on your other computers. That copy is handled by Google under
        <a class="font-medium text-[var(--accent)] hover:underline" href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">Google's Privacy Policy</a>;
        the Chrolander developer cannot see it.
      </li>
      <li>
        <strong>Your device list</strong>: for each computer where Chrolander opens, a random id, the name you give it (it starts as
        something like "Windows PC") and the day it last opened Chrolander. It is kept in the same sync storage, so you can choose which
        computers show a section. Chrolander reads no serial numbers, hardware ids or account details to make it; the id is created at random
        when Chrolander first runs. You can rename or forget a device in Settings.
      </li>
      <li>
        <strong>Sections marked "This device only"</strong>, the card titles and descriptions fetched from sites, and small preferences (such
        as your theme, and whether you said "Not now" to site access). These stay in this browser on this computer and are never synced. Sections you show on chosen devices
        are still synced to all of them, and are only hidden on the others.
      </li>
      <li>
        <strong>Automatic snapshots</strong>: copies of your layout taken once a day and before each import or restore, so you can go back to
        an earlier version from Settings. The last 10 are kept in this browser on this computer and are never synced.
      </li>
      <li>
        <strong>The Trash</strong>: cards and sections you delete are kept in this browser for 30 days so you can restore them, then removed
        for good. You can empty the Trash at any time.
      </li>
      <li>
        <strong>The rating link</strong>: to show a “Rate it” link once, after you have used Chrolander for a while, it keeps the day it
        first ran and a count of shortcuts you have saved. These stay in this browser. A marker that the link was shown is kept in sync
        storage, so it doesn’t appear again on your other computers. The link opens Chrolander’s Chrome Web Store page only if you click it.
      </li>
      <li>
        <strong>While an update is applied</strong>: a short note of which Chrolander tabs are open, so they can be put back. It stays in
        this browser and is deleted as soon as the update is done.
      </li>
      <li>
        <strong>Backup files</strong> you export are saved wherever you choose. Chrolander does not keep or upload them.
      </li>
    </ul>

    <h2>What Chrolander does not do</h2>
    <ul>
      <li>It does not send your data to the developer or to any server operated by the developer.</li>
      <li>It does not sell, rent or share your data with anyone.</li>
      <li>It does not use analytics, tracking, advertising or crash-reporting services.</li>
      <li>It does not load code from the internet. Everything it runs is included in the extension.</li>
      <li>It does not use your data for anything other than showing your new tab page, including credit scoring or lending.</li>
    </ul>

    <h2>Feedback</h2>
    <p>
      The feedback form in Settings sends nothing by itself. It opens a new issue on Chrolander's public GitHub page with your message
      filled in, and nothing is posted until you submit it there with your GitHub account. GitHub issues are public, so don't include
      anything private. If you include technical details, they are only the version numbers and the number of sections and cards, which
      you can see before sending. GitHub's handling of your account and posts is covered by
      <a class="font-medium text-[var(--accent)] hover:underline" href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noreferrer">GitHub's Privacy Statement</a>.
    </p>

    <h2>Your choices and deleting data</h2>
    <ul>
      <li>Delete any card or section at any time. Deletions sync to your other computers.</li>
      <li>Export your layout from Settings to keep a copy, or to move it elsewhere.</li>
      <li>Remove site access in Chrome's extension settings to stop all requests to websites.</li>
      <li>Uninstalling Chrolander removes the data it stored in that browser.</li>
    </ul>

    <h2>Children</h2>
    <p>Chrolander is a general-purpose tool and is not directed at children. It does not knowingly collect information from anyone.</p>

    <h2>Changes to this policy</h2>
    <p>
      If what Chrolander reads or stores changes, this policy will be updated before that version is released, with a new date at the top. The
      current policy is always available from Chrolander's settings page.
    </p>

    <h2>Contact</h2>
    <p>
      Questions about privacy? Use the feedback form in Chrolander's settings and choose "A question", or open an issue at
      <a class="font-medium text-[var(--accent)] hover:underline" href="https://github.com/dhakdhakcom/chrolander/issues" target="_blank" rel="noreferrer">github.com/dhakdhakcom/chrolander/issues</a>.
      Chrolander's source code is public at the same address, so you can check everything this policy says.
    </p>
  {:else}
    <h1 class="text-xl font-semibold tracking-tight">Terms of Service</h1>
    <p class="text-[var(--muted)]">Last updated {LEGAL_UPDATED}</p>

    <p>
      These terms apply to your use of the Chrolander browser extension ("Chrolander"). By installing or using Chrolander you agree to them.
      If you don't agree, please uninstall it.
    </p>

    <h2>1. The service</h2>
    <p>
      Chrolander is a free extension that replaces Chrome's new tab page with sections of shortcut cards and a list of your open tabs. It runs
      entirely in your browser. Features may be added, changed or removed in updates.
    </p>

    <h2>2. License to use</h2>
    <p>
      You may install and use Chrolander for personal or work purposes, free of charge. You may not sell it, repackage it as your own, or use
      it in a way that breaks the law or the Chrome Web Store's policies.
    </p>

    <h2>3. Your content</h2>
    <p>
      The sections, shortcuts and names you create are yours. Chrolander stores them in your browser and, if you use Chrome sync, in your
      Google account, as described in the <a class="font-medium text-[var(--accent)] hover:underline" href="#privacy">Privacy Policy</a>. You are
      responsible for the links you save and the sites you open.
    </p>

    <h2>4. Third-party websites</h2>
    <p>
      Cards link to websites that the Chrolander developer does not control. Titles, descriptions and icons shown on cards come from those
      sites or from Chrome, and may be inaccurate or change. Visiting a site is subject to that site's own terms.
    </p>

    <h2>5. Backups</h2>
    <p>
      Chrome sync storage has limits, and data can be lost through browser, sync or device problems. Use <em>Export to file</em> in Settings
      to keep your own backup of anything you care about.
    </p>

    <h2>6. No warranty</h2>
    <p>
      Chrolander is provided "as is" and "as available", without warranties of any kind, express or implied, including fitness for a particular
      purpose and non-infringement. The developer does not promise that it will be error-free, always available, or compatible with every
      version of Chrome.
    </p>

    <h2>7. Limitation of liability</h2>
    <p>
      To the fullest extent permitted by law, the developer is not liable for any indirect, incidental or consequential damages, or for any
      loss of data, arising from your use of, or inability to use, Chrolander. The developer's total liability for any claim is limited to the
      amount you paid for Chrolander, if any. Some places don't allow these limits, so they may not all apply to you; nothing here limits rights you
      have by law that cannot be waived.
    </p>

    <h2>8. Ending use</h2>
    <p>You can stop using Chrolander at any time by uninstalling it. These terms stop applying when you do.</p>

    <h2>9. Changes to these terms</h2>
    <p>
      These terms may be updated from time to time. The date at the top shows the latest version, which is always available from Chrolander's
      settings page. Continuing to use Chrolander after a change means you accept the updated terms.
    </p>

    <h2>10. Contact</h2>
    <p>Questions about these terms? Use the feedback form in Chrolander's settings.</p>
  {/if}
</article>
