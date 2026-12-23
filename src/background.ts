import { restoreTabs } from './lib/restore';

// The only background code. Chrome starts it after an install or update of Chrolander or
// of Chrome itself, and stops it again after about 30 seconds. Keep it that way: no other listeners.
chrome.runtime.onInstalled.addListener(() => void restoreTabs());
