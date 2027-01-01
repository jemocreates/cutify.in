import React from 'react';
import {
  FileArchive,
  FileAudio,
  FileCode2,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileVideo,
  Lock,
  Presentation,
} from 'lucide-react';
import type { DocumentItem } from '../types';
import { getDocumentIconMeta, iconChipClass, iconFgClass } from '../theme/iconColors';
import {
  FileFormatGlyph,
  FormatGlyphKind,
  USE_AUTHENTIC_FORMAT_ICONS,
} from './FileFormatGlyph';

interface DocumentTypeIconProps {
  doc: Pick<DocumentItem, 'name' | 'mimeType' | 'kind'>;
  size?: 'sm' | 'md' | 'lg';
  chip?: boolean;
  className?: string;
}

/**
 * Renders the consistent colored file-type icon for any document across
 * Home, Documents, Recent Files, and tool pickers.
 */
export const DocumentTypeIcon: React.FC<DocumentTypeIconProps> = ({
  doc,
  size = 'sm',
  chip = false,
  className = '',
}) => {
  const { kind, tone } = getDocumentIconMeta(doc);

  if (USE_AUTHENTIC_FORMAT_ICONS) {
    const lowerName = (doc.name || '').toLowerCase();
    const dotIdx = lowerName.lastIndexOf('.');
    const ext = dotIdx >= 0 ? lowerName.slice(dotIdx + 1) : '';
    const isPlainText =
      kind === 'word' &&
      (ext === 'txt' || ext === 'md' || doc.kind === 'text');
    const glyphKind: FormatGlyphKind = isPlainText ? 'txt' : kind;
    const badge =
      ext === 'csv' || ext === 'tsv'
        ? 'CSV'
        : ext === 'docx'
          ? 'DOCX'
          : ext === 'xlsx'
            ? 'XLSX'
            : ext === 'pptx'
              ? 'PPTX'
              : ext === 'jpg' || ext === 'jpeg'
                ? 'JPG'
                : ext === 'png'
                  ? 'PNG'
                  : ext === 'webp'
                    ? 'WEBP'
                    : ext === 'md'
                      ? 'MD'
                      : undefined;
    const glyphSize = size === 'lg' ? 'h-12 w-12' : size === 'md' ? 'h-8 w-8' : 'h-6 w-6';
    return (
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center ${className}`}
      >
        <FileFormatGlyph kind={glyphKind} badge={badge} className={glyphSize} />
      </span>
    );
  }

  const iconSize = size === 'lg' ? 'h-6 w-6' : size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';

  let icon: React.ReactNode;
  switch (kind) {
    case 'image':
      icon = <FileImage className={iconSize} strokeWidth={1.85} />;
      break;
    case 'excel':
      icon = <FileSpreadsheet className={iconSize} strokeWidth={1.85} />;
      break;
    case 'powerpoint':
      icon = <Presentation className={iconSize} strokeWidth={1.85} />;
      break;
    case 'zip':
      icon = <FileArchive className={iconSize} strokeWidth={1.85} />;
      break;
    case 'audio':
      icon = <FileAudio className={iconSize} strokeWidth={1.85} />;
      break;
    case 'video':
      icon = <FileVideo className={iconSize} strokeWidth={1.85} />;
      break;
    case 'code':
      icon = <FileCode2 className={iconSize} strokeWidth={1.85} />;
      break;
    case 'vault':
      icon = <Lock className={iconSize} strokeWidth={1.85} />;
      break;
    case 'pdf':
    case 'word':
    case 'document':
    default:
      icon = <FileText className={iconSize} strokeWidth={1.85} />;
      break;
  }

  if (chip) {
    const boxSize =
      size === 'lg'
        ? 'h-12 w-12 rounded-2xl'
        : size === 'md'
          ? 'h-8 w-8 rounded-lg'
          : 'h-6 w-6 rounded-md';
    return (
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center ${boxSize} ${iconChipClass(tone)} ${className}`}
      >
        {icon}
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center ${iconFgClass(tone)} ${className}`}
    >
      {icon}
    </span>
  );
};
