import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as XLSX from 'xlsx';
import {
  MAX_DISPLAY_COLS,
  clearDirtySheetsAfterSave,
  escapeSafeCsvCell,
  isFormulaInjectionRisk,
  neutralizeSpreadsheetCell,
  normalizeSheetData,
  sanitizeRowsForExport,
} from './spreadsheetSafety';

describe('normalizeSheetData (column preservation past 60-col display limit)', () => {
  it('preserves all 75 columns in data while capping displayColCount at MAX_DISPLAY_COLS', () => {
    const header = Array.from({ length: 75 }, (_, i) => `Col${i + 1}`);
    const row1 = Array.from({ length: 75 }, (_, i) => `Val${i + 1}`);
    const normalized = normalizeSheetData([header, row1], MAX_DISPLAY_COLS);

    assert.equal(normalized.totalColCount, 75);
    assert.equal(normalized.displayColCount, MAX_DISPLAY_COLS);
    assert.equal(normalized.truncatedDisplay, true);
    assert.equal(normalized.rows[0].length, 75);
    assert.equal(normalized.rows[0][74], 'Col75');
    assert.equal(normalized.rows[1][74], 'Val75');

    // Verify XLSX round-trip keeps column 75 intact
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(sanitizeRowsForExport(normalized.rows));
    XLSX.utils.book_append_sheet(wb, ws, 'Wide');
    const outBuf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
    const reread = XLSX.read(outBuf, { type: 'array', cellFormula: false, cellHTML: false });
    const rereadRows = XLSX.utils.sheet_to_json<string[]>(reread.Sheets.Wide, { header: 1 });
    assert.equal(rereadRows[0].length, 75);
    assert.equal(rereadRows[0][74], 'Col75');
    assert.equal(rereadRows[1][74], 'Val75');
  });

  it('does not flag truncatedDisplay when sheet has <= 60 columns', () => {
    const normalized = normalizeSheetData([['A', 'B', 'C']], MAX_DISPLAY_COLS);
    assert.equal(normalized.totalColCount, 3);
    assert.equal(normalized.displayColCount, 3);
    assert.equal(normalized.truncatedDisplay, false);
  });
});

describe('formula injection defense', () => {
  it('detects dangerous spreadsheet formulas without breaking legitimate student data', () => {
    // Dangerous payloads
    assert.equal(isFormulaInjectionRisk('=SUM(A1:A5)'), true);
    assert.equal(isFormulaInjectionRisk("=cmd|' /C calc'!A0"), true);
    assert.equal(isFormulaInjectionRisk("+cmd|' /C calc'!A0"), true);
    assert.equal(isFormulaInjectionRisk('-1+cmd'), true);
    assert.equal(isFormulaInjectionRisk('@SUM(1+1)'), true);
    assert.equal(isFormulaInjectionRisk('\t=1+1'), true);
    assert.equal(isFormulaInjectionRisk('\r=1+1'), true);
    assert.equal(isFormulaInjectionRisk('\u000b=1+1'), true);
    assert.equal(isFormulaInjectionRisk('\uFEFF=1+1'), true);

    // Safe student values
    assert.equal(isFormulaInjectionRisk('-42'), false);
    assert.equal(isFormulaInjectionRisk('-3.14'), false);
    assert.equal(isFormulaInjectionRisk('+100'), false);
    assert.equal(isFormulaInjectionRisk('+91 98765 43210'), false);
    assert.equal(isFormulaInjectionRisk('2027-01-15'), false);
    assert.equal(isFormulaInjectionRisk('Physics Lab Report'), false);
    assert.equal(isFormulaInjectionRisk(''), false);
  });

  it('neutralizes risky cells by prefixing apostrophe and escapes CSV per RFC 4180', () => {
    assert.equal(neutralizeSpreadsheetCell('=1+1'), "'=1+1");
    assert.equal(neutralizeSpreadsheetCell('-42'), '-42');
    assert.equal(escapeSafeCsvCell('=SUM(A1:A2)'), "'=SUM(A1:A2)");
    assert.equal(escapeSafeCsvCell('a, "b"'), '"a, ""b"""');
    assert.equal(escapeSafeCsvCell('+91 98765 43210'), '+91 98765 43210');
  });

  it('sanitizes export matrix without mutating original state rows', () => {
    const rows = [['=1+1', '-5', 'note']];
    const safe = sanitizeRowsForExport(rows);
    assert.equal(safe[0][0], "'=1+1");
    assert.equal(safe[0][1], '-5');
    assert.equal(rows[0][0], '=1+1');
  });
});

describe('clearDirtySheetsAfterSave', () => {
  it('clears only the active sheet when saving CSV from a multi-sheet workbook', () => {
    const dirty = new Set([0, 2]);
    const afterCsv = clearDirtySheetsAfterSave(dirty, 'csv', 0);
    assert.equal(afterCsv.has(0), false);
    assert.equal(afterCsv.has(2), true);
    assert.equal(afterCsv.size, 1);
  });

  it('clears all dirty sheets when saving XLSX', () => {
    const dirty = new Set([0, 1, 2]);
    const afterXlsx = clearDirtySheetsAfterSave(dirty, 'xlsx', 1);
    assert.equal(afterXlsx.size, 0);
  });
});
