export type LocaleCode =
  | 'en'
  | 'ta'
  | 'hi'
  | 'de'
  | 'es'
  | 'fr'
  | 'id'
  | 'it'
  | 'ja'
  | 'pt-BR'
  | 'zh-CN';

export type AppView =
  | 'home'
  | 'scanner'
  | 'tools'
  | 'viewer'
  | 'documents'
  | 'settings';

export type ScannerKind = 'document' | 'book' | 'photo';

export type ScanMode = 'single' | 'two-page' | 'manual' | 'batch';

export type ScanFilter =
  | 'original'
  | 'color'
  | 'enhancedColor'
  | 'magicColor'
  | 'shadowRemoval'
  | 'grayscale'
  | 'bw'
  | 'document';

export type PdfToolCategory =
  | 'all'
  | 'editing'
  | 'optimization'
  | 'security'
  | 'conversion';

export type ToolAvailability = 'offline' | 'online';

export type PdfToolId =
  // Editing (10)
  | 'merge'
  | 'split'
  | 'delete-pages'
  | 'rearrange-pages'
  | 'rotate-pages'
  | 'signature'
  | 'watermark'
  | 'page-numbers'
  | 'bookmarks'
  | 'pdf-redact-crop'
  // Optimization (4)
  | 'compress'
  | 'grayscale'
  | 'repair'
  | 'compare'
  // Security (3)
  | 'protect'
  | 'unlock'
  | 'metadata'
  // Conversion (7)
  | 'convert'
  | 'pdf-to-image'
  | 'image-to-pdf'
  | 'pdf-to-zip'
  | 'extract-images'
  | 'pdf-to-text'
  | 'image-editor';

export interface PdfToolDefinition {
  id: PdfToolId;
  category: Exclude<PdfToolCategory, 'all'>;
  icon: string;
  availability?: ToolAvailability;
}

export interface Point2D {
  /** Normalized 0..1 relative to image width */
  x: number;
  /** Normalized 0..1 relative to image height */
  y: number;
}

/** Ordered clockwise: top-left, top-right, bottom-right, bottom-left */
export type QuadPoints = [Point2D, Point2D, Point2D, Point2D];

export interface ImageAdjustments {
  brightness: number; // -100..100
  contrast: number; // -100..100
  saturation: number; // -100..100
  sharpness: number; // 0..100
  warmth: number; // -50..50
  shadowRemoval: number; // 0..100
  autoRestore: boolean;
  dewarpStrength: number; // 0..100
}

export interface ScanPage {
  id: string;
  order: number;
  kind: ScannerKind;
  name: string;
  createdAt: number;
  /** Original raw captured/uploaded image data (Blob stored in IndexedDB) */
  originalKey: string;
  /** Processed preview/export image data (Blob stored in IndexedDB) */
  processedKey: string;
  width: number;
  height: number;
  corners: QuadPoints;
  /** Normalized spine X position (0.2..0.8) for two-page book spreads */
  spineX?: number;
  spineTilt?: number;
  rotation: 0 | 90 | 180 | 270;
  filter: ScanFilter;
  adjustments: ImageAdjustments;
  ocrText?: string;
}

export interface ScanSessionMeta {
  id: string;
  kind: ScannerKind;
  mode: ScanMode;
  title: string;
  createdAt: number;
  updatedAt: number;
  activePageId: string | null;
  pageIds: string[];
  globalFilter: ScanFilter;
  defaultExportFormat: ExportFormat;
}

export type ExportFormat = 'pdf' | 'jpg' | 'png' | 'zip';
export type PdfPageSize = 'a4' | 'letter' | 'legal' | 'fit';
export type PdfOrientation = 'auto' | 'portrait' | 'landscape';
export type ExportResolution = 'low' | 'medium' | 'high';
export type ExportCompression = 'maximum' | 'balanced' | 'high';

export interface ExportOptions {
  format: ExportFormat;
  pageSize: PdfPageSize;
  orientation: PdfOrientation;
  quality: number; // 40..100
  resolution: ExportResolution;
  compression: ExportCompression;
  searchableOcr: boolean;
  fileName: string;
}

export interface FolderItem {
  id: string;
  name: string;
  createdAt: number;
}

export interface BookmarkEntry {
  id: string;
  title: string;
  pageNumber: number; // 1-indexed
}

export interface DocumentItem {
  id: string;
  name: string;
  mimeType: string;
  kind:
    | 'pdf'
    | 'scan'
    | 'photo'
    | 'image'
    | 'text'
    | 'zip'
    | 'vault'
    | 'docx'
    | 'xlsx'
    | 'csv'
    | 'pptx'
    | 'html'
    | 'audio'
    | 'video';
  size: number;
  pageCount?: number;
  folderId: string | null;
  tags?: string[];
  favorite: boolean;
  createdAt: number;
  updatedAt: number;
  lastOpenedAt?: number;
  source: 'scanned' | 'tool' | 'imported' | 'sample';
  contentHash: string;
  extractedText?: string;
  bookmarks?: BookmarkEntry[];
}

export interface AppSettings {
  theme: 'light' | 'dark';
  locale: LocaleCode;
  layoutMode: 'grid' | 'list';
  defaultPageSize: PdfPageSize;
  defaultQuality: number;
  defaultFilter: ScanFilter;
}
