import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import { inspectZipSafety, sanitizeArchivePath } from './archiveSecurity';

describe('sanitizeArchivePath', () => {
  it('allows normal relative OOXML paths', () => {
    assert.equal(sanitizeArchivePath('word/document.xml'), 'word/document.xml');
    assert.equal(sanitizeArchivePath('[Content_Types].xml'), '[Content_Types].xml');
    assert.equal(sanitizeArchivePath('xl/worksheets/sheet1.xml'), 'xl/worksheets/sheet1.xml');
  });

  it('blocks traversal, absolute paths, backslashes, drive letters, and null bytes', () => {
    assert.equal(sanitizeArchivePath('../secret.txt'), null);
    assert.equal(sanitizeArchivePath('word/../../etc/passwd'), null);
    assert.equal(sanitizeArchivePath('/etc/passwd'), null);
    assert.equal(sanitizeArchivePath('C:\\Windows\\System32\\cmd.exe'), null);
    assert.equal(sanitizeArchivePath('word\\document.xml'), null);
    assert.equal(sanitizeArchivePath('word/doc\0.xml'), null);
    assert.equal(sanitizeArchivePath(''), null);
  });
});

describe('inspectZipSafety', () => {
  it('accepts valid small OOXML-like ZIP archives', async () => {
    const zip = new JSZip();
    zip.file('[Content_Types].xml', '<Types/>');
    zip.file('word/document.xml', '<w:document><w:body/></w:document>');
    const blob = await zip.generateAsync({ type: 'blob' });
    const res = await inspectZipSafety(blob);
    assert.equal(res.ok, true);
    assert.ok(res.entryCount >= 2);
  });

  it('rejects empty or non-ZIP blobs', async () => {
    const empty = new Blob([]);
    assert.equal((await inspectZipSafety(empty)).ok, false);

    const fake = new Blob(['not a zip file at all']);
    const res = await inspectZipSafety(fake);
    assert.equal(res.ok, false);
  });

  it('fails closed when ZIP end-of-central-directory metadata is missing', async () => {
    const zip = new JSZip();
    zip.file('[Content_Types].xml', '<Types/>');
    zip.file('word/document.xml', '<w:document/>');
    const complete = new Uint8Array(await zip.generateAsync({ type: 'arraybuffer' }));
    // A standard ZIP end-of-central-directory record is 22 bytes when there is no comment.
    const truncated = complete.slice(0, Math.max(4, complete.length - 22));
    const res = await inspectZipSafety(truncated);
    assert.equal(res.ok, false);
    assert.equal(res.errorCode, 'invalid-zip');
  });

  it('enforces maxEntries limit', async () => {
    const zip = new JSZip();
    for (let i = 0; i < 6; i++) {
      zip.file(`file_${i}.xml`, '<a/>');
    }
    const blob = await zip.generateAsync({ type: 'blob' });
    const res = await inspectZipSafety(blob, { maxEntries: 3 });
    assert.equal(res.ok, false);
    assert.ok(res.reason?.includes('too many internal entries'));
  });

  it('enforces maxCompressedBytes limit', async () => {
    const zip = new JSZip();
    zip.file('data.xml', 'x'.repeat(2000));
    const blob = await zip.generateAsync({ type: 'blob' });
    const res = await inspectZipSafety(blob, { maxCompressedBytes: 10 });
    assert.equal(res.ok, false);
    assert.equal(res.errorCode, 'too-large');
  });

  it('blocks path traversal entries inside a real ZIP archive', async () => {
    const zip = new JSZip();
    zip.file('[Content_Types].xml', '<Types/>');
    zip.file('../evil.xml', '<evil/>');
    const blob = await zip.generateAsync({ type: 'blob' });
    const res = await inspectZipSafety(blob);
    assert.equal(res.ok, false);
    assert.equal(res.errorCode, 'unsafe-path');
  });

  it('blocks duplicate normalized paths that collide case-insensitively', async () => {
    const zip = new JSZip();
    zip.file('[Content_Types].xml', '<Types/>');
    zip.file('word/Document.xml', '<a/>');
    zip.file('word/document.xml', '<b/>');
    const blob = await zip.generateAsync({ type: 'blob' });
    const res = await inspectZipSafety(blob);
    assert.equal(res.ok, false);
    assert.equal(res.errorCode, 'duplicate-path');
  });

  it('catches high compression ratio zip-bombs via streaming byte measurement', async () => {
    const zip = new JSZip();
    zip.file('[Content_Types].xml', '<Types/>');
    // Highly compressible payload (~2 MB zeros compresses to only a few KB)
    zip.file('bomb.xml', 'A'.repeat(2 * 1024 * 1024));
    const buf = await zip.generateAsync({
      type: 'arraybuffer',
      compression: 'DEFLATE',
      compressionOptions: { level: 9 },
    });
    const res = await inspectZipSafety(buf, {
      maxCompressionRatio: 20,
      maxEntryUncompressedBytes: 5 * 1024 * 1024,
      maxUncompressedBytes: 10 * 1024 * 1024,
    });
    assert.equal(res.ok, false);
    assert.equal(res.errorCode, 'compression-ratio');
  });

  it('enforces streaming per-entry uncompressed size limit even when metadata is ignored/missing', async () => {
    const zip = new JSZip();
    zip.file('payload.xml', 'B'.repeat(200_000));
    const buf = await zip.generateAsync({
      type: 'arraybuffer',
      compression: 'DEFLATE',
    });
    const res = await inspectZipSafety(buf, {
      maxEntryUncompressedBytes: 50_000,
      maxUncompressedBytes: 500_000,
    });
    assert.equal(res.ok, false);
    assert.equal(res.errorCode, 'entry-limit');
  });

  it('rejects ZIP archives with the general-purpose encryption bit set', async () => {
    const zip = new JSZip();
    zip.file('[Content_Types].xml', '<Types/>');
    const raw = new Uint8Array(await zip.generateAsync({ type: 'arraybuffer' }));
    // Local file header PK\x03\x04 flags live at byte offset 6-7; set bit 0 (encrypted)
    raw[6] = raw[6] | 0x01;
    const res = await inspectZipSafety(raw);
    assert.equal(res.ok, false);
    assert.equal(res.errorCode, 'encrypted');
  });

  it('validates expected OOXML structure for DOCX and XLSX archives', async () => {
    const plainZip = new JSZip();
    plainZip.file('hello.txt', 'just a zip');
    const plainBuf = await plainZip.generateAsync({ type: 'arraybuffer' });
    const missingCt = await inspectZipSafety(plainBuf, { expectedType: 'docx' });
    assert.equal(missingCt.ok, false);
    assert.equal(missingCt.errorCode, 'invalid-ooxml');

    const xlsxZip = new JSZip();
    xlsxZip.file('[Content_Types].xml', '<Types/>');
    xlsxZip.file('xl/workbook.xml', '<workbook/>');
    xlsxZip.file('xl/worksheets/sheet1.xml', '<worksheet/>');
    const xlsxBuf = await xlsxZip.generateAsync({ type: 'arraybuffer' });

    const xlsxAsDocx = await inspectZipSafety(xlsxBuf, { expectedType: 'docx' });
    assert.equal(xlsxAsDocx.ok, false);
    assert.equal(xlsxAsDocx.errorCode, 'invalid-ooxml');

    const xlsxOk = await inspectZipSafety(xlsxBuf, { expectedType: 'xlsx' });
    assert.equal(xlsxOk.ok, true);
    assert.equal(xlsxOk.detectedType, 'xlsx');

    const docxZip = new JSZip();
    docxZip.file('[Content_Types].xml', '<Types/>');
    docxZip.file('word/document.xml', '<w:document><w:body/></w:document>');
    const docxBuf = await docxZip.generateAsync({ type: 'arraybuffer' });
    const docxOk = await inspectZipSafety(docxBuf, { expectedType: 'docx' });
    assert.equal(docxOk.ok, true);
    assert.equal(docxOk.detectedType, 'docx');
  });
});
