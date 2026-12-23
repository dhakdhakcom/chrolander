import { restoreTabs } from './lib/restore';

// The only background code. Chrome starts it after an install or update, and it stops again
// within seconds. Keep it that way: no other listeners.
chrome.runtime.onInstalled.addListener(() => void restoreTabs());
