import test from 'node:test';
import assert from 'node:assert/strict';
import {
  base64ToBlob,
  parseIncomingNativeFile,
  resolveIncomingFile,
  sanitizeIncomingFileName,
  shouldSkipDuplicateOpen,
} from './openWith';

test('resolveIncomingFile routes PDF and supported image formats accurately', () => {
  assert.deepEqual(resolveIncomingFile('report.pdf', 'application/pdf'), {
    target: 'pdf-viewer',
    mimeType: 'application/pdf',
  });
  assert.deepEqual(resolveIncomingFile('photo.jpg', 'image/jpeg'), {
    target: 'image-editor',
    mimeType: 'image/jpeg',
  });
  assert.deepEqual(resolveIncomingFile('scan.jpeg', 'image/jpg'), {
    target: 'image-editor',
    mimeType: 'image/jpeg',
  });
  assert.deepEqual(resolveIncomingFile('page.png', 'image/png'), {
    target: 'image-editor',
    mimeType: 'image/png',
  });
  assert.deepEqual(resolveIncomingFile('card.webp', 'image/webp'), {
    target: 'image-editor',
    mimeType: 'image/webp',
  });
});

test('resolveIncomingFile falls back to extension for octet-stream or empty MIME', () => {
  assert.deepEqual(resolveIncomingFile('invoice.PDF', 'application/octet-stream'), {
    target: 'pdf-viewer',
    mimeType: 'application/pdf',
  });
  assert.deepEqual(resolveIncomingFile('capture.webp', ''), {
    target: 'image-editor',
    mimeType: 'image/webp',
  });
});

test('resolveIncomingFile rejects unsupported formats that Cutify cannot open', () => {
  assert.equal(resolveIncomingFile('notes.txt', 'text/plain').target, 'unsupported');
  assert.equal(
    resolveIncomingFile(
      'doc.docx',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ).target,
    'unsupported'
  );
  assert.equal(
    resolveIncomingFile(
      'sheet.xlsx',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ).target,
    'unsupported'
  );
  assert.equal(
    resolveIncomingFile(
      'slides.pptx',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    ).target,
    'unsupported'
  );
  assert.equal(resolveIncomingFile('archive.zip', 'application/zip').target, 'unsupported');
  assert.equal(resolveIncomingFile('notes.txt', 'application/octet-stream').target, 'unsupported');
});

test('sanitizeIncomingFileName strips unsafe characters and appends missing extension', () => {
  assert.equal(sanitizeIncomingFileName('my:doc/2026?.pdf', 'application/pdf'), 'my_doc_2026_.pdf');
  assert.equal(sanitizeIncomingFileName('scan_01', 'image/jpeg'), 'scan_01.jpg');
  assert.equal(sanitizeIncomingFileName('', 'image/png'), 'document.png');
});

test('base64ToBlob decodes raw and data-URL base64 accurately', async () => {
  const sample = Buffer.from('%PDF-1.4 sample bytes').toString('base64');
  const blob1 = base64ToBlob(sample, 'application/pdf');
  assert.equal(blob1.type, 'application/pdf');
  assert.equal(await blob1.text(), '%PDF-1.4 sample bytes');

  const blob2 = base64ToBlob(`data:application/pdf;base64,${sample}`, 'application/pdf');
  assert.equal(blob2.size, blob1.size);
});

test('parseIncomingNativeFile parses valid payloads and rejects invalid/unsupported ones', async () => {
  const pdfBase64 = Buffer.from('%PDF-1.7 test').toString('base64');
  const okPdf = parseIncomingNativeFile({
    uri: 'content://com.android.providers.downloads.documents/document/42',
    name: 'statement.pdf',
    mimeType: 'application/pdf',
    dataBase64: pdfBase64,
  });
  assert.equal(okPdf.ok, true);
  if (okPdf.ok) {
    assert.equal(okPdf.file.target, 'pdf-viewer');
    assert.equal(okPdf.file.name, 'statement.pdf');
    assert.equal(okPdf.file.blob.size, 13);
  }

  const badExt = parseIncomingNativeFile({
    uri: 'content://provider/doc/99',
    name: 'file.docx',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    dataBase64: pdfBase64,
  });
  assert.deepEqual(badExt, { ok: false, reason: 'unsupported' });

  const emptyPayload = parseIncomingNativeFile({
    uri: 'content://provider/doc/100',
    name: 'broken.pdf',
    mimeType: 'application/pdf',
    dataBase64: '   ',
  });
  assert.deepEqual(emptyPayload, { ok: false, reason: 'invalid' });
});

test('shouldSkipDuplicateOpen suppresses repeats only within window', () => {
  assert.equal(shouldSkipDuplicateOpen('k1', 'k1', 1000, 1500, 2000), true);
  assert.equal(shouldSkipDuplicateOpen('k1', 'k1', 1000, 3500, 2000), false);
  assert.equal(shouldSkipDuplicateOpen('k2', 'k1', 1000, 1200, 2000), false);
});
