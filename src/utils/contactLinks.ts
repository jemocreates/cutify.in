import { Capacitor } from '@capacitor/core';

export const INSTAGRAM_URL = 'https://www.instagram.com/jemocreates/';
export const GITHUB_URL = 'https://github.com/jemocreates';
export const CONTACT_EMAIL = 'jemocreates@gmail.com';
export const CONTACT_EMAIL_SUBJECT = 'Contact Cutify';

export interface EmailOpenDeps {
  isAndroidNative: () => boolean;
  openUrl: (url: string) => void;
  isDocumentVisible: () => boolean;
  scheduleFallback: (fn: () => void, delayMs: number) => void;
}

export function buildMailtoUrl(
  email: string = CONTACT_EMAIL,
  subject: string = CONTACT_EMAIL_SUBJECT
): string {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}`;
}

export function buildAndroidGmailIntentUrl(
  email: string = CONTACT_EMAIL,
  subject: string = CONTACT_EMAIL_SUBJECT
): string {
  const fallbackMailto = buildMailtoUrl(email, subject);
  return `intent://compose?to=${encodeURIComponent(email)}&subject=${encodeURIComponent(
    subject
  )}#Intent;scheme=mailto;package=com.google.android.gm;S.browser_fallback_url=${encodeURIComponent(
    fallbackMailto
  )};end`;
}

export function isAndroidNativeApp(): boolean {
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  } catch {
    return false;
  }
}

const defaultDeps: EmailOpenDeps = {
  isAndroidNative: isAndroidNativeApp,
  openUrl: (url: string) => {
    window.location.href = url;
  },
  isDocumentVisible: () =>
    typeof document === 'undefined' ? false : document.visibilityState === 'visible',
  scheduleFallback: (fn: () => void, delayMs: number) => {
    window.setTimeout(fn, delayMs);
  },
};

/**
 * Opens Gmail compose directly on Android native when available, falling back
 * cleanly to the system mailto: chooser if Gmail cannot handle the intent.
 * On web browsers, lets the anchor's native mailto: link handle navigation.
 */
export function handleContactEmailClick(
  event?: { preventDefault: () => void },
  deps: EmailOpenDeps = defaultDeps
): 'web-default' | 'android-gmail-intent' | 'android-mailto-fallback' {
  if (!deps.isAndroidNative()) {
    return 'web-default';
  }

  event?.preventDefault();
  const gmailIntentUrl = buildAndroidGmailIntentUrl();
  const mailtoUrl = buildMailtoUrl();

  try {
    deps.openUrl(gmailIntentUrl);
  } catch {
    deps.openUrl(mailtoUrl);
    return 'android-mailto-fallback';
  }

  // If the WebView stayed in the foreground after attempting the Gmail intent,
  // Gmail is unavailable or unhandled — fall back to the system email chooser.
  deps.scheduleFallback(() => {
    if (deps.isDocumentVisible()) {
      deps.openUrl(mailtoUrl);
    }
  }, 650);

  return 'android-gmail-intent';
}
