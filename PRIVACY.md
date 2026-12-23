# Chrolander Privacy Policy

Last updated 23 December 2026

Chrolander replaces Chrome's new tab page with sections of shortcut cards and a list of your open tabs. This policy explains exactly
what it reads, what it stores, and where that data goes. The same text is shown inside the extension at Settings → Privacy Policy.

**In short: Chrolander has no servers, no accounts, no analytics and no ads. Your data stays in your browser, and in your Chrome
sync account if you use Chrome sync.** The source code is public at <https://github.com/dhakdhakcom/chrolander>, so you can check
everything written here.

## What Chrolander reads

- **Your open tabs** (title, address and icon). Chrolander shows them in the panel on the right of the new tab page so you can switch
  to them, close them, or drag them into a section. They are read while a new tab page is open and are not saved anywhere unless you
  save a tab as a card.
- **Site icons**, from Chrome's own icon cache on your computer. This makes no network request.
- **The title and description of sites you save**, only if you allow site access (see below).
- **Your bookmarks**, only when you click *Import Chrome bookmarks* in Settings and allow it. Chrolander reads the folders once to
  show them to you, adds the ones you pick as sections, and gives up bookmark access straight away.
- **A link you paste** onto the new tab page, at the moment you paste it, to turn it into a card. Chrolander never reads your
  clipboard at any other time.

Chrolander does **not** read your browsing history, passwords, cookies, form data, or the content of pages you visit, and it reads
your bookmarks only as described above.

## Site access and card details

Site access is optional, and you are asked before it is turned on. When it is on and you add a card (or choose *Refresh details*),
Chrolander downloads the beginning of that one page, reads its title and description, and discards the rest. The request:

- goes straight from your browser to that website, and to no one else;
- is sent without your cookies, so the site does not see you as signed in;
- never runs the page's scripts;
- reveals to that website what any normal visit would, such as your IP address and browser type.

Chrolander never reads or changes pages you are browsing. You can remove site access at any time in Chrome's extension settings;
cards then show the tab title and icon instead.

## What Chrolander stores, and where

- **Your layout**: sections, card addresses, friendly names, colors, order, which sections are collapsed, and your settings. This is
  kept in Chrome's extension sync storage. If you are signed in to Chrome with sync turned on, Chrome copies it to your Google account
  so it appears on your other computers. That copy is handled by Google under
  [Google's Privacy Policy](https://policies.google.com/privacy); the Chrolander developer cannot see it.
- **Your device list**: for each computer where Chrolander opens, a random id, the name you give it (it starts as something like
  "Windows PC") and the day it last opened Chrolander. It is kept in the same sync storage, so you can choose which computers show a
  section. Chrolander reads no serial numbers, hardware ids or account details to make it; the id is created at random when
  Chrolander first runs. You can rename or forget a device in Settings.
- **Sections marked "This device only"**, the card titles and descriptions fetched from sites, and small preferences (such as your
  theme, and whether you said "Not now" to site access). These stay in this browser on this computer and are never synced.
  Sections you show on chosen devices are still synced to all of them, and are only hidden on the others.
- **Automatic snapshots**: copies of your layout taken once a day and before each import or restore, so you can go back to an
  earlier version from Settings. The last 10 are kept in this browser on this computer and are never synced.
- **The Trash**: cards and sections you delete are kept in this browser for 30 days so you can restore them, then removed for good.
  You can empty the Trash at any time.
- **The rating link**: to show a "Rate it" link once, after you have used Chrolander for a while, it keeps the day it first ran and a
  count of shortcuts you have saved. These stay in this browser. A marker that the link was shown is kept in sync storage, so it
  doesn't appear again on your other computers. The link opens Chrolander's Chrome Web Store page only if you click it.
- **While an update is applied**: a short note of which Chrolander tabs are open, so they can be put back. It stays in this browser and
  is deleted as soon as the update is done.
- **Backup files** you export are saved wherever you choose. Chrolander does not keep or upload them.

## What Chrolander does not do

- It does not send your data to the developer or to any server operated by the developer.
- It does not sell, rent or share your data with anyone.
- It does not use analytics, tracking, advertising or crash-reporting services.
- It does not load code from the internet. Everything it runs is included in the extension.
- It does not use your data for anything other than showing your new tab page, including credit scoring or lending.

## Feedback

The feedback form in Settings sends nothing by itself. It opens a new issue on Chrolander's public GitHub page with your message
filled in, and nothing is posted until you submit it there with your GitHub account. GitHub issues are public, so don't include
anything private. If you include technical details, they are only the version numbers and the number of sections and cards, which
you can see before sending. GitHub's handling of your account and posts is covered by
[GitHub's Privacy Statement](https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement).

## Your choices and deleting data

- Delete any card or section at any time. Deletions sync to your other computers.
- Export your layout from Settings to keep a copy, or to move it elsewhere.
- Remove site access in Chrome's extension settings to stop all requests to websites.
- Uninstalling Chrolander removes the data it stored in that browser.

## Children

Chrolander is a general-purpose tool and is not directed at children. It does not knowingly collect information from anyone.

## Changes to this policy

If what Chrolander reads or stores changes, this policy will be updated before that version is released, with a new date at the top.
The current policy is always available from Chrolander's settings page and at this address.

## Contact

Questions about privacy? Use the feedback form in Chrolander's settings and choose "A question", or open an issue at
<https://github.com/dhakdhakcom/chrolander/issues>.
