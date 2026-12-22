# Changelog

Notable changes in each version of Chrolander.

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
