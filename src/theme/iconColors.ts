import type { DocumentItem, PdfToolCategory, PdfToolId, ScannerKind, AppView } from '../types';
import type { ConversionId } from '../utils/convertEngine';
import type { HubCategoryId } from '../data/toolsHubCatalog';

export type IconTone =
  | 'red'
  | 'blue'
  | 'green'
  | 'orange'
  | 'purple'
  | 'magenta'
  | 'indigo'
  | 'cyan'
  | 'teal'
  | 'amber'
  | 'rose'
  | 'neutral';

/**
 * Single source of truth mapping every Cutify tool ID, file format,
 * navigation destination, and category to its semantic icon color tone.
 *
 * Palette mirrors the reference guide:
 * - PDF / PDF actions: red
 * - Images / Word / Documents: blue
 * - Excel / Security tools: green
 * - PowerPoint / Tools workbench: orange
 * - ZIP / Archives: purple
 * - Audio: magenta
 * - Video / Conversion / Home: indigo
 * - Code / Metadata: cyan
 * - Scanner / Repair: teal
 * - Bookmarks / Favorites / Order: amber
 * - Destructive delete actions: rose
 * - Settings / Grayscale: neutral grey
 */
export const TOOL_ICON_TONE: Record<string, IconTone> = {
  // Compress
  'pdf-compress': 'red',
  compress: 'red',
  'image-compress': 'blue',

  // Convert
  convert: 'indigo',
  'pdf-to-docx': 'blue',
  'pdf-to-xlsx': 'green',
  'pdf-to-pptx': 'orange',
  'pdf-to-jpg': 'blue',
  'pdf-to-png': 'blue',
  'pdf-to-image': 'blue',
  'extract-images': 'blue',
  'image-to-pdf': 'red',
  'pdf-to-zip': 'purple',
  'pdf-to-text': 'blue',

  // PDF Editing & Organization
  merge: 'red',
  split: 'red',
  'delete-pages': 'rose',
  'rearrange-pages': 'amber',
  'rotate-pages': 'orange',
  'pdf-redact-crop': 'red',
  signature: 'indigo',
  watermark: 'purple',
  'page-numbers': 'cyan',
  bookmarks: 'amber',

  // Optimization
  grayscale: 'neutral',
  repair: 'teal',
  compare: 'indigo',

  // Security
  protect: 'green',
  unlock: 'green',
  metadata: 'cyan',

  // Image Tools
  'image-editor': 'blue',
  'jpg-to-png': 'blue',
  'png-to-jpg': 'blue',
  'jpg-to-webp': 'blue',
  'png-to-webp': 'blue',
  'webp-to-jpg': 'blue',
  'webp-to-png': 'blue',

  // Scan & Create
  'scan-document': 'teal',
  'scan-book': 'teal',
  'scan-photo': 'blue',
  'scan-doc': 'teal',

  // View & Manage
  'pdf-viewer': 'red',
  'open-pdf': 'red',
  'all-tools': 'orange',
  documents: 'blue',
  'recent-docs': 'blue',
  settings: 'neutral',
};

export const NAV_ICON_TONE: Record<AppView, IconTone> = {
  home: 'indigo',
  scanner: 'teal',
  tools: 'orange',
  viewer: 'red',
  documents: 'blue',
  settings: 'neutral',
};

export const HUB_CATEGORY_TONE: Record<HubCategoryId, IconTone> = {
  pdf: 'red',
  compress: 'orange',
  image: 'blue',
  convert: 'indigo',
  'view-manage': 'purple',
  'scan-create': 'teal',
};

export const PDF_CATEGORY_TONE: Record<PdfToolCategory, IconTone> = {
  all: 'neutral',
  editing: 'red',
  optimization: 'teal',
  security: 'green',
  conversion: 'indigo',
};

export const SCANNER_KIND_TONE: Record<ScannerKind, IconTone> = {
  document: 'teal',
  book: 'teal',
  photo: 'blue',
};

export function getToolIconTone(id: string): IconTone {
  return TOOL_ICON_TONE[id] ?? 'neutral';
}

export function getPdfToolIconTone(toolId: PdfToolId): IconTone {
  return TOOL_ICON_TONE[toolId] ?? 'red';
}

export function getConversionIconTone(id: ConversionId): IconTone {
  return TOOL_ICON_TONE[id] ?? 'blue';
}

export type DocumentIconKind =
  | 'pdf'
  | 'image'
  | 'word'
  | 'excel'
  | 'powerpoint'
  | 'zip'
  | 'audio'
  | 'video'
  | 'code'
  | 'vault'
  | 'document';

export interface DocumentIconMeta {
  kind: DocumentIconKind;
  tone: IconTone;
}

const IMAGE_EXTS = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'svg', 'heic', 'heif', 'avif']);
const WORD_EXTS = new Set(['doc', 'docx', 'rtf', 'odt', 'txt', 'md']);
const EXCEL_EXTS = new Set(['xls', 'xlsx', 'csv', 'ods', 'tsv']);
const PPT_EXTS = new Set(['ppt', 'pptx', 'odp']);
const ZIP_EXTS = new Set(['zip', 'rar', '7z', 'tar', 'gz']);
const AUDIO_EXTS = new Set(['mp3', 'wav', 'ogg', 'm4a', 'flac', 'aac']);
const VIDEO_EXTS = new Set(['mp4', 'mov', 'webm', 'mkv', 'avi', 'm4v']);
const CODE_EXTS = new Set([
  'html',
  'htm',
  'css',
  'js',
  'jsx',
  'ts',
  'tsx',
  'json',
  'xml',
  'yaml',
  'yml',
  'py',
  'java',
  'c',
  'cpp',
  'sql',
  'sh',
]);

/**
 * Determines the consistent icon kind and semantic color tone for any stored document
 * based on file extension, MIME type, and Cutify document kind.
 */
export function getDocumentIconMeta(
  doc: Pick<DocumentItem, 'name' | 'mimeType' | 'kind'>
): DocumentIconMeta {
  const lowerName = (doc.name || '').toLowerCase();
  const dotIdx = lowerName.lastIndexOf('.');
  const ext = dotIdx >= 0 ? lowerName.slice(dotIdx + 1) : '';
  const mime = (doc.mimeType || '').toLowerCase();

  if (doc.kind === 'vault' || ext === 'pkvault') {
    return { kind: 'vault', tone: 'green' };
  }
  if (doc.kind === 'pdf' || ext === 'pdf' || mime === 'application/pdf') {
    return { kind: 'pdf', tone: 'red' };
  }
  if (EXCEL_EXTS.has(ext) || mime.includes('spreadsheet') || mime.includes('excel') || mime === 'text/csv') {
    return { kind: 'excel', tone: 'green' };
  }
  if (PPT_EXTS.has(ext) || mime.includes('presentation') || mime.includes('powerpoint')) {
    return { kind: 'powerpoint', tone: 'orange' };
  }
  if (ZIP_EXTS.has(ext) || doc.kind === 'zip' || mime.includes('zip') || mime.includes('archive')) {
    return { kind: 'zip', tone: 'purple' };
  }
  if (AUDIO_EXTS.has(ext) || mime.startsWith('audio/')) {
    return { kind: 'audio', tone: 'magenta' };
  }
  if (VIDEO_EXTS.has(ext) || mime.startsWith('video/')) {
    return { kind: 'video', tone: 'purple' };
  }
  if (CODE_EXTS.has(ext) || mime === 'text/html' || mime === 'application/json' || mime.includes('xml')) {
    return { kind: 'code', tone: 'cyan' };
  }
  if (
    doc.kind === 'image' ||
    doc.kind === 'photo' ||
    doc.kind === 'scan' ||
    IMAGE_EXTS.has(ext) ||
    mime.startsWith('image/')
  ) {
    return { kind: 'image', tone: 'blue' };
  }
  if (WORD_EXTS.has(ext) || doc.kind === 'text' || mime.includes('word') || mime.startsWith('text/')) {
    return { kind: 'word', tone: 'blue' };
  }
  return { kind: 'document', tone: 'blue' };
}

/**
 * Class-name helpers backed by CSS custom properties in src/index.css.
 * Works cleanly in both light and dark themes without inline styles.
 */
export function iconChipClass(tone: IconTone): string {
  return `cutify-icon-chip cutify-icon-tone-${tone}`;
}

export function iconFgClass(tone: IconTone): string {
  return `cutify-icon-fg cutify-icon-tone-${tone}`;
}
