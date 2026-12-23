# Changelog

Notable changes in each version of Chrolander.

## 0.14.0 (2026-12-23)

### Fixed

- Updates no longer wait for Chrome to restart. Chrome installs an extension update only when none of its pages are open, and a new tab is nearly always open. Chrolander now switches to a downloaded version by itself once all its tabs have been out of sight for 30 seconds, and puts your new tabs back. It waits while you have something typed, a dialog or Settings open.

### Added

- An "Update ready" button at the top of the page when a new version is waiting, to switch to it straight away.

## 0.13.0 (2026-12-22)

### Added

- A small "Enjoying Chrolander? Rate it" link. It appears once, after you save a shortcut, and only when you have used Chrolander for a while. It never comes back, on any of your computers.
- A help answer explaining why Chrome's Enhanced Safe Browsing may say Chrolander is "not trusted".

### Changed

- The privacy policy now covers what the rating link stores: the day Chrolander first ran and a count of saved shortcuts, kept on your computer, and a synced marker that the link was shown.

## 0.12.1 (2026-12-22)

### Fixed

- The new tab page no longer crashes with "STATUS_ACCESS_VIOLATION" after you save certain sites. A bug in Chrome 159 crashed the page when Chrolander read the title and description of a site that uses an `application-title` tag. Chrolander now reads those details in a way that avoids the bug.

## 0.12.0 (2026-11-30)

### Added

- Search for shortcuts and open tabs: start typing on the page, or press `/`.
- Arrow keys move between cards and open tabs, and Delete moves a card to the Trash.
- Collapse or expand all sections at once. Collapsed sections show how many shortcuts they hold.
- Automatic daily snapshots of your layout on each computer, with Restore in Settings.
- Import Chrome bookmark folders as sections. Bookmark access is optional and is given back right after the import.

## Earlier versions

See the version history in [CHROMEWEBSTORE.md](CHROMEWEBSTORE.md#version-history).
