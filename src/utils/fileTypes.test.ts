import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSaveAsFileName,
  getPhase1AcceptAttribute,
  isPhase1Viewable,
  resolveFileType,
} from './fileTypes';

describe('resolveFileType (Phase 1 Universal File Viewer)', () => {
  it('classifies PDF files accurately', () => {
    const info = resolveFileType('report.pdf', 'application/pdf');
    assert.equal(info.format, 'pdf');
    assert.equal(info.docKind, 'pdf');
    assert.equal(info.phase1Supported, true);
    assert.equal(info.supportLevel, 'full');
  });

  it('classifies DOCX files accurately and marks them read-only preview', () => {
    const mime =
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    const info = resolveFileType('notes.docx', mime);
    assert.equal(info.format, 'docx');
    assert.equal(info.docKind, 'docx');
    assert.equal(info.phase1Supported, true);
    assert.equal(info.canView, true);
    assert.equal(info.canEdit, false);
    assert.equal(info.supportLevel, 'read-only-preview');
  });

  it('falls back to extension when Android/browser reports generic octet-stream or zip MIME', () => {
    const docx = resolveFileType('contract.docx', 'application/octet-stream');
    assert.equal(docx.format, 'docx');
    assert.equal(docx.phase1Supported, true);

    const xlsx = resolveFileType('budget.xlsx', 'application/zip');
    assert.equal(xlsx.format, 'xlsx');
    assert.equal(xlsx.phase1Supported, true);
    assert.equal(xlsx.canEdit, true);
    assert.equal(xlsx.supportLevel, 'basic-edit');
  });

  it('classifies CSV files even when served as text/plain', () => {
    const csv = resolveFileType('sales.csv', 'text/plain');
    assert.equal(csv.format, 'csv');
    assert.equal(csv.docKind, 'csv');
    assert.equal(csv.phase1Supported, true);
    assert.equal(csv.canEdit, true);
  });

  it('does not falsely claim support for legacy binary Office formats (.doc, .xls, .ppt)', () => {
    const doc = resolveFileType('legacy.doc', 'application/msword');
    assert.equal(doc.format, 'unsupported');
    assert.equal(doc.phase1Supported, false);
    assert.equal(doc.docKind, 'docx');

    const xls = resolveFileType('legacy.xls', 'application/vnd.ms-excel');
    assert.equal(xls.format, 'unsupported');
    assert.equal(xls.phase1Supported, false);
    assert.equal(xls.docKind, 'xlsx');

    const pptx = resolveFileType(
      'deck.pptx',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    );
    assert.equal(pptx.format, 'unsupported');
    assert.equal(pptx.phase1Supported, false);
    assert.equal(pptx.docKind, 'pptx');
  });

  it('marks unknown, media, image, and archive files as Phase 1 unsupported', () => {
    const zip = resolveFileType('backup.zip', 'application/zip');
    assert.equal(zip.format, 'unsupported');
    assert.equal(zip.docKind, 'zip');

    const img = resolveFileType('photo.jpg', 'image/jpeg');
    assert.equal(img.format, 'unsupported');
    assert.equal(img.docKind, 'image');

    const mp4 = resolveFileType('clip.mp4', 'video/mp4');
    assert.equal(mp4.format, 'unsupported');
    assert.equal(mp4.docKind, 'video');

    const unknown = resolveFileType('file.bin', 'application/octet-stream');
    assert.equal(unknown.format, 'unsupported');
    assert.equal(unknown.phase1Supported, false);
  });
});

describe('isPhase1Viewable & helpers', () => {
  it('checks viewability for DocumentItem metadata', () => {
    assert.equal(
      isPhase1Viewable({ name: 'scan.pdf', mimeType: 'application/pdf', kind: 'pdf' }),
      true
    );
    assert.equal(
      isPhase1Viewable({ name: 'memo.docx', mimeType: 'application/octet-stream', kind: 'docx' }),
      true
    );
    assert.equal(
      isPhase1Viewable({ name: 'sheet.xlsx', mimeType: '', kind: 'xlsx' }),
      true
    );
    assert.equal(
      isPhase1Viewable({ name: 'data.csv', mimeType: 'text/csv', kind: 'csv' }),
      true
    );
    assert.equal(
      isPhase1Viewable({ name: 'slides.pptx', mimeType: '', kind: 'pptx' }),
      false
    );
    assert.equal(
      isPhase1Viewable({ name: 'archive.zip', mimeType: 'application/zip', kind: 'zip' }),
      false
    );
  });

  it('builds non-destructive Save As copy filenames without duplicating suffix', () => {
    assert.equal(buildSaveAsFileName('budget.xlsx'), 'budget-edited.xlsx');
    assert.equal(buildSaveAsFileName('budget-edited.xlsx'), 'budget-edited.xlsx');
    assert.equal(buildSaveAsFileName('notes.docx', '.txt', '-copy'), 'notes-copy.txt');
    assert.equal(buildSaveAsFileName('bad/name:file?.csv', '.csv', '-edited'), 'bad_name_file_-edited.csv');
  });

  it('supports reopening saved .txt copies while keeping .md honest', () => {
    const txt = resolveFileType('notes-copy.txt', 'text/plain');
    assert.equal(txt.format, 'text');
    assert.equal(txt.phase1Supported, true);
    assert.equal(txt.supportLevel, 'read-only-preview');
    assert.equal(
      isPhase1Viewable({ name: 'notes-copy.txt', mimeType: 'text/plain', kind: 'text' }),
      true
    );

    const md = resolveFileType('readme.md', 'text/plain');
    assert.equal(md.format, 'unsupported');
    assert.equal(md.phase1Supported, false);
  });

  it('includes only Phase 1 formats in accept attribute', () => {
    const accept = getPhase1AcceptAttribute();
    assert.ok(accept.includes('.pdf'));
    assert.ok(accept.includes('.docx'));
    assert.ok(accept.includes('.xlsx'));
    assert.ok(accept.includes('.csv'));
    assert.ok(accept.includes('.txt'));
    assert.ok(!accept.includes('.pptx'));
  });

  it('provides localized Open PDF and preserved Open File shortcut copy across all 11 languages', async () => {
    const { SUPPORTED_LOCALES, getTranslations } = await import('../i18n/translations');
    assert.equal(SUPPORTED_LOCALES.length, 11);
    const en = getTranslations('en');
    for (const loc of SUPPORTED_LOCALES) {
      const tr = getTranslations(loc.code);
      assert.ok(tr.home.shortcuts.openPdfFile.trim().length > 0, `Missing openPdfFile for ${loc.code}`);
      assert.ok(tr.home.shortcuts.openPdfFileDesc.trim().length > 0, `Missing openPdfFileDesc for ${loc.code}`);
      assert.ok(tr.home.shortcuts.openPdf.trim().length > 0, `Missing openPdf for ${loc.code}`);
      assert.ok(tr.home.shortcuts.openPdfDesc.trim().length > 0, `Missing openPdfDesc for ${loc.code}`);
      if (loc.code !== 'en') {
        assert.notEqual(
          tr.home.shortcuts.openPdfFile,
          en.home.shortcuts.openPdfFile,
          `Expected translated openPdfFile for ${loc.code}`
        );
      }
    }
  });
});
