import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeReductionPercent,
  detectCompressFileType,
  parseTargetBytes,
  stripPngMetadataChunks,
} from './compressEngine';
import {
  clusterRowsIntoTableGrid,
  detectImageFormat,
  groupPdfTextIntoLines,
  parseExcelCellValue,
  resolveImageConversionPair,
  validateConversionInput,
} from './convertEngine';

test('detectCompressFileType identifies PDF, JPG/JPEG, PNG, WebP and rejects invalid types', () => {
  assert.equal(detectCompressFileType('report.pdf', 'application/pdf'), 'pdf');
  assert.equal(detectCompressFileType('photo.JPG', ''), 'jpeg');
  assert.equal(detectCompressFileType('photo.jpeg', 'image/jpeg'), 'jpeg');
  assert.equal(detectCompressFileType('diagram.png', 'image/png'), 'png');
  assert.equal(detectCompressFileType('banner.webp', 'image/webp'), 'webp');
  assert.equal(detectCompressFileType('notes.txt', 'text/plain'), null);
  assert.equal(detectCompressFileType('archive.zip', 'application/zip'), null);
});

test('parseTargetBytes and computeReductionPercent handle KB, MB, and edge cases', () => {
  assert.equal(parseTargetBytes(100, 'KB'), 102400);
  assert.equal(parseTargetBytes(2, 'MB'), 2 * 1024 * 1024);
  assert.equal(parseTargetBytes(0, 'KB'), null);
  assert.equal(parseTargetBytes(-5, 'MB'), null);
  assert.equal(computeReductionPercent(1000, 400), 60);
  assert.equal(computeReductionPercent(1000, 1000), 0);
  assert.equal(computeReductionPercent(0, 100), 0);
});

test('stripPngMetadataChunks removes tEXt chunk while keeping IHDR, IDAT, and IEND', () => {
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  const makeChunk = (type: string, data: number[]) => {
    const out = new Uint8Array(12 + data.length);
    const dv = new DataView(out.buffer);
    dv.setUint32(0, data.length, false);
    for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
    out.set(data, 8);
    // dummy CRC for structural stripping test
    dv.setUint32(8 + data.length, 0x12345678, false);
    return out;
  };
  const ihdr = makeChunk('IHDR', new Array(13).fill(0));
  const text = makeChunk('tEXt', Array.from(new TextEncoder().encode('Comment\0HugeMetadata')));
  const idat = makeChunk('IDAT', [1, 2, 3, 4]);
  const iend = makeChunk('IEND', []);

  const combined = new Uint8Array(sig.length + ihdr.length + text.length + idat.length + iend.length);
  let pos = 0;
  for (const part of [new Uint8Array(sig), ihdr, text, idat, iend]) {
    combined.set(part, pos);
    pos += part.length;
  }

  const stripped = stripPngMetadataChunks(combined);
  assert.equal(stripped.length, combined.length - text.length);
  assert.deepEqual(Array.from(stripped.slice(0, 8)), sig);
  // Ensure tEXt type marker is gone while IHDR/IDAT/IEND remain
  const ascii = new TextDecoder('latin1').decode(stripped);
  assert.ok(ascii.includes('IHDR'));
  assert.ok(ascii.includes('IDAT'));
  assert.ok(ascii.includes('IEND'));
  assert.ok(!ascii.includes('tEXt'));
});

test('validateConversionInput accepts valid formats and rejects mismatches cleanly', () => {
  assert.equal(validateConversionInput('pdf-to-docx', [{ name: 'a.pdf', type: 'application/pdf' }]).ok, true);
  assert.equal(validateConversionInput('pdf-to-xlsx', [{ name: 'a.png', type: 'image/png' }]).errorKey, 'wrongPdf');
  assert.equal(validateConversionInput('jpg-to-png', [{ name: 'a.jpeg', type: 'image/jpeg' }]).ok, true);
  assert.equal(validateConversionInput('jpg-to-webp', [{ name: 'a.png', type: 'image/png' }]).errorKey, 'wrongJpg');
  assert.equal(validateConversionInput('png-to-jpg', [{ name: 'a.png', type: 'image/png' }]).ok, true);
  assert.equal(validateConversionInput('webp-to-png', [{ name: 'a.webp', type: 'image/webp' }]).ok, true);
  assert.equal(validateConversionInput('webp-to-jpg', [{ name: 'a.jpg', type: 'image/jpeg' }]).errorKey, 'wrongWebp');
  assert.equal(
    validateConversionInput('image-to-pdf', [
      { name: '1.jpg', type: 'image/jpeg' },
      { name: '2.webp', type: 'image/webp' },
    ]).ok,
    true
  );
  assert.equal(validateConversionInput('image-to-pdf', [{ name: 'doc.pdf', type: 'application/pdf' }]).errorKey, 'wrongImage');
});

test('detectImageFormat and resolveImageConversionPair handle all supported image conversions', () => {
  assert.equal(detectImageFormat('scan.JPG', ''), 'jpg');
  assert.equal(detectImageFormat('image', 'image/jpeg'), 'jpg');
  assert.equal(detectImageFormat('figure.png', 'image/png'), 'png');
  assert.equal(detectImageFormat('slide.webp', 'image/webp'), 'webp');
  assert.equal(detectImageFormat('notes.pdf', 'application/pdf'), null);

  assert.equal(resolveImageConversionPair('jpg', 'png'), 'jpg-to-png');
  assert.equal(resolveImageConversionPair('jpg', 'webp'), 'jpg-to-webp');
  assert.equal(resolveImageConversionPair('png', 'jpg'), 'png-to-jpg');
  assert.equal(resolveImageConversionPair('png', 'webp'), 'png-to-webp');
  assert.equal(resolveImageConversionPair('webp', 'jpg'), 'webp-to-jpg');
  assert.equal(resolveImageConversionPair('webp', 'png'), 'webp-to-png');
  assert.equal(resolveImageConversionPair('jpg', 'jpg'), null);
  assert.equal(resolveImageConversionPair('png', 'png'), null);
  assert.equal(resolveImageConversionPair('webp', 'webp'), null);
});

test('groupPdfTextIntoLines and clusterRowsIntoTableGrid reconstruct aligned spreadsheet columns', () => {
  const lines = groupPdfTextIntoLines([
    { str: 'Total', x: 240, y: 700, width: 30, height: 12, fontName: 'Helvetica-Bold' },
    { str: 'Item', x: 50, y: 700, width: 25, height: 12, fontName: 'Helvetica-Bold' },
    { str: 'Qty', x: 150, y: 700, width: 20, height: 12, fontName: 'Helvetica-Bold' },
    { str: 'Paper', x: 50, y: 680, width: 30, height: 11 },
    { str: '2', x: 152, y: 680, width: 10, height: 11 },
    { str: '12.50', x: 242, y: 680, width: 30, height: 11 },
  ]);

  assert.equal(lines.length, 2);
  assert.equal(lines[0].isBold, true);
  assert.equal(lines[0].text, 'Item Qty Total');

  const grid = clusterRowsIntoTableGrid(lines);
  assert.equal(grid.length, 2);
  assert.deepEqual(grid[0], ['Item', 'Qty', 'Total']);
  assert.deepEqual(grid[1], ['Paper', '2', '12.50']);
});

test('parseExcelCellValue converts numbers properly while keeping IDs/zip codes as text', () => {
  assert.equal(parseExcelCellValue('42'), 42);
  assert.equal(parseExcelCellValue('1,234.50'), 1234.5);
  assert.equal(parseExcelCellValue('0.75'), 0.75);
  assert.equal(parseExcelCellValue('00123'), '00123');
  assert.equal(parseExcelCellValue('Invoice A'), 'Invoice A');
  assert.equal(parseExcelCellValue('   '), '');
});
