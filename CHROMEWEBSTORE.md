# Chrome Web Store listing: Chrolander

Last updated: 23 December 2026 · Version 0.14.0

Copy-paste source for the Chrome Developer Dashboard. Keep it in step with `public/manifest.json` and [PRIVACY.md](PRIVACY.md).
This file is not shipped in the extension: the upload ZIP contains only the built `dist` folder (see [README.md](README.md#release)).

## How to submit, step by step

1. **Developer account (one time).** Go to <https://chrome.google.com/webstore/devconsole>, sign in with the Google account
   that will own the listing, accept the developer agreement, and pay the one-time US$5 registration fee. On the **Account**
   tab, set the publisher name (for example "dhakdhakcom") and verify the contact email. The email is shown publicly on the
   listing, so pick one you are happy to share. Turning on 2-Step Verification for that Google account is required to publish.
2. **Build the ZIP.** Run `npm run check` and `npm run build`, then zip the contents of `dist` (see [README.md](README.md#release)).
   The ZIP for this version is `chrolander-0.14.0.zip`.
3. **Create the item.** In the dashboard click **New item** and upload the ZIP. The dashboard reads the name, version,
   description and icon from the manifest.
4. **Store listing tab.** Paste the summary and the detailed description from the section below. Set the category and
   language, upload the 128×128 icon, the five 1280×800 screenshots, the 440×280 small promo tile and the 1400×560 marquee promo tile (all in `screenshots/`), and fill in
   the homepage and support URLs.
5. **Privacy practices tab.** Paste the single purpose, one justification per permission, answer **No** to remote code, tick
   no data types, tick the three certifications, and paste the privacy policy URL. All of it is in the section below.
6. **Distribution tab.** Choose Public, all regions and Free.
7. **Submit for review.** Click **Submit for review**. Leave "publish automatically after approval" on, unless you want to
   press Publish yourself. Review usually takes from a day to a week. Because of the `tabs` permission and the optional
   all-sites access it may take longer, and the justifications below are what the reviewer reads.
8. **If it is rejected.** The email names the policy and the part of the listing involved. Fix it, bump the version, upload
   the new ZIP and resubmit. Reviewers most often ask to narrow host permissions. The answer is in the `<all_urls>` row below:
   it is optional, asked for at runtime, and the URLs differ for every user.
9. **Later updates.** Bump the version, rebuild, zip, and on the item's **Package** tab click **Upload new package**, then
   submit for review again.

## Store listing tab

### Name

Chrolander

### Summary (manifest `description`, max 132 characters)

Your new tab as sections of shortcut cards. Search, drag open tabs in, and sync across computers. No account, no ads, no tracking.

### Category and language

- Category: **Productivity** (Workflow & planning)
- Language: **English**

### Detailed description (plain text: the store strips formatting)

```text
Chrolander turns Chrome's new tab page into a calm, fast home for the sites you use every day. Group shortcuts into sections, find anything by typing, see every open tab at a glance, and save a tab with a single drag.

Free, with no account, no ads and no tracking. Your shortcuts stay in your own browser and travel with your own Chrome sync.

WHY CHROLANDER
• Nothing to sign up for. There is no account to create, lose or get locked out of, and no server that can go down or shut down. Chrolander works the moment you install it.
• No caps, no paywall. Every feature is free, and Chrolander sets no limit on sections or shortcuts. Only Chrome's own sync space (a few hundred shortcuts) applies, and sections you keep on one computer don't count toward it.
• Your data stays yours. Shortcuts live in Chrome's own storage and sync through your Google account, never through ours. Nothing is sent to the developer, and nothing is collected.
• Hard to lose your work. Deletes come with Undo, a 30-day Trash keeps what you remove, Chrolander keeps a daily snapshot of your layout on each computer that you can restore with one click, and you can export a backup file at any time.
• Light and fast. The page appears instantly. When no new tab is open, Chrolander isn't running, apart from about half a minute after Chrolander or Chrome itself is installed or updated. No widgets, feeds or trackers slow it down.
• Asks for as little as possible. At install it needs only your open tabs and its own storage. Reading site descriptions and importing bookmarks are optional, asked for only when you choose them, and the bookmark access is given back straight after the import.
• Open source. Anyone can read the code and check every claim on this page.

FEATURES
• Search everything: just start typing on the new tab page. Your shortcuts and open tabs filter as you type, and Enter opens the top match.
• Sections of shortcut cards: name them, reorder them, give each a soft color, and collapse the ones you don't need right now. Collapse or expand them all in one click.
• Rich cards: every shortcut shows the site's icon, title, a one-line description and its domain. Give any card a friendly name.
• Your open tabs on the right: every window, updated live. Click to switch, close from the list, and see which tabs you've already saved.
• Drag to save: drop a tab into a section to make it a card. Drop a whole window heading to save all of its tabs at once. The tabs stay open.
• Bring your bookmarks: import the Chrome bookmark folders you pick, and each becomes a section.
• Add by hand or by paste: click + to type an address, or paste a link anywhere on the page.
• Open all: open every card in a section in one click.
• Works across computers: show each section on all your devices, only on this one, or on the computers you choose ("Work laptop", "Home PC").
• Keyboard friendly: arrow keys move between cards, Enter opens, Delete sends a card to the Trash, and every drag has a menu alternative.
• Make it yours: light, dark or system theme, compact or comfortable cards, one to four columns, and open cards in the foreground or background.

HOW TO USE
1. Open a new tab. You start with one empty "Favorites" section.
2. Drag a tab from the right into the section, click + to type an address, paste a link, or import your bookmarks from Settings.
3. Click a card to open the site. Right-click a card, or use its ⋯ menu, to rename, edit, move or delete it.
4. Start typing to search. Click the gear icon for settings, backups, help and feedback.

WHAT CHROLANDER CAN SEE, AND WHY
We'd rather explain every permission than ask you to trust a warning box.

• "Read your browsing history". This is the wording Chrome uses for the "tabs" permission, which Chrolander needs to show your open tabs in the right panel. Chrolander reads only the tabs that are open right now (their title, address and icon) and only while a new tab page is open. It cannot see the history of sites you visited before, and it does not save your tabs anywhere unless you save one as a card.

• Storage. Your sections, cards, friendly names, colors and settings are saved in Chrome's own extension storage. If you use Chrome sync, Chrome copies them to your Google account so they appear on your other computers. Snapshots stay on each computer. The developer never sees any of it.

• Site icons. Card and tab icons come from Chrome's local icon cache on your computer. No website is contacted to show an icon.

• "Read and change your bookmarks" (optional, and asked for only if you click Import Chrome bookmarks in Settings). Chrolander reads your bookmark folders once so you can pick which ones become sections, never changes them, and gives the permission back as soon as it has read them.

• "Read and change all your data on all websites" (optional, and asked for separately). Chrome shows this wording for any extension that may contact any website. Chrolander uses it for one thing: when you save a shortcut, it downloads the start of that one page to read its title and description for the card. The request goes straight from your browser to that site, without your cookies, and the page's scripts never run. Chrolander never reads or changes the pages you browse. You can say no, or remove it later in Chrome's extension settings, and everything else still works.

• Clipboard. Chrolander has no clipboard permission. When you paste a link onto the new tab page, it reads only that paste, at that moment.

PRIVACY
Chrolander has no servers, no accounts, no analytics and no ads, and it loads no code from the internet. It does not read your browsing history, passwords, cookies or the pages you visit, and reads bookmarks only when you ask it to import them. Nothing you do in Chrolander is sent to the developer. The source code is public, so anyone can check this.
Full privacy policy: https://github.com/dhakdhakcom/chrolander/blob/main/PRIVACY.md

SUPPORT AND FEEDBACK
Open Settings and use the Feedback form: it opens a GitHub issue with your message filled in, and nothing is posted until you click Create. You can also go straight to https://github.com/dhakdhakcom/chrolander/issues
Source code: https://github.com/dhakdhakcom/chrolander
```

### Graphic assets

| Asset | Size | Status |
|---|---|---|
| Store icon | 128×128 PNG | `public/icons/128.png` |
| Screenshots (1 required, up to 5) | 1280×800 or 640×400 | Done, in `screenshots/`, upload in this order: `1-sections-and-tabs.png` (sections, cards and open tabs), `2-search.png` (search, dark theme), `3-drag-a-tab.png` (dragging a tab into a section), `4-organize.png` (two columns, compact cards, section menu and colors), `5-backups-and-bookmarks.png` (snapshots and bookmark import). The sites shown are made up, so no real brand appears. |
| Small promo tile | 440×280 | Done: `screenshots/small-promo-tile-440x280.png`. Upload it under **Promo tiles > Small promo tile**. |
| Marquee promo tile | 1400×560 | Done: `screenshots/marquee-promo-tile-1400x560.png`. Upload it under **Promo tiles > Marquee promo tile**. |

### Additional fields

- Official URL / homepage: `https://github.com/dhakdhakcom/chrolander` (also the manifest `homepage_url`)
- Support URL: `https://github.com/dhakdhakcom/chrolander/issues`
- Mature content: **No**

## Privacy practices tab

### Single purpose

Replaces the new tab page with a personal start page of shortcut cards, organised in sections, alongside a list of the user's open
tabs that can be saved as shortcuts.

### Permission justifications

Paste each row's justification into the matching box.

| Permission | What the user sees at install | Justification |
|---|---|---|
| `tabs` | "Read your browsing history" | The new tab page lists the user's currently open tabs (title, URL, favicon) in a side panel so they can switch to a tab, close it, or drag it into a section to save it as a shortcut card. It also marks open tabs that are already saved. Tabs are read only while the new tab page is open, are never transmitted, and are stored only when the user explicitly saves one as a card. The extension does not use the `history` API. |
| `storage` | No warning | Saves the user's sections, shortcuts, friendly names, colors and settings in `chrome.storage.sync` so they appear on the user's other signed-in computers, plus a small device list (a random id per install, a user-editable name and the day it last opened) so the user can choose which computers show a section. Uses `chrome.storage.local` for device-only sections, the cache of fetched card titles and descriptions, the 30-day Trash of deleted items, small local preferences, and a first-use date and saved-shortcut count used only to show a "Rate it" link once. While an update is applied, it briefly notes which Chrolander tabs are open so they can be put back. Nothing is sent to the developer. |
| `favicon` | No warning | Shows each card's and each open tab's site icon from Chrome's local favicon cache (`chrome-extension://<id>/_favicon/`), so no network request is made to display icons. |
| `bookmarks` (optional permission) | "Read and change your bookmarks", shown only when requested | Requested at runtime only when the user clicks "Import Chrome bookmarks" in Settings. The bookmark tree is read once to list folders that contain links; the folders the user picks are added as sections of shortcut cards. The permission is removed with `chrome.permissions.remove` as soon as the tree has been read, so the extension holds no bookmark access afterwards. Bookmarks are never changed and never transmitted. |
| `<all_urls>` (optional host permission) | "Read and change all your data on all websites", shown only when requested | Requested at runtime, only after the user clicks to allow it, to fetch the page the user is saving as a shortcut and read its `<title>` and description meta tags for the card. The fetch is a single GET with `credentials: 'omit'`, reads at most the first 512 KB, stops at `</head>`, and parses it in an inert `<template>` element so no page script runs. No content scripts are injected and no page the user browses is read or modified. The extension works fully without it. Shortcut URLs differ for every user, so the hosts cannot be listed in advance. |
| `chrome_url_overrides.newtab` | Replaces the new tab page | Core function: the extension is a new tab page. |

### Remote code

**No, I am not using remote code.** All JavaScript and CSS is bundled in the package. The extension page CSP is the MV3 default.

### Data usage

The dashboard defines "collect" as data leaving the user's device to the developer or a third party. Chrolander transmits nothing
to the developer or any third party, so tick **none** of the data types:

| Data type | Answer | Why |
|---|---|---|
| Personally identifiable information | Not collected | No accounts, no forms. |
| Health information | Not collected | |
| Financial and payment information | Not collected | Free, no payments. |
| Authentication information | Not collected | Fetches omit cookies; no passwords are read. |
| Personal communications | Not collected | |
| Location | Not collected | |
| Web history | Not collected | Open tabs are shown locally and never sent anywhere. The `history` API is not used. |
| User activity | Not collected | No analytics, clicks are not recorded. |
| Website content | Not collected | A saved page's title and description are read locally and stored only in the browser. |

Certify all three statements (all true):

- I do not sell or transfer user data to third parties, outside of the approved use cases.
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose.
- I do not use or transfer user data to determine creditworthiness or for lending purposes.

### Privacy policy URL

`https://github.com/dhakdhakcom/chrolander/blob/main/PRIVACY.md`

The same text is shown inside the extension at `settings.html#privacy` (source: `src/settings/Legal.svelte`). Change both together.

## Distribution tab

- Visibility: **Public**
- Regions: **All regions**
- Pricing: **Free**

## Account tab (one-time, done by the publisher)

- Verify the developer contact email. The store shows it on the listing, so use an address you are happy to make public.
- Pay the one-time developer registration fee if the account is new.

## Before each upload

- [ ] `version` bumped in `public/manifest.json` and `package.json` (the store rejects a version it has seen before)
- [ ] `npm run check` has no errors, `npm run build` succeeds
- [ ] Load `dist` unpacked and click through: new tab, add a card, drag a tab, settings, feedback
- [ ] ZIP made from the contents of `dist` (manifest at the ZIP root)
- [ ] This file, `PRIVACY.md` and `src/settings/Legal.svelte` still match what the code does
- [ ] Version history below updated

## Version history

| Version | Date | Changes |
|---|---|---|
| 0.14.0 | 2026-12-23 | Updates apply without restarting Chrome: by themselves once all Chrolander tabs have been out of sight for 30 seconds, or with an "Update ready" button. Open new tabs come back afterwards. Adds a small service worker that runs for about 30 seconds after Chrolander or Chrome is installed or updated. No new permissions. |
| 0.13.0 | 2026-12-22 | One-time "Rate it" link after saving a shortcut, once someone has used Chrolander for a while. New help answer about the Enhanced Safe Browsing warning. Privacy policy updated for the rating link. Includes the 0.12.1 crash fix. No new permissions. |
| 0.12.1 | 2026-12-22 | Fixed the new tab page crashing (STATUS_ACCESS_VIOLATION) when saving a site that sets an `application-title` meta tag, because of a Chrome 159 bug. |
| 0.12.0 | 2026-11-30 | Search box for shortcuts and open tabs (start typing, or press /). Arrow-key navigation between cards and tabs, Delete to trash a card. Collapse or expand all sections, with a shortcut count on collapsed sections. Automatic daily snapshots kept on each computer, with Restore in Settings. Import Chrome bookmark folders as sections (optional `bookmarks` permission, asked for on click and given back straight away). |
| 0.11.0 | 2026-11-27 | Show a section on all devices, this device only, or chosen devices. Devices list in Settings to rename or forget computers, and to show hidden sections here too. No new permissions. |
| 0.10.0 | 2026-11-27 | First store submission. A section too big to sync is caught and explained instead of silently not saving; imports report real failures and only accept web and Chrome links; a new computer no longer writes a default layout over incoming sync data; card details are retried after network failures; readable dark-theme buttons; Move left/right on cards and a Save menu on open tabs for keyboard users. |
| 0.9.1 | 2026-11-27 | Feedback form posts a prefilled GitHub issue. Public privacy policy, homepage link, full store listing. |
| 0.8.0 | 2026-11-27 | Settings: Help (FAQ), Feedback form, About with version, Privacy Policy, Terms of Service. New store description. |
| 0.7.0 | 2026-11-27 | Open all, section colors, "This device only" sections, drag a whole window. |
| 0.6.0 | 2026-11-27 | New logo, equal-size cards, menu icons. |
| 0.5.0 | 2026-11-27 | First complete version: sections, cards, drag and drop, card details, settings, export/import. |
