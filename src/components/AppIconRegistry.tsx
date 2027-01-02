import React from 'react';
import type { AppView, PdfToolId, ScannerKind } from '../types';
import type { ConversionId } from '../utils/convertEngine';
import type { HubCategoryId } from '../data/toolsHubCatalog';
import { FileFormatGlyph, USE_AUTHENTIC_FORMAT_ICONS } from './FileFormatGlyph';
import { ConvertPairGlyph, ToolGlyph, ToolGlyphKind } from './ToolGlyph';

export { USE_AUTHENTIC_FORMAT_ICONS };

/**
 * Single centralized registry mapping every Cutify navigation destination,
 * tool category, scanner mode, conversion, PDF sub-tool, and catalog tool
 * to its own recognizable authentic multi-tone SVG glyph.
 *
 * Flipping USE_AUTHENTIC_FORMAT_ICONS to false in FileFormatGlyph.tsx cleanly
 * rolls back every caller that supplies a Lucide fallback.
 */
export function renderNavGlyph(view: AppView, className = 'h-6 w-6'): React.ReactNode {
  switch (view) {
    case 'home':
      return <ToolGlyph kind="home" className={className} />;
    case 'scanner':
      return <ToolGlyph kind="scanner" className={className} />;
    case 'tools':
      return <ToolGlyph kind="tools" className={className} />;
    case 'viewer':
      return <ToolGlyph kind="file-viewer" className={className} />;
    case 'documents':
      return <ToolGlyph kind="documents" className={className} />;
    case 'settings':
      return <ToolGlyph kind="settings" className={className} />;
  }
}

export function renderCategoryGlyph(
  category: HubCategoryId,
  className = 'h-5 w-5'
): React.ReactNode {
  switch (category) {
    case 'pdf-essentials':
      return <FileFormatGlyph kind="pdf" className={className} />;
    case 'image-tools':
      return <FileFormatGlyph kind="image" className={className} />;
    case 'doc-conversion':
      return <ToolGlyph kind="convert" className={className} />;
    case 'file-viewer':
      return <ToolGlyph kind="file-viewer" className={className} />;
  }
}

export function renderScannerGlyph(kind: ScannerKind, className = 'h-6 w-6'): React.ReactNode {
  if (kind === 'book') return <ToolGlyph kind="scan-book" className={className} />;
  return <ToolGlyph kind="scan-doc" className={className} />;
}

export function renderConversionGlyph(id: ConversionId, className = 'h-8 w-8'): React.ReactNode {
  switch (id) {
    case 'pdf-to-docx':
      return <FileFormatGlyph kind="word" badge="DOCX" className={className} />;
    case 'pdf-to-xlsx':
      return <FileFormatGlyph kind="excel" badge="XLSX" className={className} />;
    case 'pdf-to-pptx':
      return <FileFormatGlyph kind="powerpoint" badge="PPTX" className={className} />;
    case 'pdf-to-jpg':
      return <FileFormatGlyph kind="image" badge="JPG" className={className} />;
    case 'pdf-to-png':
      return <FileFormatGlyph kind="image" badge="PNG" className={className} />;
    case 'image-to-pdf':
      return (
        <ConvertPairGlyph
          fromLabel="IMG"
          toLabel="PDF"
          fromColor="#2563EB"
          toColor="#DC2626"
          className={className}
        />
      );
    case 'jpg-to-png':
      return (
        <ConvertPairGlyph
          fromLabel="JPG"
          toLabel="PNG"
          fromColor="#2563EB"
          toColor="#0891B2"
          className={className}
        />
      );
    case 'png-to-jpg':
      return (
        <ConvertPairGlyph
          fromLabel="PNG"
          toLabel="JPG"
          fromColor="#0891B2"
          toColor="#2563EB"
          className={className}
        />
      );
    case 'jpg-to-webp':
      return (
        <ConvertPairGlyph
          fromLabel="JPG"
          toLabel="WEBP"
          fromColor="#2563EB"
          toColor="#7C3AED"
          className={className}
        />
      );
    case 'png-to-webp':
      return (
        <ConvertPairGlyph
          fromLabel="PNG"
          toLabel="WEBP"
          fromColor="#0891B2"
          toColor="#7C3AED"
          className={className}
        />
      );
    case 'webp-to-jpg':
      return (
        <ConvertPairGlyph
          fromLabel="WEBP"
          toLabel="JPG"
          fromColor="#7C3AED"
          toColor="#2563EB"
          className={className}
        />
      );
    case 'webp-to-png':
      return (
        <ConvertPairGlyph
          fromLabel="WEBP"
          toLabel="PNG"
          fromColor="#7C3AED"
          toColor="#0891B2"
          className={className}
        />
      );
  }
}

const TOOL_GLYPH_MAP: Record<string, ToolGlyphKind> = {
  'pdf-compress': 'compress-pdf',
  compress: 'compress-pdf',
  'image-compress': 'compress-image',
  merge: 'merge',
  split: 'split',
  'organize-pages': 'organize-pages',
  'pdf-redact-crop': 'redact-crop',
  signature: 'signature',
  watermark: 'watermark',
  'page-numbers': 'page-numbers',
  grayscale: 'grayscale',
  unlock: 'unlock',
  'image-editor': 'image-editor',
  'image-converter': 'image-converter',
  'scan-document': 'scan-doc',
  'scan-doc': 'scan-doc',
  'scan-book': 'scan-book',
  'pdf-viewer': 'file-viewer',
  'all-tools': 'tools',
  documents: 'documents',
  convert: 'convert',
};

/**
 * Returns the unique authentic SVG glyph for any of Cutify's catalog tools
 * or PDF tools. Returns null only if an unknown ID is requested.
 */
export function renderToolGlyph(
  id: string | PdfToolId,
  className = 'h-9 w-9'
): React.ReactNode | null {
  // Format-specific conversions
  switch (id) {
    case 'pdf-to-docx':
    case 'pdf-to-xlsx':
    case 'pdf-to-pptx':
    case 'pdf-to-jpg':
    case 'pdf-to-png':
    case 'image-to-pdf':
    case 'jpg-to-png':
    case 'png-to-jpg':
    case 'jpg-to-webp':
    case 'png-to-webp':
    case 'webp-to-jpg':
    case 'webp-to-png':
      return renderConversionGlyph(id, className);
    case 'pdf-to-image':
      return <FileFormatGlyph kind="image" badge="IMG" className={className} />;
    case 'pdf-to-text':
      return <FileFormatGlyph kind="txt" className={className} />;
  }

  const mapped = TOOL_GLYPH_MAP[id];
  if (mapped) {
    return <ToolGlyph kind={mapped} className={className} />;
  }
  return null;
}

/** List of all hub tool IDs backed by authentic glyphs (used by regression tests). */
export const AUTHENTIC_TOOL_IDS = [
  'pdf-compress',
  'merge',
  'split',
  'organize-pages',
  'signature',
  'page-numbers',
  'grayscale',
  'image-compress',
  'image-editor',
  'image-converter',
  'scan-document',
  'scan-book',
  'pdf-to-docx',
  'image-to-pdf',
  'pdf-to-image',
  'pdf-viewer',
  'documents',
  'pdf-to-xlsx',
  'pdf-to-pptx',
  'pdf-to-text',
  'pdf-redact-crop',
  'unlock',
  'watermark',
] as const;
