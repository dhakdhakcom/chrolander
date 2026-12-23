# Chrolander

Chrolander turns Chrome's new tab page into a home for the sites you use most. Group shortcuts into collapsible, color-coded
sections, see every open tab on the right, and drag a tab (or a whole window) into a section to save it as a card with the site's
icon, title and description. Your layout syncs across computers through Chrome sync.

No account, no ads, no tracking, no servers.

## Features

- **Sections of cards.** Add, rename, reorder, color and collapse sections. Show each one on all your devices, this device only (kept off sync), or the computers you choose.
- **Rich cards.** Each card shows the site's icon, title, description and domain. Give any card a friendly name.
- **Open tabs panel.** Every window and tab, updated live. Click to switch, close from the list, see which tabs are already saved.
- **Drag to save.** Drop a tab, or a whole window, into a section. Or click + to type an address, or paste a link anywhere.
- **Search.** Start typing on the page to filter shortcuts and open tabs; Enter opens the first match.
- **Safe edits.** Instant delete with Undo, a 30-day Trash, automatic daily snapshots you can restore, and export/import of your whole layout.
- **Bring your bookmarks.** Import Chrome bookmark folders as sections.
- **Settings.** Theme, card density, columns, how cards open. Help, feedback, privacy policy and terms are built in.
- **Keyboard friendly.** Arrow keys move between cards, Delete trashes one, and every drag has a menu alternative. Collapse or expand all sections in one click.

## Permissions, in plain language

| Permission | Why Chrolander needs it |
|---|---|
| `tabs` | To list your open tabs in the right panel. Chrome words this as "Read your browsing history", but Chrolander only sees tabs that are open now, and never your past history. |
| `storage` | To save your sections and settings, synced through Chrome if you use Chrome sync. |
| `favicon` | To show site icons from Chrome's local cache, with no network request. |
| `bookmarks` (optional) | Asked for only when you click Import Chrome bookmarks. Read once, then given back straight away. |
| All sites (optional) | Asked for only when you choose. Lets Chrolander read the title and description of a page you save, for its card. Requests omit your cookies and never run page scripts. |

Full details: [PRIVACY.md](PRIVACY.md). Nothing is ever sent to the developer.

## Install for development

Needs Node.js 20 or later and Chrome 125 or later.

```sh
npm install
npm run build        # or: npm run dev   (rebuilds on every save)
```

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and pick the `dist` folder.
3. Open a new tab. After a rebuild, click the reload icon on the extension's card.

`npm run check` type-checks the project.

## Release

1. Bump `version` in `public/manifest.json` and `package.json`, add an entry to [CHANGELOG.md](CHANGELOG.md),
   and add a row to the version history in [CHROMEWEBSTORE.md](CHROMEWEBSTORE.md).
2. `npm run check` and `npm run build`.
3. Zip the **contents** of `dist` so `manifest.json` sits at the root of the ZIP:

   ```powershell
   Compress-Archive -Path dist\* -DestinationPath chrolander-<version>.zip -Force
   ```

   Use PowerShell 7 (`pwsh`). Windows PowerShell 5.1 writes `\` into ZIP paths, which the store rejects.

   ```sh
   (cd dist && zip -r ../chrolander-<version>.zip .)
   ```

4. Upload the ZIP in the Chrome Developer Dashboard. Listing text, permission justifications and privacy answers are in
   [CHROMEWEBSTORE.md](CHROMEWEBSTORE.md).

## Project layout

- `public/manifest.json`: MV3 manifest
- `newtab.html`, `settings.html`: the two extension pages (Vite entries)
- `src/lib/storage.ts`: compact synced layout (`o` = panel order, `p:<id>` = one panel per key, to fit sync quotas)
- `src/lib/layout.svelte.ts`, `src/lib/tabs.svelte.ts`: reactive stores for the layout and open tabs
- `src/lib/trash.svelte.ts`, `src/newtab/TrashDialog.svelte`: the Trash (`chrome.storage.local` key `T`, 30 days)
- `src/lib/meta.svelte.ts`, `src/lib/fetchMeta.ts`: card titles and descriptions (cached in `chrome.storage.local`)
- `src/lib/settings.svelte.ts`, `src/lib/backup.ts`: synced settings, export and import
- `src/lib/search.svelte.ts`, `src/newtab/SearchBox.svelte`: search box; `src/lib/keynav.ts`: arrow-key movement between cards
- `src/lib/snapshots.ts`, `src/settings/Snapshots.svelte`: automatic layout snapshots (`chrome.storage.local` key `S`, last 10)
- `src/lib/bookmarks.ts`, `src/settings/BookmarkImport.svelte`: one-time Chrome bookmark import (optional `bookmarks` permission)
- `src/lib/update.svelte.ts`, `src/lib/restore.ts`, `src/background.ts`: applying updates while new tabs are open, and putting the tabs back
- `screenshots/`: the five 1280×800 store screenshots
- `src/lib/about.ts`: feedback destination (`FEEDBACK_ISSUES_URL`) and the policies' date
- `src/newtab/`: the new tab page UI
- `src/settings/`: the settings page, with Help, Feedback, About, and the Privacy Policy and Terms at `settings.html#privacy` / `#terms`

[SPEC.md](SPEC.md) records the agreed design and build stages.

## Feedback

Use the Feedback form in Settings, or [open an issue](https://github.com/dhakdhakcom/chrolander/issues).
