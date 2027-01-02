import { AppView, PdfToolId, ScannerKind, ToolAvailability, ToolTier } from '../types';
import { ConversionId } from '../utils/convertEngine';
import { TranslationStrings } from '../i18n/translations';

export type HubCategoryId =
  | 'pdf-essentials'
  | 'image-tools'
  | 'doc-conversion'
  | 'file-viewer';

export const HUB_CATEGORY_ORDER: HubCategoryId[] = [
  'pdf-essentials',
  'image-tools',
  'doc-conversion',
  'file-viewer',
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
  tier: ToolTier;
  icon: string;
  availability: ToolAvailability;
  target: HubToolTarget;
  keywords: string[];
  getCopy: (t: TranslationStrings) => { name: string; desc: string };
}

/**
 * Student-focused simplified catalogue:
 * - 17 primary tools across 4 categories (PDF Essentials, Image Tools, Document Conversion, File Viewer)
 * - 6 specialist tools in a collapsible Advanced section
 */
export const ALL_TOOLS_CATALOG: HubToolEntry[] = [
  // ── 1. PDF Essentials (7 main) ───────────────────────────────────────────
  {
    id: 'pdf-compress',
    category: 'pdf-essentials',
    tier: 'essential',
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
    id: 'merge',
    category: 'pdf-essentials',
    tier: 'essential',
    icon: 'Layers',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'merge' },
    keywords: ['pdf', 'merge', 'combine', 'join', 'append'],
    getCopy: (t) => t.tools.items.merge,
  },
  {
    id: 'split',
    category: 'pdf-essentials',
    tier: 'essential',
    icon: 'Scissors',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'split' },
    keywords: ['pdf', 'split', 'extract', 'pages', 'range', 'separate'],
    getCopy: (t) => t.tools.items.split,
  },
  {
    id: 'organize-pages',
    category: 'pdf-essentials',
    tier: 'essential',
    icon: 'ArrowUpDown',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'organize-pages' },
    keywords: [
      'pdf',
      'organize',
      'pages',
      'delete',
      'remove',
      'rearrange',
      'reorder',
      'rotate',
      'sort',
      '90',
      '180',
      '270',
    ],
    getCopy: (t) => t.tools.items['organize-pages'],
  },
  {
    id: 'signature',
    category: 'pdf-essentials',
    tier: 'essential',
    icon: 'PenTool',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'signature' },
    keywords: ['pdf', 'signature', 'sign', 'draw', 'type', 'stamp'],
    getCopy: (t) => t.tools.items.signature,
  },
  {
    id: 'page-numbers',
    category: 'pdf-essentials',
    tier: 'essential',
    icon: 'Hash',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'page-numbers' },
    keywords: ['pdf', 'page', 'numbers', 'numbering', 'header', 'footer'],
    getCopy: (t) => t.tools.items['page-numbers'],
  },
  {
    id: 'grayscale',
    category: 'pdf-essentials',
    tier: 'essential',
    icon: 'Contrast',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'grayscale' },
    keywords: ['pdf', 'grayscale', 'black', 'white', 'bw', 'monochrome', 'ink', 'print'],
    getCopy: (t) => t.tools.items.grayscale,
  },

  // ── 2. Image Tools (5 main) ──────────────────────────────────────────────
  {
    id: 'image-compress',
    category: 'image-tools',
    tier: 'essential',
    icon: 'ImageDown',
    availability: 'offline',
    target: { type: 'compress', mode: 'image' },
    keywords: ['image', 'photo', 'jpg', 'jpeg', 'png', 'webp', 'compress', 'reduce', 'size', 'kb', 'mb'],
    getCopy: (t) => ({
      name: t.toolsHub.items['image-compress'].name,
      desc: t.toolsHub.items['image-compress'].desc,
    }),
  },
  {
    id: 'image-editor',
    category: 'image-tools',
    tier: 'essential',
    icon: 'SlidersHorizontal',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'image-editor' },
    keywords: ['image', 'edit', 'crop', 'resize', 'rotate', 'flip', 'blur', 'photo'],
    getCopy: (t) => t.tools.items['image-editor'],
  },
  {
    id: 'image-converter',
    category: 'image-tools',
    tier: 'essential',
    icon: 'ArrowLeftRight',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'image-converter' },
    keywords: [
      'image',
      'converter',
      'jpg',
      'jpeg',
      'png',
      'webp',
      'convert',
      'format',
      'transparent',
      'background',
    ],
    getCopy: (t) => t.tools.items['image-converter'],
  },
  {
    id: 'scan-document',
    category: 'image-tools',
    tier: 'essential',
    icon: 'ScanText',
    availability: 'offline',
    target: { type: 'scanner', kind: 'document' },
    keywords: ['scan', 'scanner', 'pdf', 'document', 'photo', 'camera', 'crop', 'ocr', 'restore'],
    getCopy: (t) => ({
      name: t.home.shortcuts.scanDoc,
      desc: t.home.shortcuts.scanDocDesc,
    }),
  },
  {
    id: 'scan-book',
    category: 'image-tools',
    tier: 'essential',
    icon: 'BookOpen',
    availability: 'offline',
    target: { type: 'scanner', kind: 'book' },
    keywords: ['scan', 'scanner', 'book', 'spread', 'spine', 'split', 'dewarp'],
    getCopy: (t) => ({
      name: t.home.shortcuts.scanBook,
      desc: t.home.shortcuts.scanBookDesc,
    }),
  },

  // ── 3. Document Conversion (3 main) ──────────────────────────────────────
  {
    id: 'pdf-to-docx',
    category: 'doc-conversion',
    tier: 'essential',
    icon: 'FileText',
    availability: 'offline',
    target: { type: 'convert', conversionId: 'pdf-to-docx' },
    keywords: ['pdf', 'word', 'doc', 'docx', 'document', 'convert', 'editable'],
    getCopy: (t) => t.convertStudio.items['pdf-to-docx'],
  },
  {
    id: 'image-to-pdf',
    category: 'doc-conversion',
    tier: 'essential',
    icon: 'FilePlus2',
    availability: 'offline',
    target: { type: 'convert', conversionId: 'image-to-pdf' },
    keywords: ['image', 'jpg', 'jpeg', 'png', 'webp', 'pdf', 'combine', 'convert', 'photo', 'assignment'],
    getCopy: (t) => t.convertStudio.items['image-to-pdf'],
  },
  {
    id: 'pdf-to-image',
    category: 'doc-conversion',
    tier: 'essential',
    icon: 'Images',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'pdf-to-image' },
    keywords: ['pdf', 'image', 'jpg', 'jpeg', 'png', 'zip', 'batch', 'render', 'pages', 'export'],
    getCopy: (t) => t.tools.items['pdf-to-image'],
  },

  // ── 4. File Viewer & Workspace (2 main) ──────────────────────────────────
  {
    id: 'pdf-viewer',
    category: 'file-viewer',
    tier: 'essential',
    icon: 'FileText',
    availability: 'offline',
    target: { type: 'view', view: 'viewer' },
    keywords: ['file', 'viewer', 'pdf', 'docx', 'xlsx', 'csv', 'txt', 'read', 'reader', 'search', 'print'],
    getCopy: (t) => ({
      name: t.viewer.title,
      desc: t.home.shortcuts.openPdfDesc,
    }),
  },
  {
    id: 'documents',
    category: 'file-viewer',
    tier: 'essential',
    icon: 'FolderOpen',
    availability: 'offline',
    target: { type: 'view', view: 'documents' },
    keywords: ['documents', 'files', 'library', 'folders', 'favorites', 'tags', 'duplicates', 'manage'],
    getCopy: (t) => ({
      name: t.documents.title,
      desc: t.home.shortcuts.recentDocsDesc,
    }),
  },

  // ── Collapsible Advanced Section (6 specialist tools) ────────────────────
  {
    id: 'pdf-to-xlsx',
    category: 'doc-conversion',
    tier: 'advanced',
    icon: 'FileSpreadsheet',
    availability: 'offline',
    target: { type: 'convert', conversionId: 'pdf-to-xlsx' },
    keywords: ['pdf', 'excel', 'xls', 'xlsx', 'spreadsheet', 'table', 'convert', 'advanced'],
    getCopy: (t) => t.convertStudio.items['pdf-to-xlsx'],
  },
  {
    id: 'pdf-to-pptx',
    category: 'doc-conversion',
    tier: 'advanced',
    icon: 'Presentation',
    availability: 'offline',
    target: { type: 'convert', conversionId: 'pdf-to-pptx' },
    keywords: ['pdf', 'powerpoint', 'ppt', 'pptx', 'slides', 'presentation', 'convert', 'advanced'],
    getCopy: (t) => t.convertStudio.items['pdf-to-pptx'],
  },
  {
    id: 'pdf-to-text',
    category: 'doc-conversion',
    tier: 'advanced',
    icon: 'FileText',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'pdf-to-text' },
    keywords: ['pdf', 'text', 'txt', 'extract', 'copy', 'advanced'],
    getCopy: (t) => t.tools.items['pdf-to-text'],
  },
  {
    id: 'pdf-redact-crop',
    category: 'pdf-essentials',
    tier: 'advanced',
    icon: 'Crop',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'pdf-redact-crop' },
    keywords: ['pdf', 'redact', 'blackout', 'hide', 'sensitive', 'crop', 'margins', 'trim', 'advanced'],
    getCopy: (t) => t.tools.items['pdf-redact-crop'],
  },
  {
    id: 'unlock',
    category: 'pdf-essentials',
    tier: 'advanced',
    icon: 'Unlock',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'unlock' },
    keywords: ['pdf', 'unlock', 'decrypt', 'password', 'security', 'vault', 'advanced'],
    getCopy: (t) => t.tools.items.unlock,
  },
  {
    id: 'watermark',
    category: 'pdf-essentials',
    tier: 'advanced',
    icon: 'Stamp',
    availability: 'offline',
    target: { type: 'pdf-tool', toolId: 'watermark' },
    keywords: ['pdf', 'watermark', 'stamp', 'confidential', 'overlay', 'text', 'advanced'],
    getCopy: (t) => t.tools.items.watermark,
  },
];

export function filterVisibleCatalog(
  catalog: HubToolEntry[],
  isOnline: boolean
): HubToolEntry[] {
  return isOnline ? catalog : catalog.filter((entry) => entry.availability === 'offline');
}

export function splitCatalogByTier(catalog: HubToolEntry[]): {
  essential: HubToolEntry[];
  advanced: HubToolEntry[];
} {
  return {
    essential: catalog.filter((entry) => entry.tier === 'essential'),
    advanced: catalog.filter((entry) => entry.tier === 'advanced'),
  };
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
    const tierLabel = entry.tier === 'advanced' ? t.toolsHub.advancedTitle.toLowerCase() : '';
    const haystack = [
      copy.name.toLowerCase(),
      copy.desc.toLowerCase(),
      catLabel,
      tierLabel,
      ...entry.keywords,
    ].join(' ');
    return tokens.every((token) => haystack.includes(token));
  });
}

export function resolveHubIdForScanner(kind: ScannerKind): string {
  if (kind === 'book') return 'scan-book';
  return 'scan-document';
}

export function resolveHubIdForView(view: AppView): string | null {
  if (view === 'viewer') return 'pdf-viewer';
  if (view === 'documents') return 'documents';
  return null;
}
