import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CONTACT_EMAIL,
  CONTACT_EMAIL_SUBJECT,
  GITHUB_URL,
  INSTAGRAM_URL,
  buildAndroidGmailIntentUrl,
  buildMailtoUrl,
  handleContactEmailClick,
} from './contactLinks';

test('contact URLs match required handles, email, and subject', () => {
  assert.equal(INSTAGRAM_URL, 'https://www.instagram.com/jemocreates/');
  assert.equal(GITHUB_URL, 'https://github.com/jemocreates');
  assert.equal(buildMailtoUrl(), 'mailto:jemocreates@gmail.com?subject=Contact%20Cutify');

  const intentUrl = buildAndroidGmailIntentUrl();
  assert.ok(intentUrl.startsWith('intent://compose?'));
  assert.ok(intentUrl.includes(`to=${encodeURIComponent(CONTACT_EMAIL)}`));
  assert.ok(intentUrl.includes(`subject=${encodeURIComponent(CONTACT_EMAIL_SUBJECT)}`));
  assert.ok(intentUrl.includes('package=com.google.android.gm'));
  assert.ok(intentUrl.includes('S.browser_fallback_url='));
});

test('handleContactEmailClick leaves standard mailto navigation untouched on web', () => {
  let prevented = false;
  const opened: string[] = [];

  const result = handleContactEmailClick(
    { preventDefault: () => { prevented = true; } },
    {
      isAndroidNative: () => false,
      openUrl: (u) => opened.push(u),
      isDocumentVisible: () => true,
      scheduleFallback: () => {},
    }
  );

  assert.equal(result, 'web-default');
  assert.equal(prevented, false);
  assert.equal(opened.length, 0);
});

test('handleContactEmailClick tries Gmail intent on Android and falls back only if still visible', () => {
  let prevented = false;
  const opened: string[] = [];
  const fallbacks: Array<() => void> = [];
  let visible = true;

  const result = handleContactEmailClick(
    { preventDefault: () => { prevented = true; } },
    {
      isAndroidNative: () => true,
      openUrl: (u) => opened.push(u),
      isDocumentVisible: () => visible,
      scheduleFallback: (fn) => { fallbacks.push(fn); },
    }
  );

  assert.equal(result, 'android-gmail-intent');
  assert.equal(prevented, true);
  assert.equal(opened.length, 1);
  assert.equal(opened[0], buildAndroidGmailIntentUrl());
  assert.equal(fallbacks.length, 1);

  // Simulate Gmail not opening (app remains visible): fallback triggers mailto:
  fallbacks[0]();
  assert.equal(opened.length, 2);
  assert.equal(opened[1], buildMailtoUrl());

  // Simulate Gmail opening (app moves to background): fallback does NOT fire
  visible = false;
  fallbacks[0]();
  assert.equal(opened.length, 2);
});

test('handleContactEmailClick falls back immediately when Gmail intent throws on Android', () => {
  const opened: string[] = [];
  let attempts = 0;

  const result = handleContactEmailClick(
    { preventDefault: () => {} },
    {
      isAndroidNative: () => true,
      openUrl: (u) => {
        attempts += 1;
        if (attempts === 1) throw new Error('Intent not supported');
        opened.push(u);
      },
      isDocumentVisible: () => true,
      scheduleFallback: () => {},
    }
  );

  assert.equal(result, 'android-mailto-fallback');
  assert.deepEqual(opened, [buildMailtoUrl()]);
});
