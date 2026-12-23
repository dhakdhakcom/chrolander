# Chrolander spec (v1)

A Manifest V3 Chrome extension that replaces the new tab page. The main view holds
collapsible panels of shortcut cards. A right panel lists your open tabs, which you can
drag into a panel to make a card. Built to be light and fast, and ready for the Chrome Web Store.

## Product decisions

1. **Web Store from day one.** Install-time permissions are kept minimal. Access to all
   sites is an *optional* permission, requested the first time you add a card.
2. **No browsing history.** No `history` or `topSites` permission.
3. **Cards** show icon, title, a one-line description (page `description` / Open Graph tags)
   and the domain, plus an optional friendly name. Details are fetched once when the card is
   created, cached, and refreshed on demand from the card menu. If site access is denied,
   the card uses the tab or URL title and Chrome's favicon, without a description. No preview
   images in v1.
4. **Drag and drop.** Dropping a tab copies it (the tab stays open), inserted where you drop
   it. Cards reorder within a panel and move between panels. Panels reorder. Dropping a URL
   that is already in the target panel highlights the existing card instead. The same URL in
   different panels is allowed.
5. **Open tabs panel.** Tabs from all windows, grouped by window, current window first. The
   new tab page itself is hidden. Click switches to the tab (focusing its window); × on hover
   closes it. Updates live. A dot marks tabs already saved as a card. No search in v1.
6. **Editing.** "+" at the end of each panel opens a dialog (URL + optional friendly name).
   Pasting a URL on the page adds it to the first panel. Card right-click / "⋯" menu: rename,
   edit URL, refresh details, delete. Double-click a panel title to rename it. A "New panel"
   button follows the last panel. Deletes happen immediately with an Undo toast, never a
   confirmation dialog. Each panel's collapsed state is saved.
7. **Settings** (gear icon → settings page): theme (light / dark / system), card density
   (compact / comfortable), panel layout (1 column or a 2–4 column grid), open cards in a
   foreground or background tab (Ctrl/Cmd-click always background), show/hide the open tabs
   panel, export/import. Later: wallpapers, fonts.
8. **First run.** One empty "Favorites" panel with the hint "Drag a tab from the right, or
   click + to add a shortcut." No wizard, sample cards or bookmark import.

## Technical decisions

- **Stack:** Svelte 5 + Vite + Tailwind CSS v4, no runtime UI libraries. Drag and drop uses
  native HTML5 DnD (lets a tab be copied, and accepts links dragged from other windows or the
  address bar); cards and panels also have "Move to…" / "Move up/down" menu items for keyboard
  users. Dialogs and menus use the
  browser's native `<dialog>` and popover API with CSS anchor positioning (Chrome 125+)
  instead of shadcn-svelte, which keeps the bundle small (~33 KB gzipped JS for the new tab page at v0.5).
  Not SvelteKit: its static build emits an inline bootstrap script that MV3's CSP blocks,
  and we don't need its routing. Target: the new tab page renders in under 100 ms.
- **Permissions:** `tabs`, `storage`, `favicon`. `optional_host_permissions: ["<all_urls>"]`
  for fetching card details.
- **Storage:**
  - `chrome.storage.sync`: the layout, stored compactly. Key `o` holds the panel order and
    each panel lives under its own key `p:<id>` (sync allows 8 KB per item, ~100 KB total).
    Settings live under `s`.
  - `chrome.storage.local`: fetched card details and icons, keyed `m:<url>`, re-fetched on
    each machine.
  - Export/import as JSON for backup, and as the escape hatch if sync quota runs out.
- **Icons:** Chrome's built-in favicon service (`/_favicon/?pageUrl=…`), which needs no
  network access.

## Build stages

1. Extension shell, storage layer, open tabs list, read-only panels with collapse. ✓
2. Panels and cards: add, edit, delete, undo, rename. ✓
   ("Refresh details" joins the card menu in stage 4.)
3. Drag and drop (tabs → panels, cards, panels). ✓
4. Fetching card details (optional site permission). ✓ Pages are fetched without cookies,
   only the first 512 KB is read, and parsing uses an inert `<template>` element (no page scripts run). Access
   is asked for when you add a card by hand, or from a one-time banner; "Not now" is remembered.
5. Settings page and export/import. ✓ Settings sync under `s`; the theme is also cached in
   `localStorage` so the first paint uses the right colours. Import replaces the layout and
   offers "Undo import". If sync storage fills up, a message suggests exporting a backup.

## v0.7 additions

- **Open all**: an icon in each section header (and "Open all in new tabs" in its menu) opens
  every card in background tabs. More than 10 cards asks first, via the toast ("Open all").
- **Section titles** are larger (16 px) and bold.
- **Colors** submenu in the section menu: Default plus 9 pastels (Rose, Peach, Butter, Lime,
  Mint, Aqua, Sky, Lavender, Lilac). Light theme uses the pastel; dark theme uses a muted tint
  of it. Stored per section (`r` in the compact panel) and synced with it.
- **This device only** (checkbox in the section menu): the section moves from sync storage to
  `chrome.storage.local` key `L` = `{ a: full device order, p: { id: panel } }`. It disappears
  from other devices; unticking syncs it again. Writes go additions-first, removals-last so a
  section is never lost mid-move. Synced sections follow the synced order; local ones keep
  their slot. Marked with a small monitor icon after the title.
- **Drag a window**: each window heading in the open tabs panel (now always shown, with a grip)
  can be dragged into a section to save all its http(s) tabs as cards in order, skipping ones
  already in the section. Offers Undo.

## v0.8 additions

- **Settings page** gains a section nav (General, Backup, Help, Feedback, About) and:
  - **Help**: an FAQ of collapsible questions (adding shortcuts, site access, missing descriptions,
    sync and its quota, history, backup, tips, restoring Chrome's new tab).
  - **Feedback**: topic + message + optional technical details (versions and section/card counts
    only, previewed). No backend: "Post on GitHub" opens the repo's new-issue page pre-filled
    (`FEEDBACK_ISSUES_URL` in `src/lib/about.ts`); when that is empty only "Copy message" is offered.
  - **About**: version read from the manifest, Chrome version, links to the policies.
  - **Privacy Policy** (`settings.html#privacy`) and **Terms of Service** (`#terms`), matching what
    the extension actually reads and stores.
- Manifest description rewritten for the Chrome Web Store; listing copy in `CHROMEWEBSTORE.md`.

## v0.11 additions

- **Show on devices…** replaces the "This device only" checkbox in the section menu. A dialog offers
  *All your devices*, *This device only* (unchanged: `chrome.storage.local`, never synced) and
  *Chosen devices* (synced as usual, with `v: [deviceId]` in the compact panel; drawn only on those
  devices). At least one device must be ticked. Chosen sections carry a two-screen icon after the title.
- **Device registry** (`src/lib/devices.svelte.ts`). Chrome gives extensions no device list, and the
  `sessions` permission was avoided. Each install makes a random id (`chrome.storage.local` key `D`)
  and syncs `d:<id> = { n: name, t: last-seen day }`, one key per device so concurrent writes don't
  clash. The default name comes from the OS ("Windows PC", "Mac", and so on, numbered if taken);
  last-seen is refreshed at most once a day. Forgetting a device removes its key; it registers
  again when it next opens Chrolander, or at once if it is open at the time.
- Sections hidden on this device stay in `layout.panels` so they keep syncing and keep their order;
  the page draws `layoutStore.visiblePanels`, and `movePanel` takes an index into that list.
  The new tab page links "N sections are hidden on this device" to Settings.
- **Settings > Devices**: rename devices inline, forget others, and a "Hidden on this device"
  list with *Show here too*.
- Importing a backup keeps chosen devices that exist in this profile; a section whose devices are
  all unknown shows everywhere.

## v0.12 additions

- **Search** (`src/lib/search.svelte.ts`, `SearchBox.svelte`): a box in the header filters cards (friendly name, fetched title and
  description, URL) and open tabs (title, URL) as you type. Every word must match. A section whose title matches shows all its cards;
  sections with no match are hidden and collapsed ones open while searching (their saved state is untouched). Typing any letter or
  digit on the page, or `/`, focuses the box. Enter opens the first match, ↓ moves to the cards, Esc clears. While searching, drops
  go to the end of a section and sections can't be dragged.
- **Keyboard navigation** (`src/lib/keynav.ts`): arrow keys move between cards by screen position, so ↑/↓ follow the grid across
  sections and columns; ←/→ past the end of a row go to the next card in reading order; ↑ from the top row returns to search.
  Delete moves the focused card to the Trash (with Undo) and focuses the next card. ↑/↓ move through the open tabs list.
- **Collapse / expand all**: an icon in the header (shown with two or more sections) collapses every section, or expands them all
  when every one is collapsed, in one save. Collapsed sections show a "N shortcuts" pill.
- **Automatic snapshots** (`src/lib/snapshots.ts`, Settings > Backup): `chrome.storage.local` key `S` holds up to 10 layouts,
  newest first. A "daily" one is taken when a Chrolander page loads and the newest is over a day old; one is also taken before an
  import, a restore and a bookmark import. Empty layouts and exact repeats are skipped. Restore replaces the layout and offers Undo.
  Per device and never synced, so a sync mishap can't take the snapshots with it.
- **Import Chrome bookmarks** (`src/lib/bookmarks.ts`, Settings > Backup): `bookmarks` is an *optional* permission, requested on
  click. The tree is read once and the permission removed straight away. Every folder holding links is listed with its path; each
  picked folder becomes a section (subfolders are separate entries), duplicates and non-web links dropped, folders over 50 links
  split into "Name", "Name 2" so each fits the 8 KB sync item limit. Bookmark titles become the cards' local titles unless a fetched
  one exists. Sections are added at the end, after a snapshot, with Undo.
- **Applying updates** (`src/lib/update.svelte.ts`, `src/lib/restore.ts`, `src/background.ts`): Chrome holds an update back while any
  extension page is open. Pages listen for `runtime.onUpdateAvailable` (kept in `chrome.storage.session` key `u` for tabs opened
  later) and call `runtime.reload()` when every Chrolander tab has been hidden for 30 s with nothing typed and no dialog or Settings
  open, or on "Update ready". `reload()` turns open new tabs into Chrome's default page and closes Settings, so the tabs are noted
  in `chrome.storage.local` key `U` and the service worker restores them from `onInstalled`. That is the worker's only job. Restore
  with `tabs.update`, not `tabs.reload`, which keeps Chrome's page.
