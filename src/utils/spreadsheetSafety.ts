export const MAX_DISPLAY_COLS = 60;

export interface NormalizedSheetResult {
  /** Full sheet matrix preserving every original column (never truncated). */
  rows: string[][];
  /** Total columns preserved in `rows`. */
  totalColCount: number;
  /** Number of columns rendered in the mobile-friendly grid view. */
  displayColCount: number;
  /** True when `totalColCount > MAX_DISPLAY_COLS` (display capped, exports preserve all). */
  truncatedDisplay: boolean;
}

/**
 * Normalizes a parsed worksheet array-of-arrays into a rectangular string matrix
 * WITHOUT truncating columns beyond MAX_DISPLAY_COLS. Exports always preserve every
 * original column even when the on-screen grid caps visible columns for performance.
 */
export function normalizeSheetData(
  rawRows: unknown[][],
  maxDisplayCols = MAX_DISPLAY_COLS
): NormalizedSheetResult {
  let maxCols = 1;
  for (const row of rawRows) {
    if (Array.isArray(row) && row.length > maxCols) {
      maxCols = row.length;
    }
  }
  const totalColCount = Math.max(maxCols, 1);
  const rows: string[][] = rawRows.map((raw) => {
    const out = new Array<string>(totalColCount);
    for (let c = 0; c < totalColCount; c++) {
      const val = Array.isArray(raw) ? raw[c] : '';
      out[c] = val === null || val === undefined ? '' : String(val);
    }
    return out;
  });
  const displayColCount = Math.min(totalColCount, Math.max(1, maxDisplayCols));
  return {
    rows,
    totalColCount,
    displayColCount,
    truncatedDisplay: totalColCount > displayColCount,
  };
}

/** Pure signed decimal/integer literal (e.g. -42, -3.14, +100). */
const SAFE_NUMBER_RE = /^[+-]\d+(?:[.,]\d+)?$/;
/** Simple international phone number (digits, spaces, hyphens only; no parens/pipes/letters). */
const SAFE_PHONE_RE = /^\+[\d\s-]{7,20}$/;

/**
 * Returns true if a string starts with spreadsheet formula trigger characters
 * that could execute formulas or DDE commands when opened in Excel/LibreOffice/Sheets,
 * while exempting legitimate student data like negative numbers (-42, -3.14) and plain phone numbers.
 */
export function isFormulaInjectionRisk(value: string): boolean {
  if (!value) return false;

  // Treat leading control/Unicode whitespace as suspicious: spreadsheet apps may
  // ignore some of these characters before evaluating a formula.
  const hasLeadingControl = /^[\u0000-\u001f\u007f]/.test(value);
  const trimmedStart = value.replace(/^[\s\u0000-\u001f\u007f\uFEFF\u200B\u2060]+/u, '');
  if (!trimmedStart) return false;
  if (hasLeadingControl) return true;

  const lead = trimmedStart[0];
  if (lead === '=' || lead === '@') {
    return true;
  }
  if (lead === '+' || lead === '-') {
    if (SAFE_NUMBER_RE.test(trimmedStart)) return false;
    if (lead === '+' && SAFE_PHONE_RE.test(trimmedStart)) return false;
    return true;
  }
  return false;
}

/**
 * Neutralizes untrusted formula-like cell strings by prefixing a literal apostrophe
 * so spreadsheet applications render them as plain text instead of executing formulas.
 * Safe numeric values, phone numbers, dates, and regular text are left untouched.
 */
export function neutralizeSpreadsheetCell(value: string): string {
  if (!value) return value;
  return isFormulaInjectionRisk(value) ? `'${value}` : value;
}

/**
 * Escapes a cell for RFC 4180 CSV export while neutralizing formula injection payloads.
 */
export function escapeSafeCsvCell(value: string): string {
  const safe = neutralizeSpreadsheetCell(value);
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

/**
 * Neutralizes a 2D sheet matrix for safe XLSX/CSV export without mutating the source array.
 */
export function sanitizeRowsForExport(rows: string[][]): string[][] {
  return rows.map((row) => row.map((cell) => neutralizeSpreadsheetCell(cell)));
}

/**
 * Updates dirty sheet indices when saving/exporting.
 * - Exporting XLSX saves all sheets and clears all dirty indices.
 * - Exporting CSV saves only the active sheet and clears only that sheet's dirty flag.
 */
export function clearDirtySheetsAfterSave(
  dirtySheets: ReadonlySet<number>,
  savedFormat: 'xlsx' | 'csv',
  activeSheetIdx: number
): Set<number> {
  if (savedFormat === 'xlsx') {
    return new Set<number>();
  }
  const next = new Set(dirtySheets);
  next.delete(activeSheetIdx);
  return next;
}
