/** Facts shown on the settings page's Help and About sections. */

/**
 * Where the feedback form sends messages: the repository's "new issue" page,
 * e.g. 'https://github.com/OWNER/chrolander/issues/new'. The form opens it with
 * the title and body filled in; the user submits it on GitHub. Leave empty to
 * offer "Copy message" only.
 */
export const FEEDBACK_ISSUES_URL = 'https://github.com/dhakdhakcom/chrolander/issues/new';

export function feedbackIssueUrl(title: string, body: string): string | null {
  if (!FEEDBACK_ISSUES_URL) return null;
  const url = new URL(FEEDBACK_ISSUES_URL);
  url.searchParams.set('title', title);
  url.searchParams.set('body', body);
  return url.toString();
}

/** Effective date of the Privacy Policy and Terms of Service shown in the extension. */
export const LEGAL_UPDATED = '27 November 2026';

export function extensionVersion(): string {
  try {
    return chrome.runtime.getManifest().version;
  } catch {
    return 'unknown';
  }
}

export function browserVersion(): string {
  return /Chrome\/([\d.]+)/.exec(navigator.userAgent)?.[1] ?? 'unknown';
}

export function platformName(): string {
  const ua = navigator.userAgent;
  if (/Windows/.test(ua)) return 'Windows';
  if (/Mac OS X/.test(ua)) return 'macOS';
  if (/CrOS/.test(ua)) return 'ChromeOS';
  if (/Linux/.test(ua)) return 'Linux';
  return 'unknown';
}
