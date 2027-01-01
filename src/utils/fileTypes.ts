import type { DocumentItem } from '../types';

export type ViewerFormatKind = 'pdf' | 'docx' | 'xlsx' | 'csv' | 'text' | 'unsupported';

export type ViewerSupportLevel = 'full' | 'read-only-preview' | 'basic-edit' | 'unsupported';

export interface FileTypeInfo {
  format: ViewerFormatKind;
  docKind: DocumentItem['kind'];
  label: string;
  mimeType: string;
  ext: string;
  phase1Supported: boolean;
  canView: boolean;
  canEdit: boolean;
  canExport: boolean;
  supportLevel: ViewerSupportLevel;
  /** Optional honest note explaining limits for formats not yet supported or read-only */
  note?: string;
}

const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const PPTX_MIME = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';

const PHASE1_INFO: Record<Exclude<ViewerFormatKind, 'unsupported'>, FileTypeInfo> = {
  pdf: {
    format: 'pdf',
    docKind: 'pdf',
    label: 'PDF',
    mimeType: 'application/pdf',
    ext: '.pdf',
    phase1Supported: true,
    canView: true,
    canEdit: false,
    canExport: true,
    supportLevel: 'full',
  },
  docx: {
    format: 'docx',
    docKind: 'docx',
    label: 'DOCX',
    mimeType: DOCX_MIME,
    ext: '.docx',
    phase1Supported: true,
    canView: true,
    canEdit: false,
    canExport: true,
    supportLevel: 'read-only-preview',
    note: 'Offline read-only preview. Complex Word layout, charts, headers, and tracked changes may differ from Microsoft Word.',
  },
  xlsx: {
    format: 'xlsx',
    docKind: 'xlsx',
    label: 'XLSX',
    mimeType: XLSX_MIME,
    ext: '.xlsx',
    phase1Supported: true,
    canView: true,
    canEdit: true,
    canExport: true,
    supportLevel: 'basic-edit',
    note: 'Offline multi-sheet viewing and basic cell editing. Exporting as a new .xlsx copy strips rich styling, charts, and macros.',
  },
  csv: {
    format: 'csv',
    docKind: 'csv',
    label: 'CSV',
    mimeType: 'text/csv',
    ext: '.csv',
    phase1Supported: true,
    canView: true,
    canEdit: true,
    canExport: true,
    supportLevel: 'basic-edit',
  },
  text: {
    format: 'text',
    docKind: 'text',
    label: 'TXT',
    mimeType: 'text/plain',
    ext: '.txt',
    phase1Supported: true,
    canView: true,
    canEdit: false,
    canExport: true,
    supportLevel: 'read-only-preview',
    note: 'Offline plain text reader for saved .txt copies and text notes.',
  },
};

const EXT_TO_DOC_KIND: Record<string, { docKind: DocumentItem['kind']; label: string; mimeType: string }> = {
  '.pdf': { docKind: 'pdf', label: 'PDF', mimeType: 'application/pdf' },
  '.docx': { docKind: 'docx', label: 'DOCX', mimeType: DOCX_MIME },
  '.doc': { docKind: 'docx', label: 'DOC', mimeType: 'application/msword' },
  '.xlsx': { docKind: 'xlsx', label: 'XLSX', mimeType: XLSX_MIME },
  '.xls': { docKind: 'xlsx', label: 'XLS', mimeType: 'application/vnd.ms-excel' },
  '.csv': { docKind: 'csv', label: 'CSV', mimeType: 'text/csv' },
  '.tsv': { docKind: 'csv', label: 'TSV', mimeType: 'text/tab-separated-values' },
  '.pptx': { docKind: 'pptx', label: 'PPTX', mimeType: PPTX_MIME },
  '.ppt': { docKind: 'pptx', label: 'PPT', mimeType: 'application/vnd.ms-powerpoint' },
  '.jpg': { docKind: 'image', label: 'JPG', mimeType: 'image/jpeg' },
  '.jpeg': { docKind: 'image', label: 'JPEG', mimeType: 'image/jpeg' },
  '.png': { docKind: 'image', label: 'PNG', mimeType: 'image/png' },
  '.webp': { docKind: 'image', label: 'WEBP', mimeType: 'image/webp' },
  '.gif': { docKind: 'image', label: 'GIF', mimeType: 'image/gif' },
  '.bmp': { docKind: 'image', label: 'BMP', mimeType: 'image/bmp' },
  '.svg': { docKind: 'image', label: 'SVG', mimeType: 'image/svg+xml' },
  '.txt': { docKind: 'text', label: 'TXT', mimeType: 'text/plain' },
  '.md': { docKind: 'text', label: 'MD', mimeType: 'text/markdown' },
  '.json': { docKind: 'text', label: 'JSON', mimeType: 'application/json' },
  '.xml': { docKind: 'text', label: 'XML', mimeType: 'application/xml' },
  '.html': { docKind: 'html', label: 'HTML', mimeType: 'text/html' },
  '.htm': { docKind: 'html', label: 'HTML', mimeType: 'text/html' },
  '.zip': { docKind: 'zip', label: 'ZIP', mimeType: 'application/zip' },
  '.rar': { docKind: 'zip', label: 'RAR', mimeType: 'application/vnd.rar' },
  '.7z': { docKind: 'zip', label: '7Z', mimeType: 'application/x-7z-compressed' },
  '.mp3': { docKind: 'audio', label: 'MP3', mimeType: 'audio/mpeg' },
  '.wav': { docKind: 'audio', label: 'WAV', mimeType: 'audio/wav' },
  '.m4a': { docKind: 'audio', label: 'M4A', mimeType: 'audio/mp4' },
  '.ogg': { docKind: 'audio', label: 'OGG', mimeType: 'audio/ogg' },
  '.mp4': { docKind: 'video', label: 'MP4', mimeType: 'video/mp4' },
  '.webm': { docKind: 'video', label: 'WEBM', mimeType: 'video/webm' },
  '.mov': { docKind: 'video', label: 'MOV', mimeType: 'video/quicktime' },
  '.pkvault': { docKind: 'vault', label: 'VAULT', mimeType: 'application/octet-stream' },
};

const MIME_TO_PHASE1: Record<string, Exclude<ViewerFormatKind, 'unsupported'>> = {
  'application/pdf': 'pdf',
  'application/x-pdf': 'pdf',
  [DOCX_MIME]: 'docx',
  [XLSX_MIME]: 'xlsx',
  'text/csv': 'csv',
  'application/csv': 'csv',
  'text/x-csv': 'csv',
  'text/plain': 'text',
};

const GENERIC_MIMES = new Set(['', 'application/octet-stream', '*/*', 'application/zip']);

export function getFileExtension(name?: string): string {
  if (!name) return '';
  const clean = name.split('?')[0].split('#')[0].trim().toLowerCase();
  const dotIdx = clean.lastIndexOf('.');
  if (dotIdx <= 0 || dotIdx === clean.length - 1) return '';
  return clean.slice(dotIdx);
}

export function normalizeMime(mimeType?: string): string {
  if (!mimeType) return '';
  return mimeType.split(';')[0].trim().toLowerCase();
}

/**
 * Resolves file viewer capabilities and library DocumentItem['kind'] from filename and MIME type.
 * Strictly distinguishes modern OOXML (.docx/.xlsx) from legacy binary Office formats (.doc/.xls/.ppt)
 * so Cutify never claims to preview formats it cannot parse cleanly offline.
 */
export function resolveFileType(name?: string, mimeType?: string): FileTypeInfo {
  const ext = getFileExtension(name);
  const normMime = normalizeMime(mimeType);

  // Explicit legacy Office formats are never falsely matched as modern OOXML
  if (ext === '.doc' || normMime === 'application/msword') {
    return {
      format: 'unsupported',
      docKind: 'docx',
      label: 'DOC',
      mimeType: 'application/msword',
      ext: ext || '.doc',
      phase1Supported: false,
      canView: false,
      canEdit: false,
      canExport: false,
      supportLevel: 'unsupported',
      note: 'Legacy binary .doc files are not supported in Phase 1. Save as .docx to preview offline.',
    };
  }
  if (ext === '.xls' || normMime === 'application/vnd.ms-excel') {
    return {
      format: 'unsupported',
      docKind: 'xlsx',
      label: 'XLS',
      mimeType: 'application/vnd.ms-excel',
      ext: ext || '.xls',
      phase1Supported: false,
      canView: false,
      canEdit: false,
      canExport: false,
      supportLevel: 'unsupported',
      note: 'Legacy binary .xls files are not supported in Phase 1. Save as .xlsx or .csv to view offline.',
    };
  }

  // Exact MIME match for Phase 1 supported formats
  const mimePhase1 = MIME_TO_PHASE1[normMime];
  if (mimePhase1) {
    // Guard against mismatched extension (e.g. a .csv file reported as application/pdf)
    if (ext === '.csv' && mimePhase1 !== 'csv') {
      return { ...PHASE1_INFO.csv };
    }
    // Keep non-.txt text formats (e.g. .md, .json, .html) honest even if served as text/plain
    if (mimePhase1 === 'text' && ext && ext !== '.txt') {
      // Fall through to extension-specific metadata below
    } else {
      return { ...PHASE1_INFO[mimePhase1] };
    }
  }

  // Extension match when MIME is missing or generic (common on Android content providers / OOXML zips)
  if (GENERIC_MIMES.has(normMime) || !EXT_TO_DOC_KIND[ext]) {
    if (ext === '.pdf') return { ...PHASE1_INFO.pdf };
    if (ext === '.docx') return { ...PHASE1_INFO.docx };
    if (ext === '.xlsx') return { ...PHASE1_INFO.xlsx };
    if (ext === '.csv') return { ...PHASE1_INFO.csv };
    if (ext === '.txt') return { ...PHASE1_INFO.text };
  }

  // Secondary check: when browser reports non-generic MIME like text/plain for a .csv file
  if (ext === '.csv' && normMime === 'text/plain') {
    return { ...PHASE1_INFO.csv };
  }

  // Allow plain text files saved from DOCX viewer (e.g. notes-copy.txt) to reopen in File Viewer
  if (ext === '.txt' && (normMime === 'text/plain' || GENERIC_MIMES.has(normMime))) {
    return { ...PHASE1_INFO.text };
  }

  const extMeta = EXT_TO_DOC_KIND[ext];
  if (extMeta) {
    return {
      format: 'unsupported',
      docKind: extMeta.docKind,
      label: extMeta.label,
      mimeType: normMime && !GENERIC_MIMES.has(normMime) ? normMime : extMeta.mimeType,
      ext,
      phase1Supported: false,
      canView: false,
      canEdit: false,
      canExport: false,
      supportLevel: 'unsupported',
      note: `${extMeta.label} preview is not yet available in the Phase 1 File Viewer. You can download or share this file.`,
    };
  }

  // Fallback MIME-based classification for extensionless files
  if (normMime.startsWith('image/')) {
    return {
      format: 'unsupported',
      docKind: 'image',
      label: 'IMAGE',
      mimeType: normMime,
      ext,
      phase1Supported: false,
      canView: false,
      canEdit: false,
      canExport: false,
      supportLevel: 'unsupported',
      note: 'Image preview in the Universal File Viewer arrives in a future phase. Use Image Editor or Download/Share.',
    };
  }
  if (normMime.startsWith('audio/')) {
    return {
      format: 'unsupported',
      docKind: 'audio',
      label: 'AUDIO',
      mimeType: normMime,
      ext,
      phase1Supported: false,
      canView: false,
      canEdit: false,
      canExport: false,
      supportLevel: 'unsupported',
      note: 'Audio playback is not yet available in the Phase 1 File Viewer.',
    };
  }
  if (normMime.startsWith('video/')) {
    return {
      format: 'unsupported',
      docKind: 'video',
      label: 'VIDEO',
      mimeType: normMime,
      ext,
      phase1Supported: false,
      canView: false,
      canEdit: false,
      canExport: false,
      supportLevel: 'unsupported',
      note: 'Video playback is not yet available in the Phase 1 File Viewer.',
    };
  }
  if (normMime.startsWith('text/')) {
    return {
      format: 'unsupported',
      docKind: normMime === 'text/html' ? 'html' : 'text',
      label: normMime === 'text/html' ? 'HTML' : 'TEXT',
      mimeType: normMime,
      ext,
      phase1Supported: false,
      canView: false,
      canEdit: false,
      canExport: false,
      supportLevel: 'unsupported',
      note: 'Text and HTML viewing is not yet available in the Phase 1 File Viewer.',
    };
  }

  return {
    format: 'unsupported',
    docKind: 'zip',
    label: ext ? ext.slice(1).toUpperCase() : 'FILE',
    mimeType: normMime || 'application/octet-stream',
    ext,
    phase1Supported: false,
    canView: false,
    canEdit: false,
    canExport: false,
    supportLevel: 'unsupported',
    note: 'This file format is not supported in the Phase 1 File Viewer. You can download or share it safely.',
  };
}

export function isPhase1Viewable(doc: Pick<DocumentItem, 'name' | 'mimeType' | 'kind'>): boolean {
  if (doc.kind === 'pdf') return true;
  return resolveFileType(doc.name, doc.mimeType).phase1Supported;
}

export function getPhase1AcceptAttribute(): string {
  return [
    '.pdf',
    'application/pdf',
    '.docx',
    DOCX_MIME,
    '.xlsx',
    XLSX_MIME,
    '.csv',
    'text/csv',
    '.txt',
    'text/plain',
  ].join(',');
}

/**
 * Generates a non-destructive copy filename so edited/exported files never silently
 * overwrite the user's original document.
 */
export function buildSaveAsFileName(
  originalName: string,
  newExt?: string,
  suffix = '-edited'
): string {
  const clean = (originalName || 'document').trim().replace(/[\\/:*?"<>|\x00-\x1f]+/g, '_');
  const dotIdx = clean.lastIndexOf('.');
  const hasExt = dotIdx > 0 && dotIdx < clean.length - 1;
  const stem = hasExt ? clean.slice(0, dotIdx) : clean;
  const existingExt = hasExt ? clean.slice(dotIdx).toLowerCase() : '';
  const targetExt = newExt
    ? newExt.startsWith('.')
      ? newExt.toLowerCase()
      : `.${newExt.toLowerCase()}`
    : existingExt;

  const safeSuffix = suffix.trim();
  const stemAlreadySuffixed =
    safeSuffix.length > 0 && stem.toLowerCase().endsWith(safeSuffix.toLowerCase());
  const nextStem = stemAlreadySuffixed ? stem : `${stem}${safeSuffix}`;
  return `${nextStem}${targetExt}`;
}

export const PHASE1_SUPPORTED_BADGES = [
  { format: 'pdf' as const, label: 'PDF', mode: 'View · Search · Bookmarks' },
  { format: 'docx' as const, label: 'DOCX', mode: 'Offline Read-Only' },
  { format: 'xlsx' as const, label: 'XLSX', mode: 'Multi-Sheet · Basic Edit' },
  { format: 'csv' as const, label: 'CSV', mode: 'View · Basic Edit' },
] as const;
