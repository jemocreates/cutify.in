import test from 'node:test';
import assert from 'node:assert/strict';
import { Directory } from '@capacitor/filesystem';
import {
  blobToBase64,
  bytesToBase64,
  DownloadPlatformDeps,
  notifyDownloadResult,
  resolveMimeType,
  resolveUniqueNativeFileName,
  sanitizeDownloadFileName,
  saveFileBlob,
  shareFileBlob,
} from './download';
import { getTranslations } from '../i18n/translations';

function createMockDeps(overrides: Partial<DownloadPlatformDeps> = {}): {
  deps: DownloadPlatformDeps;
  calls: {
    checkPermissions: number;
    requestPermissions: number;
    writeFile: Array<{ path: string; data: string; directory: Directory; recursive?: boolean }>;
    getUri: Array<{ path: string; directory: Directory }>;
    share: Array<{ title?: string; text?: string; files?: string[]; dialogTitle?: string }>;
    webShare: Array<{ title?: string; files?: File[] }>;
    webDownload: Array<{ blob: Blob; fileName: string }>;
  };
} {
  const calls = {
    checkPermissions: 0,
    requestPermissions: 0,
    writeFile: [] as Array<{ path: string; data: string; directory: Directory; recursive?: boolean }>,
    getUri: [] as Array<{ path: string; directory: Directory }>,
    share: [] as Array<{ title?: string; text?: string; files?: string[]; dialogTitle?: string }>,
    webShare: [] as Array<{ title?: string; files?: File[] }>,
    webDownload: [] as Array<{ blob: Blob; fileName: string }>,
  };

  const deps: DownloadPlatformDeps = {
    isNative: () => false,
    getPlatform: () => 'web',
    checkPermissions: async () => {
      calls.checkPermissions++;
      return { publicStorage: 'granted' };
    },
    requestPermissions: async () => {
      calls.requestPermissions++;
      return { publicStorage: 'granted' };
    },
    writeFile: async (opts) => {
      calls.writeFile.push(opts);
      return { uri: `file:///storage/emulated/0/${opts.directory}/${opts.path}` };
    },
    getUri: async (opts) => {
      calls.getUri.push(opts);
      return { uri: `file:///data/user/0/app.cutify/${opts.directory}/${opts.path}` };
    },
    share: async (opts) => {
      calls.share.push(opts);
      return {};
    },
    canWebShareFiles: () => false,
    webShare: async (data) => {
      calls.webShare.push(data);
    },
    webDownload: (blob, fileName) => {
      calls.webDownload.push({ blob, fileName });
    },
    ...overrides,
  };

  return { deps, calls };
}

test('resolveMimeType maps PDF, JPG, PNG, ZIP, TXT, and .pkvault accurately', () => {
  assert.equal(resolveMimeType('report.pdf', ''), 'application/pdf');
  assert.equal(resolveMimeType('scan.JPG', 'application/octet-stream'), 'image/jpeg');
  assert.equal(resolveMimeType('photo.jpeg'), 'image/jpeg');
  assert.equal(resolveMimeType('page.png'), 'image/png');
  assert.equal(resolveMimeType('bundle.zip'), 'application/zip');
  assert.equal(resolveMimeType('notes.txt'), 'text/plain');
  assert.equal(resolveMimeType('secret.pkvault'), 'application/octet-stream');
  assert.equal(resolveMimeType('custom.bin', 'image/png'), 'image/png');
});

test('sanitizeDownloadFileName preserves extensions and strips unsafe characters', () => {
  assert.equal(sanitizeDownloadFileName('My Report 2026.pdf', 'application/pdf'), 'My Report 2026.pdf');
  assert.equal(sanitizeDownloadFileName('invoice:01/02*?.pdf', 'application/pdf'), 'invoice_01_02_.pdf');
  assert.equal(sanitizeDownloadFileName('scan_no_ext', 'application/pdf'), 'scan_no_ext.pdf');
  assert.equal(sanitizeDownloadFileName('photo_no_ext', 'image/png'), 'photo_no_ext.png');
  assert.equal(sanitizeDownloadFileName('..hidden.jpg', 'image/jpeg'), 'hidden.jpg');
  assert.equal(sanitizeDownloadFileName('backup.pkvault'), 'backup.pkvault');
});

test('bytesToBase64 and blobToBase64 preserve binary bytes across multi-chunk payloads (>96 KB)', async () => {
  const size = 98_321;
  const payload = new Uint8Array(size);
  // Start with PDF magic bytes %PDF-1.7
  const header = new TextEncoder().encode('%PDF-1.7\n');
  payload.set(header, 0);
  for (let i = header.length; i < size; i++) {
    payload[i] = (i * 73 + 19) & 0xff;
  }

  const b64 = bytesToBase64(payload);
  const decoded = Buffer.from(b64, 'base64');
  assert.equal(decoded.length, payload.length);
  assert.ok(Buffer.compare(decoded, Buffer.from(payload)) === 0);

  const blob = new Blob([payload], { type: 'application/pdf' });
  const blobB64 = await blobToBase64(blob);
  assert.equal(blobB64, b64);
});

test('saveFileBlob uses web anchor download when not running natively', async () => {
  const { deps, calls } = createMockDeps();
  const data = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const res = await saveFileBlob(new Blob([data]), 'page-1.png', {}, deps);

  assert.equal(res.ok, true);
  assert.equal(res.method, 'web');
  assert.equal(res.fileName, 'page-1.png');
  assert.equal(calls.webDownload.length, 1);
  assert.equal(calls.webDownload[0].fileName, 'page-1.png');
  assert.equal(calls.webDownload[0].blob.type, 'image/png');
  assert.equal(calls.writeFile.length, 0);
});

test('saveFileBlob writes binary PDF directly to Android Documents/Cutify', async () => {
  const { deps, calls } = createMockDeps({
    isNative: () => true,
    getPlatform: () => 'android',
    checkPermissions: async () => {
      calls.checkPermissions++;
      return { publicStorage: 'prompt' };
    },
  });

  const pdfBytes = new TextEncoder().encode('%PDF-1.4\nhello cutify\n%%EOF');
  const res = await saveFileBlob(new Blob([pdfBytes], { type: 'application/pdf' }), 'contract.pdf', {}, deps);

  assert.equal(res.ok, true);
  assert.equal(res.method, 'native-saved');
  assert.equal(res.location, 'Documents/Cutify/contract.pdf');
  assert.equal(calls.checkPermissions, 1);
  assert.equal(calls.requestPermissions, 1);
  assert.equal(calls.writeFile.length, 1);
  assert.equal(calls.writeFile[0].directory, Directory.Documents);
  assert.equal(calls.writeFile[0].path, 'Cutify/contract.pdf');
  assert.equal(calls.writeFile[0].recursive, true);
  assert.deepEqual(Buffer.from(calls.writeFile[0].data, 'base64'), Buffer.from(pdfBytes));
});

test('saveFileBlob falls back to Android Cache + Share sheet when Documents write fails', async () => {
  const { deps, calls } = createMockDeps({
    isNative: () => true,
    getPlatform: () => 'android',
    checkPermissions: async () => {
      throw new Error('Legacy permission unavailable on API 34');
    },
    writeFile: async (opts) => {
      calls.writeFile.push(opts);
      if (opts.directory === Directory.Documents) {
        throw new Error('EACCES: Scoped storage denied');
      }
      return { uri: `file:///cache/${opts.path}` };
    },
  });

  const jpgBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
  const res = await saveFileBlob(new Blob([jpgBytes], { type: 'image/jpeg' }), 'scan-01.jpg', {}, deps);

  assert.equal(res.ok, true);
  assert.equal(res.method, 'native-shared');
  assert.equal(calls.writeFile.length, 2);
  assert.equal(calls.writeFile[0].directory, Directory.Documents);
  assert.equal(calls.writeFile[1].directory, Directory.Cache);
  assert.equal(calls.share.length, 1);
  assert.deepEqual(calls.share[0].files, ['file:///cache/scan-01.jpg']);
  assert.deepEqual(Buffer.from(calls.writeFile[1].data, 'base64'), Buffer.from(jpgBytes));
});

test('shareFileBlob handles user cancellation cleanly without reporting error', async () => {
  const { deps } = createMockDeps({
    isNative: () => true,
    getPlatform: () => 'android',
    share: async () => {
      throw new Error('Share canceled');
    },
  });

  const res = await shareFileBlob(new Blob(['hello'], { type: 'text/plain' }), 'notes.txt', {}, deps);
  assert.equal(res.ok, false);
  assert.equal(res.method, 'cancelled');

  const toasts: Array<{ msg: string; tone?: string }> = [];
  notifyDownloadResult(res, getTranslations('en'), (msg, tone) => toasts.push({ msg, tone }));
  assert.equal(toasts.length, 0);
});

test('saveFileBlob reports error when both Documents and Cache fail on Android', async () => {
  const { deps } = createMockDeps({
    isNative: () => true,
    getPlatform: () => 'android',
    writeFile: async () => {
      throw new Error('No space left on device');
    },
  });

  const res = await saveFileBlob(new Blob([new Uint8Array([1, 2, 3])]), 'archive.zip', {}, deps);
  assert.equal(res.ok, false);
  assert.equal(res.method, 'error');
  assert.match(res.error || '', /No space/);

  const toastsEn: Array<{ msg: string; tone?: string }> = [];
  notifyDownloadResult(res, getTranslations('en'), (msg, tone) => toastsEn.push({ msg, tone }));
  assert.equal(toastsEn[0]?.tone, 'error');

  const toastsTa: Array<{ msg: string; tone?: string }> = [];
  notifyDownloadResult(res, getTranslations('ta'), (msg, tone) => toastsTa.push({ msg, tone }));
  assert.equal(toastsTa[0]?.tone, 'error');
  assert.ok(/[\u0B80-\u0BFF]/.test(toastsTa[0]?.msg || ''));
});

test('notifyDownloadResult emits localized English and Tamil success notifications', () => {
  const enMessages: string[] = [];
  notifyDownloadResult(
    { ok: true, method: 'native-saved', fileName: 'a.pdf', location: 'Documents/Cutify/a.pdf' },
    getTranslations('en'),
    (msg) => enMessages.push(msg)
  );
  assert.equal(enMessages[0], 'Saved to Documents/Cutify/a.pdf');

  const taMessages: string[] = [];
  notifyDownloadResult(
    { ok: true, method: 'native-saved', fileName: 'a.pdf', location: 'Documents/Cutify/a.pdf' },
    getTranslations('ta'),
    (msg) => taMessages.push(msg)
  );
  assert.ok(taMessages[0]?.includes('Documents/Cutify/a.pdf'));
  assert.ok(/[\u0B80-\u0BFF]/.test(taMessages[0] || ''));
});

test('resolveUniqueNativeFileName avoids overwriting existing Android Documents exports', async () => {
  const existing = new Set(['Cutify/report.pdf', 'Cutify/report (1).pdf']);
  const { deps } = createMockDeps({
    isNative: () => true,
    getPlatform: () => 'android',
    stat: async ({ path }) => {
      if (existing.has(path)) {
        return {
          type: 'file',
          size: 100,
          ctime: 1,
          mtime: 1,
          uri: `file:///Documents/${path}`,
        };
      }
      throw new Error('File does not exist');
    },
  });

  const unique = await resolveUniqueNativeFileName('Cutify', 'report.pdf', deps);
  assert.equal(unique, 'report (2).pdf');

  const saved = await saveFileBlob(
    new Blob(['%PDF-1.4'], { type: 'application/pdf' }),
    'report.pdf',
    {},
    deps
  );
  assert.equal(saved.ok, true);
  assert.equal(saved.fileName, 'report (2).pdf');
  assert.equal(saved.location, 'Documents/Cutify/report (2).pdf');
});
