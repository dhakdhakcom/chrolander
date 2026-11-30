import type { Card, Panel } from './types';
import { isAllowedUrl, newId, normalizeUrl } from './url';

/*
 * One-time import of Chrome bookmarks. The "bookmarks" permission is optional: it is asked
 * for when the user clicks "Import Chrome bookmarks", the tree is read once, and the
 * permission is given back straight away, so Chrolander never keeps access to bookmarks.
 */
const PERMISSION: chrome.permissions.Permissions = { permissions: ['bookmarks'] };

/** A bookmark folder that holds links directly. */
export interface BookmarkFolder {
  id: string;
  /** "Bookmarks bar › Work › Tools" */
  path: string;
  /** The folder's own name, used as the section title. */
  title: string;
  links: { url: string; title: string }[];
}

/** Synced sections must fit in 8 KB each, so big folders are split into several sections. */
export const CARDS_PER_SECTION = 50;

/** Ask for bookmark access, read every folder with links, then give the access back. */
export async function readBookmarkFolders(): Promise<BookmarkFolder[] | null> {
  if (!(await chrome.permissions.request(PERMISSION))) return null;
  try {
    const tree = await chrome.bookmarks.getTree();
    const out: BookmarkFolder[] = [];
    const walk = (node: chrome.bookmarks.BookmarkTreeNode, trail: string[]) => {
      if (!node.children) return;
      const path = node.title ? [...trail, node.title] : trail;
      const links = node.children
        .filter((c) => !c.children && c.url && isAllowedUrl(c.url))
        .map((c) => ({ url: c.url!, title: c.title || c.url! }));
      if (links.length && node.title) out.push({ id: node.id, path: path.join(' › '), title: node.title, links });
      for (const c of node.children) walk(c, path);
    };
    for (const root of tree) walk(root, []);
    return out;
  } finally {
    await chrome.permissions.remove(PERMISSION).catch(() => {});
  }
}

/** Turn folders into new sections (duplicates within a folder dropped, big folders split). */
export function foldersToPanels(folders: BookmarkFolder[]): Panel[] {
  const panels: Panel[] = [];
  for (const f of folders) {
    const seen = new Set<string>();
    const cards: Card[] = [];
    for (const l of f.links) {
      const n = normalizeUrl(l.url);
      if (seen.has(n)) continue;
      seen.add(n);
      cards.push({ id: newId(), url: l.url });
    }
    const title = f.title.slice(0, 100);
    for (let i = 0; i < cards.length; i += CARDS_PER_SECTION) {
      const part = i / CARDS_PER_SECTION;
      panels.push({ id: newId(), title: part ? `${title} ${part + 1}` : title, collapsed: false, cards: cards.slice(i, i + CARDS_PER_SECTION) });
    }
  }
  return panels;
}
