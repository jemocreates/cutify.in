import { AppView, PdfToolId, ScannerKind, ToolAvailability } from '../types';
import { ConversionId } from '../utils/convertEngine';
import { TranslationStrings } from '../i18n/translations';

export type HubCategoryId =
  | 'compress'
  | 'convert'
  | 'pdf'
  | 'image'
  | 'scan-create'
  | 'view-manage';

export const HUB_CATEGORY_ORDER: HubCategoryId[] = [
  'pdf',
  'compress',
  'image',
  'convert',
  'view-manage',
  'scan-create',
];

export type CompressFocusMode = 'all' | 'pdf' | 'image';

export type HubToolTarget =
  | { type: 'pdf-tool'; toolId: PdfToolId }
  | { type: 'compress'; mode: CompressFocusMode }
  | { type: 'convert'; conversionId: ConversionId }
  | { type: 'scanner'; kind: ScannerKind }
  | { type: 'view'; view: AppView };

export interface HubToolEntry {
  id: string;
  category: HubCategoryId;
  icon: string;
  availability: ToolAvailability;
  target: HubToolTarget;
  keywords: string[];
  getCopy: (t: TranslationStrings) => { name: string; desc: string };
}

/**
 * Single unified directory mapping every existing Cutify tool, scanner mode,
 * compression mode, format conversion, viewer, library, settings screen,
 * and hybrid online/offline feature without duplicating code.
 */
export const ALL_TOOLS_CATALOG: HubToolEntry[] = [
  // ── Compress (2) ──────────────────────────────────────────────────────────
  {
    id: 'pdf-compress',
    category: 'compress',
    icon: 'Minimize2',
    availability: 'offline',
    target: { type: 'compress', mode: 'pdf' },
    keywords: ['pdf', 'compress', 'reduce', 'size', 'shrink', 'optimize', 'kb', 'mb'],
    getCopy: (t) => ({
      name: t.toolsHub.items['pdf-compress'].name,
      desc: t.toolsHub.items['pdf-compress'].desc,
    }),
  },
  {
    id: 'image-compress',
    category: 'compress',
    icon: 'ImageDown',
    availability: 'offline',
    target: { type: 'compress', mode: 'image' },
    keywords: ['image', 'photo', 'jpg', 'jpeg', 'png', 'webp', 'compress', 'reduce', 'size', 'kb', 'mb'],
    getCopy: (t) => ({
      name: t.toolsHub.items['image-compress'].name,
      desc: t.toolsHub.items['image-compress'].desc,
    }),
  },

  // ── Convert (10) ──────────────────────────────────────────────────────────
  {
    id: 'pdf-to-docx',
    category: 'convert',
    icon: 'FileText',
    availability: 'offline',
    target: { type: 'convert', conversionId: 'pdf-to-docx' },
    keywords: ['pdf', 'word', 'doc', 'docx', 'document', 'convert', 'editable'],
    getCopy: (t) => t.convertStudio.items['pdf-to-docx'],
  },
  {
    id: 'pdf-to-xlsx',
    category: 'convert',
    icon: 'FileSpreadsheet',
    availability: 'offline',
    target: { type: 'convert', conversionId: 'pdf-to-xlsx' },
    keywords: ['pdf', 'excel', 'xls', 'xlsx', 'spreadsheet', 'table', 'convert'],
    getCopy: (t) => t.convertStudio.items['pdf-to-xlsx'],
  },
  {
    id: 'pdf-to-pptx',
    category: 'convert',
    icon: 'Presentation',
    availability: 'offline',
    target: { type: 'convert', conversionId: 'pdf-to-pptx' },
    keywords: ['pdf', 'powerpoint', 'ppt', 'pptx', 'slides', 'presentation', 'convert'],
    getCopy: (t) => t.convertStudio.items['pdf-to-pptx'],
  },
  {
    id: 'pdf-to-jpg',
    category: 'convert',
    icon: 'FileImage',
    availability: 'offline',
    target: { type: 'convert', conversionId: 'pdf-to-jpg' },
    keywords: ['pdf', 'jpg', 'jpeg', 'image', 'photo', 'export', 'convert', 'render'],
    getCopy: (t) => t.convertStudio.items['pdf-to-jpg'],
  },
  {
    id: 'pdf-to-png',
    category: 'convert',
    icon: 'Image',
    availability: 'offline',
    target: { type: 'convert', conversionId: 'pdf-to-png' },
    keywords: ['pdf', 'png', 'image', 'lossless', 'export', 'convert', 'render'],
    getCopy: (t) => t.convertStudio.items['pdf-to-png'],
  },
  {
    id: 'image-to-pdf',
    category: 'convert',
    icon: 'FilePlus2',
    availability: 'offline',
    target: { type: 'convert', conversionId: 'image-to-pdf' },
    keywords: ['image', 'jpg', 'jpeg', 'png', 'webp', 'pdf', 'combine', 'convert', 'photo'],
    getCopy: (t) => t.convertStudio.items['image-to-pdf'],
  },
  {
    id: 'pdf-to-image',
    category: 'convert',
    icon: 'Images',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'pdf-to-image' },
    keywords: ['pdf', 'image', 'jpg', 'png', 'zip', 'batch', 'render', 'pages'],
    getCopy: (t) => t.tools.items['pdf-to-image'],
  },
  {
    id: 'pdf-to-zip',
    category: 'convert',
    icon: 'FolderArchive',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'pdf-to-zip' },
    keywords: ['pdf', 'zip', 'archive', 'images', 'export', 'bundle'],
    getCopy: (t) => t.tools.items['pdf-to-zip'],
  },
  {
    id: 'extract-images',
    category: 'convert',
    icon: 'Images',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'extract-images' },
    keywords: ['pdf', 'extract', 'images', 'photos', 'embedded', 'save'],
    getCopy: (t) => t.tools.items['extract-images'],
  },
  {
    id: 'pdf-to-text',
    category: 'convert',
    icon: 'FileText',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'pdf-to-text' },
    keywords: ['pdf', 'text', 'txt', 'extract', 'copy', 'ocr'],
    getCopy: (t) => t.tools.items['pdf-to-text'],
  },
  // ── PDF Tools (16) ────────────────────────────────────────────────────────
  {
    id: 'merge',
    category: 'pdf',
    icon: 'Layers',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'merge' },
    keywords: ['pdf', 'merge', 'combine', 'join', 'append'],
    getCopy: (t) => t.tools.items.merge,
  },
  {
    id: 'split',
    category: 'pdf',
    icon: 'Scissors',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'split' },
    keywords: ['pdf', 'split', 'extract', 'pages', 'range', 'separate'],
    getCopy: (t) => t.tools.items.split,
  },
  {
    id: 'delete-pages',
    category: 'pdf',
    icon: 'Trash2',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'delete-pages' },
    keywords: ['pdf', 'delete', 'remove', 'pages', 'trim'],
    getCopy: (t) => t.tools.items['delete-pages'],
  },
  {
    id: 'rearrange-pages',
    category: 'pdf',
    icon: 'ArrowUpDown',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'rearrange-pages' },
    keywords: ['pdf', 'rearrange', 'reorder', 'sort', 'move', 'pages'],
    getCopy: (t) => t.tools.items['rearrange-pages'],
  },
  {
    id: 'rotate-pages',
    category: 'pdf',
    icon: 'RotateCw',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'rotate-pages' },
    keywords: ['pdf', 'rotate', 'orientation', '90', '180', '270', 'pages'],
    getCopy: (t) => t.tools.items['rotate-pages'],
  },
  {
    id: 'pdf-redact-crop',
    category: 'pdf',
    icon: 'Crop',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'pdf-redact-crop' },
    keywords: ['pdf', 'redact', 'blackout', 'hide', 'sensitive', 'crop', 'margins', 'trim'],
    getCopy: (t) => t.tools.items['pdf-redact-crop'],
  },
  {
    id: 'signature',
    category: 'pdf',
    icon: 'PenTool',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'signature' },
    keywords: ['pdf', 'signature', 'sign', 'draw', 'type', 'stamp'],
    getCopy: (t) => t.tools.items.signature,
  },
  {
    id: 'watermark',
    category: 'pdf',
    icon: 'Stamp',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'watermark' },
    keywords: ['pdf', 'watermark', 'stamp', 'confidential', 'overlay', 'text'],
    getCopy: (t) => t.tools.items.watermark,
  },
  {
    id: 'page-numbers',
    category: 'pdf',
    icon: 'Hash',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'page-numbers' },
    keywords: ['pdf', 'page', 'numbers', 'numbering', 'header', 'footer'],
    getCopy: (t) => t.tools.items['page-numbers'],
  },
  {
    id: 'bookmarks',
    category: 'pdf',
    icon: 'Bookmark',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'bookmarks' },
    keywords: ['pdf', 'bookmarks', 'outline', 'toc', 'index', 'contents'],
    getCopy: (t) => t.tools.items.bookmarks,
  },
  {
    id: 'grayscale',
    category: 'pdf',
    icon: 'Contrast',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'grayscale' },
    keywords: ['pdf', 'grayscale', 'black', 'white', 'bw', 'monochrome', 'ink'],
    getCopy: (t) => t.tools.items.grayscale,
  },
  {
    id: 'repair',
    category: 'pdf',
    icon: 'Wrench',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'repair' },
    keywords: ['pdf', 'repair', 'fix', 'corrupt', 'rebuild', 'recover'],
    getCopy: (t) => t.tools.items.repair,
  },
  {
    id: 'compare',
    category: 'pdf',
    icon: 'GitCompareArrows',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'compare' },
    keywords: ['pdf', 'compare', 'diff', 'differences', 'two'],
    getCopy: (t) => t.tools.items.compare,
  },
  {
    id: 'protect',
    category: 'pdf',
    icon: 'Lock',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'protect' },
    keywords: ['pdf', 'protect', 'lock', 'encrypt', 'password', 'security', 'vault'],
    getCopy: (t) => t.tools.items.protect,
  },
  {
    id: 'unlock',
    category: 'pdf',
    icon: 'Unlock',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'unlock' },
    keywords: ['pdf', 'unlock', 'decrypt', 'password', 'security', 'vault'],
    getCopy: (t) => t.tools.items.unlock,
  },
  {
    id: 'metadata',
    category: 'pdf',
    icon: 'FileCode2',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'metadata' },
    keywords: ['pdf', 'metadata', 'title', 'author', 'subject', 'keywords', 'properties'],
    getCopy: (t) => t.tools.items.metadata,
  },

  // ── Image Tools (7: 6 converters + 1 editor, all offline) ─────────────────
  {
    id: 'image-editor',
    category: 'image',
    icon: 'SlidersHorizontal',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'image-editor' },
    keywords: ['image', 'edit', 'crop', 'resize', 'rotate', 'flip', 'blur', 'photo'],
    getCopy: (t) => t.tools.items['image-editor'],
  },
  {
    id: 'jpg-to-png',
    category: 'image',
    icon: 'ArrowLeftRight',
    availability: 'offline',
    target: { type: 'convert', conversionId: 'jpg-to-png' },
    keywords: ['image', 'converter', 'jpg', 'jpeg', 'png', 'convert', 'lossless'],
    getCopy: (t) => t.convertStudio.items['jpg-to-png'],
  },
  {
    id: 'png-to-jpg',
    category: 'image',
    icon: 'ArrowLeftRight',
    availability: 'offline',
    target: { type: 'convert', conversionId: 'png-to-jpg' },
    keywords: ['image', 'converter', 'png', 'jpg', 'jpeg', 'convert', 'background'],
    getCopy: (t) => t.convertStudio.items['png-to-jpg'],
  },
  {
    id: 'jpg-to-webp',
    category: 'image',
    icon: 'ArrowLeftRight',
    availability: 'offline',
    target: { type: 'convert', conversionId: 'jpg-to-webp' },
    keywords: ['image', 'converter', 'jpg', 'jpeg', 'webp', 'convert', 'compact'],
    getCopy: (t) => t.convertStudio.items['jpg-to-webp'],
  },
  {
    id: 'png-to-webp',
    category: 'image',
    icon: 'ArrowLeftRight',
    availability: 'offline',
    target: { type: 'convert', conversionId: 'png-to-webp' },
    keywords: ['image', 'converter', 'png', 'webp', 'convert', 'transparent'],
    getCopy: (t) => t.convertStudio.items['png-to-webp'],
  },
  {
    id: 'webp-to-jpg',
    category: 'image',
    icon: 'ArrowLeftRight',
    availability: 'offline',
    target: { type: 'convert', conversionId: 'webp-to-jpg' },
    keywords: ['image', 'converter', 'webp', 'jpg', 'jpeg', 'convert'],
    getCopy: (t) => t.convertStudio.items['webp-to-jpg'],
  },
  {
    id: 'webp-to-png',
    category: 'image',
    icon: 'ArrowLeftRight',
    availability: 'offline',
    target: { type: 'convert', conversionId: 'webp-to-png' },
    keywords: ['image', 'converter', 'webp', 'png', 'convert', 'lossless'],
    getCopy: (t) => t.convertStudio.items['webp-to-png'],
  },

  // ── Scan & Create (3, all offline) ────────────────────────────────────────
  {
    id: 'scan-document',
    category: 'scan-create',
    icon: 'ScanText',
    availability: 'offline',
    target: { type: 'scanner', kind: 'document' },
    keywords: ['scan', 'scanner', 'pdf', 'document', 'camera', 'crop', 'ocr', 'create'],
    getCopy: (t) => ({
      name: t.home.shortcuts.scanDoc,
      desc: t.home.shortcuts.scanDocDesc,
    }),
  },
  {
    id: 'scan-book',
    category: 'scan-create',
    icon: 'BookOpen',
    availability: 'offline',
    target: { type: 'scanner', kind: 'book' },
    keywords: ['scan', 'scanner', 'book', 'spread', 'spine', 'split', 'dewarp'],
    getCopy: (t) => ({
      name: t.home.shortcuts.scanBook,
      desc: t.home.shortcuts.scanBookDesc,
    }),
  },
  {
    id: 'scan-photo',
    category: 'scan-create',
    icon: 'ImagePlus',
    availability: 'offline',
    target: { type: 'scanner', kind: 'photo' },
    keywords: ['scan', 'scanner', 'photo', 'picture', 'restore', 'enhance', 'digitize'],
    getCopy: (t) => ({
      name: t.home.shortcuts.scanPhoto,
      desc: t.home.shortcuts.scanPhotoDesc,
    }),
  },

  // ── View & Manage (3, all offline) ────────────────────────────────────────
  {
    id: 'pdf-viewer',
    category: 'view-manage',
    icon: 'FileText',
    availability: 'offline',
    target: { type: 'view', view: 'viewer' },
    keywords: ['pdf', 'viewer', 'read', 'reader', 'search', 'zoom', 'print', 'bookmarks'],
    getCopy: (t) => ({
      name: t.viewer.title,
      desc: t.home.shortcuts.openPdfDesc,
    }),
  },
  {
    id: 'documents',
    category: 'view-manage',
    icon: 'FolderOpen',
    availability: 'offline',
    target: { type: 'view', view: 'documents' },
    keywords: ['documents', 'files', 'library', 'folders', 'favorites', 'tags', 'duplicates', 'manage'],
    getCopy: (t) => ({
      name: t.documents.title,
      desc: t.home.shortcuts.recentDocsDesc,
    }),
  },
  {
    id: 'settings',
    category: 'view-manage',
    icon: 'Settings',
    availability: 'offline',
    target: { type: 'view', view: 'settings' },
    keywords: ['settings', 'preferences', 'language', 'theme', 'dark', 'light', 'storage', 'connect'],
    getCopy: (t) => ({
      name: t.settings.title,
      desc: t.toolsHub.items.settings.desc,
    }),
  },
];

export function filterVisibleCatalog(
  catalog: HubToolEntry[],
  isOnline: boolean
): HubToolEntry[] {
  return isOnline ? catalog : catalog.filter((entry) => entry.availability === 'offline');
}

export function getHubToolById(id: string): HubToolEntry | undefined {
  return ALL_TOOLS_CATALOG.find((item) => item.id === id);
}

export function filterHubTools(
  catalog: HubToolEntry[],
  t: TranslationStrings,
  category: HubCategoryId | 'all',
  query: string
): HubToolEntry[] {
  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return catalog.filter((entry) => {
    if (category !== 'all' && entry.category !== category) return false;
    if (tokens.length === 0) return true;
    const copy = entry.getCopy(t);
    const catLabel = t.toolsHub.categories[entry.category].toLowerCase();
    const haystack = [
      copy.name.toLowerCase(),
      copy.desc.toLowerCase(),
      catLabel,
      ...entry.keywords,
    ].join(' ');
    return tokens.every((token) => haystack.includes(token));
  });
}

export function resolveHubIdForScanner(kind: ScannerKind): string {
  if (kind === 'book') return 'scan-book';
  if (kind === 'photo') return 'scan-photo';
  return 'scan-document';
}

export function resolveHubIdForView(view: AppView): string | null {
  if (view === 'viewer') return 'pdf-viewer';
  if (view === 'documents') return 'documents';
  if (view === 'settings') return 'settings';
  return null;
}

export function resolveHubIdForPdfTool(toolId: PdfToolId): string {
  if (toolId === 'compress') return 'pdf-compress';
  if (toolId === 'convert') return 'pdf-to-docx';
  return toolId;
}
