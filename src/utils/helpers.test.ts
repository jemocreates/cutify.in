import test from 'node:test';
import assert from 'node:assert/strict';
import {
  collectAllTags,
  ensureExtension,
  estimatePdfExportBytes,
  filterDocumentsByTag,
  findDuplicateGroups,
  formatBytes,
  getCompressionPresetValues,
  getRecentHomeDocuments,
  getResolutionMaxDimension,
  parsePageRange,
  parseTagInput,
  reorderArray,
  sortDocuments,
} from './helpers';
import { getTranslations, SUPPORTED_LOCALES } from '../i18n/translations';
import { DocumentItem } from '../types';

test('parsePageRange parses ranges, singles, and clamps to maxPage', () => {
  assert.deepEqual(parsePageRange('1-3, 5, 10', 6), [1, 2, 3, 5]);
  assert.deepEqual(parsePageRange('', 4), [1, 2, 3, 4]);
  assert.deepEqual(parsePageRange('3-2, 4, 4', 5), [4]);
});

test('formatBytes formats byte sizes cleanly', () => {
  assert.equal(formatBytes(0), '0 B');
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(2048), '2.0 KB');
  assert.equal(formatBytes(5 * 1024 * 1024), '5.0 MB');
});

test('sortDocuments sorts by name, date, size, and recent', () => {
  const docs: DocumentItem[] = [
    { id: '1', name: 'Bravo.pdf', mimeType: 'application/pdf', kind: 'pdf', size: 500, folderId: null, favorite: false, createdAt: 1, updatedAt: 100, lastOpenedAt: 900, source: 'imported', contentHash: 'a' },
    { id: '2', name: 'Alpha.pdf', mimeType: 'application/pdf', kind: 'pdf', size: 2000, folderId: null, favorite: false, createdAt: 1, updatedAt: 300, lastOpenedAt: 200, source: 'imported', contentHash: 'b' },
    { id: '3', name: 'Charlie.pdf', mimeType: 'application/pdf', kind: 'pdf', size: 100, folderId: null, favorite: false, createdAt: 1, updatedAt: 200, lastOpenedAt: 500, source: 'imported', contentHash: 'a' },
  ];
  assert.deepEqual(sortDocuments(docs, 'name', 'asc').map((d) => d.id), ['2', '1', '3']);
  assert.deepEqual(sortDocuments(docs, 'size', 'desc').map((d) => d.id), ['2', '1', '3']);
  assert.deepEqual(sortDocuments(docs, 'date', 'desc').map((d) => d.id), ['2', '3', '1']);
  assert.deepEqual(sortDocuments(docs, 'recent', 'desc').map((d) => d.id), ['1', '3', '2']);
});

test('findDuplicateGroups detects matching content hashes', () => {
  const docs: DocumentItem[] = [
    { id: '1', name: 'a.pdf', mimeType: 'application/pdf', kind: 'pdf', size: 100, folderId: null, favorite: false, createdAt: 1, updatedAt: 1, source: 'imported', contentHash: 'hash1' },
    { id: '2', name: 'copy-a.pdf', mimeType: 'application/pdf', kind: 'pdf', size: 100, folderId: null, favorite: false, createdAt: 2, updatedAt: 2, source: 'imported', contentHash: 'hash1' },
    { id: '3', name: 'unique.pdf', mimeType: 'application/pdf', kind: 'pdf', size: 200, folderId: null, favorite: false, createdAt: 3, updatedAt: 3, source: 'imported', contentHash: 'hash2' },
  ];
  const groups = findDuplicateGroups(docs);
  assert.equal(groups.length, 1);
  assert.equal(groups[0].length, 2);
});

test('ensureExtension appends missing extension cleanly', () => {
  assert.equal(ensureExtension('report', '.pdf'), 'report.pdf');
  assert.equal(ensureExtension('report.PDF', '.pdf'), 'report.PDF');
});

test('parseTagInput, collectAllTags, and filterDocumentsByTag work case-insensitively', () => {
  assert.deepEqual(parseTagInput(' work, Invoice, work ,  , Tax 2026 '), ['work', 'Invoice', 'Tax 2026']);
  const docs: DocumentItem[] = [
    { id: '1', name: 'a.pdf', mimeType: 'application/pdf', kind: 'pdf', size: 1, folderId: null, tags: ['Work', 'Receipt'], favorite: false, createdAt: 1, updatedAt: 1, source: 'imported', contentHash: '1' },
    { id: '2', name: 'b.pdf', mimeType: 'application/pdf', kind: 'pdf', size: 1, folderId: null, tags: ['receipt', 'Tax'], favorite: false, createdAt: 1, updatedAt: 1, source: 'imported', contentHash: '2' },
  ];
  assert.deepEqual(collectAllTags(docs), ['Receipt', 'Tax', 'Work']);
  assert.deepEqual(filterDocumentsByTag(docs, 'receipt').map((d) => d.id), ['1', '2']);
  assert.deepEqual(filterDocumentsByTag(docs, 'tax').map((d) => d.id), ['2']);
  assert.deepEqual(filterDocumentsByTag(docs, null).map((d) => d.id), ['1', '2']);
});

test('reorderArray moves element cleanly without mutating source', () => {
  const src = ['p1', 'p2', 'p3', 'p4'];
  assert.deepEqual(reorderArray(src, 0, 2), ['p2', 'p3', 'p1', 'p4']);
  assert.deepEqual(reorderArray(src, 3, 1), ['p1', 'p4', 'p2', 'p3']);
  assert.deepEqual(reorderArray(src, 1, 1), src);
  assert.deepEqual(src, ['p1', 'p2', 'p3', 'p4']);
});

test('export resolution and compression presets scale estimates monotonically', () => {
  assert.equal(getResolutionMaxDimension('low'), 1200);
  assert.equal(getResolutionMaxDimension('medium'), 1700);
  assert.equal(getResolutionMaxDimension('high'), 2400);
  assert.equal(getCompressionPresetValues('maximum').resolution, 'low');
  assert.equal(getCompressionPresetValues('high').resolution, 'high');
  const small = estimatePdfExportBytes(3, 58, 'low');
  const med = estimatePdfExportBytes(3, 82, 'medium');
  const large = estimatePdfExportBytes(3, 94, 'high');
  assert.ok(small < med && med < large);
  assert.equal(estimatePdfExportBytes(0, 80, 'medium'), 0);
});

test('getRecentHomeDocuments returns top 2 sorted by lastOpenedAt descending without modifying source records', () => {
  const docs: DocumentItem[] = [
    { id: 'old-opened', name: 'Old.pdf', mimeType: 'application/pdf', kind: 'pdf', size: 10, folderId: null, favorite: false, createdAt: 1, updatedAt: 5000, lastOpenedAt: 100, source: 'imported', contentHash: '1' },
    { id: 'newest-opened', name: 'Newest.pdf', mimeType: 'application/pdf', kind: 'pdf', size: 10, folderId: null, favorite: false, createdAt: 1, updatedAt: 1000, lastOpenedAt: 900, source: 'imported', contentHash: '2' },
    { id: 'second-opened', name: 'Second.pdf', mimeType: 'application/pdf', kind: 'pdf', size: 10, folderId: null, favorite: false, createdAt: 1, updatedAt: 2000, lastOpenedAt: 700, source: 'imported', contentHash: '3' },
    { id: 'unopened', name: 'Unopened.pdf', mimeType: 'application/pdf', kind: 'pdf', size: 10, folderId: null, favorite: false, createdAt: 1, updatedAt: 9999, source: 'imported', contentHash: '4' },
  ];
  const snapshotIds = docs.map((d) => d.id);
  const recent = getRecentHomeDocuments(docs, 2);
  assert.deepEqual(recent.map((d) => d.id), ['newest-opened', 'second-opened']);
  // Source list remains intact with all 4 records preserved
  assert.deepEqual(docs.map((d) => d.id), snapshotIds);
  assert.equal(docs.length, 4);
});

test('getRecentHomeDocuments handles empty state, fewer than 2 docs, and unopened fallback sorting', () => {
  assert.deepEqual(getRecentHomeDocuments([], 2), []);

  const singleDoc: DocumentItem[] = [
    { id: 'only', name: 'Only.pdf', mimeType: 'application/pdf', kind: 'pdf', size: 10, folderId: null, favorite: false, createdAt: 1, updatedAt: 100, lastOpenedAt: 200, source: 'imported', contentHash: '1' },
  ];
  assert.deepEqual(getRecentHomeDocuments(singleDoc, 2).map((d) => d.id), ['only']);

  const unopenedDocs: DocumentItem[] = [
    { id: 'u1', name: 'u1.pdf', mimeType: 'application/pdf', kind: 'pdf', size: 10, folderId: null, favorite: false, createdAt: 1, updatedAt: 150, source: 'imported', contentHash: '1' },
    { id: 'u2', name: 'u2.pdf', mimeType: 'application/pdf', kind: 'pdf', size: 10, folderId: null, favorite: false, createdAt: 1, updatedAt: 450, source: 'imported', contentHash: '2' },
    { id: 'u3', name: 'u3.pdf', mimeType: 'application/pdf', kind: 'pdf', size: 10, folderId: null, favorite: false, createdAt: 1, updatedAt: 300, source: 'imported', contentHash: '3' },
  ];
  assert.deepEqual(getRecentHomeDocuments(unopenedDocs, 2).map((d) => d.id), ['u2', 'u3']);
});

test('home recent documents three-dot menu strings exist in all 11 locales', () => {
  assert.equal(SUPPORTED_LOCALES.length, 11);
  for (const { code } of SUPPORTED_LOCALES) {
    const tr = getTranslations(code);
    assert.ok(tr.home.recentMenuLabel.trim().length > 0, `${code} missing home.recentMenuLabel`);
    assert.ok(tr.home.viewAllOption.trim().length > 0, `${code} missing home.viewAllOption`);
    assert.ok(tr.home.viewAll.trim().length > 0, `${code} missing home.viewAll`);
  }
});

test('scanner overflow menu and action labels exist in all 11 locales', () => {
  assert.equal(SUPPORTED_LOCALES.length, 11);
  for (const { code } of SUPPORTED_LOCALES) {
    const tr = getTranslations(code);
    assert.ok(tr.scanner.titleDoc.trim().length > 0, `${code} missing scanner.titleDoc`);
    assert.ok(tr.scanner.titleBook.trim().length > 0, `${code} missing scanner.titleBook`);
    assert.ok(tr.scanner.titlePhoto.trim().length > 0, `${code} missing scanner.titlePhoto`);
    assert.ok(tr.scanner.moreModesLabel.trim().length > 0, `${code} missing scanner.moreModesLabel`);
    assert.ok(tr.scanner.startCamera.trim().length > 0, `${code} missing scanner.startCamera`);
    assert.ok(tr.scanner.importImages.trim().length > 0, `${code} missing scanner.importImages`);
  }
});
