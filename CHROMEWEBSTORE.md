# Chrome Web Store listing: Chrolander

Last updated: 27 November 2026 · Version 0.8.0

Copy-paste source for the Chrome Developer Dashboard. Keep it in step with `public/manifest.json`.
Not shipped in the extension ZIP (zip only the `dist` folder).

## Name

Chrolander

## Summary (manifest `description`, max 132 characters)

Turn your new tab into sections of shortcut cards. Drag open tabs in to save them, and keep your layout in sync across computers.

## Category

Productivity (Workflow & planning)

## Detailed description (plain text, the store strips formatting)

Chrolander replaces Chrome's new tab page with a tidy home for the sites you use every day. Group your shortcuts into sections, see all your open tabs at a glance, and save any tab with a simple drag.

FEATURES
• Sections of shortcut cards: create as many as you like, rename them, reorder them, collapse the ones you don't need right now, and give each one a soft color.
• Rich cards: every shortcut shows the site's icon, title, a one-line description and its domain. Give any card a friendly name of your own.
• Your open tabs on the right: every window, grouped and updated live. Click to switch to a tab, or close it from the list. A dot marks tabs you've already saved.
• Drag to save: drop a tab into a section to turn it into a card. Drop a whole window heading to save all of its tabs at once. The tabs stay open.
• Open all: open every card in a section in one click.
• Syncs across computers: your sections and settings follow you through Chrome sync. Mark a section "This device only" to keep it on one computer.
• Make it yours: light, dark or system theme, compact or comfortable cards, one to four columns, and open cards in the foreground or background.
• Safe edits: deletes happen instantly with an Undo button, never a confirmation box. Export and import your layout as a backup file.
• Keyboard friendly: every drag has a menu alternative (Move to, Move up, Move down).
• Fast and light: the page appears instantly and the whole extension is small.

HOW TO USE
1. Open a new tab. You start with one empty "Favorites" section.
2. Drag a tab from the right into the section, or click + to type an address, or paste a link anywhere on the page.
3. Click a card to open the site. Right-click a card, or use its ⋯ menu, to rename, edit, refresh or delete it.
4. Click the gear icon for settings, help, feedback and backups.

PRIVACY
Chrolander has no servers, no accounts, no analytics and no ads. It does not read your browsing history, bookmarks or passwords. Your layout is stored in your browser and, if you use Chrome sync, in your Google account. Full policy: [PRIVACY POLICY URL]

PERMISSIONS
• "Read your browsing history": Chrome shows this wording for the tabs permission. Chrolander uses it only to list your currently open tabs on the new tab page. It does not read your history.
• "Read and change all your data on all websites" (optional, asked for separately): lets Chrolander read the title and description of the sites you save, to show on cards. It never changes or runs anything on pages. You can say no and cards still work.

SUPPORT
Questions or ideas? Open Settings and use the Feedback form, or open an issue at [GITHUB ISSUES URL].

## Single purpose

Replaces the new tab page with a personal start page of shortcut cards, organised in sections, alongside a list of the user's open tabs that can be saved as shortcuts.

## Permission justifications

| Permission | Justification |
|---|---|
| `tabs` | The new tab page lists the user's open tabs (title, URL, icon) in a side panel so they can switch to, close, or drag a tab into a section to save it as a shortcut. Tabs are read only while the new tab page is open and are not stored unless the user saves one. |
| `storage` | Saves the user's sections, shortcuts, friendly names, colors and settings in `chrome.storage.sync` so they appear on the user's other computers; caches fetched card titles/descriptions and device-only sections in `chrome.storage.local`. |
| `favicon` | Shows each card's and tab's site icon from Chrome's local favicon cache, without any network request. |
| `<all_urls>` (optional host permission, requested at runtime) | When the user adds a shortcut, the extension fetches that one page (without cookies, first 512 KB only, scripts never run) to read its `<title>` and description meta tags for the card. Requested only after a user action, and the extension works fully without it. URLs vary per user, so the host cannot be narrowed in advance. |
| `chrome_url_overrides.newtab` | Core function: replaces the new tab page. |

Remote code: **No.** All JavaScript is bundled in the package.

## Data use disclosure (dashboard "Privacy practices" tab)

Chrolander does not collect data: nothing is transmitted to the developer.
Recommended answers (the dashboard defines "collect" as data leaving the device to the developer or a third party):

- Personally identifiable info, health, financial, authentication, personal communications, location: **not collected**.
- Web history: **not collected** (open tabs are shown locally, never sent anywhere).
- User activity: **not collected**.
- Website content: **not collected** (page title/description is read locally for the card and stored only in the browser).

Certifications (all true): not sold to third parties; not used or transferred for purposes unrelated to the single purpose; not used for creditworthiness or lending.

Privacy policy URL: **needs hosting.** The full text lives in the extension at `settings.html#privacy` (source: `src/settings/Legal.svelte`). Publish the same text at a public URL (for example GitHub Pages) and put that URL here and in the description above. Add a contact email to the hosted copy: the store requires one.

## Assets checklist

- [x] Icons 16, 48, 128 (`public/icons/`)
- [ ] Screenshots, 1280×800 (at least 1, up to 5): light and dark new tab page, drag in progress, settings
- [ ] Small promo tile 440×280
- [ ] Privacy policy hosted at a public URL
- [ ] Public GitHub repository created; set `FEEDBACK_ISSUES_URL` in `src/lib/about.ts`
- [ ] Contact email for the privacy policy (the store requires one even with GitHub Issues)

## Version history

| Version | Date | Changes |
|---|---|---|
| 0.8.0 | 2026-11-27 | Settings: Help (FAQ), Feedback form, About with version, Privacy Policy, Terms of Service. New store description. |
| 0.7.0 | 2026-11-27 | Open all, section colors, "This device only" sections, drag a whole window. |
| 0.6.0 | 2026-11-27 | New logo, equal-size cards, menu icons. |
| 0.5.0 | 2026-11-27 | First complete version: sections, cards, drag and drop, card details, settings, export/import. |
