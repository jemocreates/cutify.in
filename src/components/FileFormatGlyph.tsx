import React from 'react';
import type { DocumentIconKind } from '../theme/iconColors';

/**
 * Single switch to toggle this visual experiment.
 * Set to false (or revert the touched files) to return to plain Lucide icons.
 */
export const USE_AUTHENTIC_FORMAT_ICONS = true;

export type FormatGlyphKind =
  | 'pdf'
  | 'word'
  | 'excel'
  | 'powerpoint'
  | 'zip'
  | 'image'
  | 'audio'
  | 'video'
  | 'code'
  | 'txt'
  | 'vault'
  | 'document';

interface FileFormatGlyphProps {
  kind: FormatGlyphKind | DocumentIconKind;
  className?: string;
  label?: string;
  /** Optional short ribbon label override (e.g. JPG, PNG, WEBP, CSV, DOCX) */
  badge?: string;
}

/**
 * Original, crisp folded-corner file-type icons inspired by recognizable
 * document format identities (no third-party copyrighted logos or trademarks).
 * Works cleanly on both light and dark surfaces.
 */
export const FileFormatGlyph: React.FC<FileFormatGlyphProps> = ({
  kind,
  className = 'h-6 w-6',
  badge,
}) => {
  const normalized: FormatGlyphKind =
    kind === 'document' ? 'txt' : kind;
  const ribbonText = (fallback: string) => (badge || fallback).toUpperCase().slice(0, 4);
  const ribbonSize = (txt: string, base: number) => (txt.length >= 4 ? Math.min(base, 7.1) : base);

  switch (normalized) {
    case 'pdf':
      return (
        <svg viewBox="0 0 36 42" fill="none" className={className} aria-hidden="true">
          {/* Paper body */}
          <path
            d="M5 3.5A2.5 2.5 0 0 1 7.5 1H23L33 11V38.5A2.5 2.5 0 0 1 30.5 41H7.5A2.5 2.5 0 0 1 5 38.5V3.5Z"
            fill="#FFFFFF"
            stroke="#DC2626"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Dog-ear fold */}
          <path
            d="M23 1V8.5A2.5 2.5 0 0 0 25.5 11H33L23 1Z"
            fill="#FEE2E2"
            stroke="#DC2626"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Document lines */}
          <rect x="9.5" y="13" width="10" height="2.2" rx="1.1" fill="#FCA5A5" />
          <rect x="9.5" y="17.5" width="17" height="2.2" rx="1.1" fill="#FCA5A5" />
          {/* Red PDF ribbon */}
          <rect x="2.5" y="23.5" width="27" height="12.5" rx="3" fill="#DC2626" />
          <text
            x="16"
            y="32.7"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="8.8"
            fontWeight="800"
            fontFamily="system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
            letterSpacing="0.3"
          >
            PDF
          </text>
        </svg>
      );

    case 'word':
      return (
        <svg viewBox="0 0 36 42" fill="none" className={className} aria-hidden="true">
          <path
            d="M5 3.5A2.5 2.5 0 0 1 7.5 1H23L33 11V38.5A2.5 2.5 0 0 1 30.5 41H7.5A2.5 2.5 0 0 1 5 38.5V3.5Z"
            fill="#FFFFFF"
            stroke="#2563EB"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M23 1V8.5A2.5 2.5 0 0 0 25.5 11H33L23 1Z"
            fill="#DBEAFE"
            stroke="#2563EB"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <rect x="10" y="12.5" width="10" height="2.2" rx="1.1" fill="#93C5FD" />
          <rect x="10" y="16.8" width="17" height="2.2" rx="1.1" fill="#93C5FD" />
          <rect x="10" y="21" width="13" height="2.2" rx="1.1" fill="#BFDBFE" />
          <rect x="2.5" y="24.5" width="27" height="11.5" rx="3" fill="#2563EB" />
          <text
            x="16"
            y="33.1"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={ribbonSize(ribbonText('DOC'), 8.3)}
            fontWeight="800"
            fontFamily="system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
            letterSpacing="0.2"
          >
            {ribbonText('DOC')}
          </text>
        </svg>
      );

    case 'excel':
      return (
        <svg viewBox="0 0 36 42" fill="none" className={className} aria-hidden="true">
          <path
            d="M5 3.5A2.5 2.5 0 0 1 7.5 1H23L33 11V38.5A2.5 2.5 0 0 1 30.5 41H7.5A2.5 2.5 0 0 1 5 38.5V3.5Z"
            fill="#FFFFFF"
            stroke="#059669"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M23 1V8.5A2.5 2.5 0 0 0 25.5 11H33L23 1Z"
            fill="#D1FAE5"
            stroke="#059669"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Mini spreadsheet grid */}
          <rect x="9.5" y="11.5" width="18" height="10" rx="1.2" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.3" />
          <line x1="15.5" y1="11.5" x2="15.5" y2="21.5" stroke="#10B981" strokeWidth="1.2" />
          <line x1="21.5" y1="11.5" x2="21.5" y2="21.5" stroke="#10B981" strokeWidth="1.2" />
          <line x1="9.5" y1="16.5" x2="27.5" y2="16.5" stroke="#10B981" strokeWidth="1.2" />
          <rect x="2.5" y="24.5" width="27" height="11.5" rx="3" fill="#059669" />
          <text
            x="16"
            y="33.1"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={ribbonSize(ribbonText('XLS'), 8.3)}
            fontWeight="800"
            fontFamily="system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
            letterSpacing="0.2"
          >
            {ribbonText('XLS')}
          </text>
        </svg>
      );

    case 'powerpoint':
      return (
        <svg viewBox="0 0 36 42" fill="none" className={className} aria-hidden="true">
          <path
            d="M5 3.5A2.5 2.5 0 0 1 7.5 1H23L33 11V38.5A2.5 2.5 0 0 1 30.5 41H7.5A2.5 2.5 0 0 1 5 38.5V3.5Z"
            fill="#FFFFFF"
            stroke="#EA580C"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M23 1V8.5A2.5 2.5 0 0 0 25.5 11H33L23 1Z"
            fill="#FFEDD5"
            stroke="#EA580C"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Mini slide graphic (pie + bars) */}
          <circle cx="13.5" cy="16.5" r="4.2" fill="#FDBA74" stroke="#EA580C" strokeWidth="1.3" />
          <path d="M13.5 12.3V16.5H17.7" stroke="#EA580C" strokeWidth="1.3" strokeLinejoin="round" />
          <rect x="20.5" y="13.5" width="7" height="2" rx="1" fill="#FDBA74" />
          <rect x="20.5" y="17.5" width="5.2" height="2" rx="1" fill="#FED7AA" />
          <rect x="2.5" y="24.5" width="27" height="11.5" rx="3" fill="#EA580C" />
          <text
            x="16"
            y="33.1"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={ribbonSize(ribbonText('PPT'), 8.3)}
            fontWeight="800"
            fontFamily="system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
            letterSpacing="0.2"
          >
            {ribbonText('PPT')}
          </text>
        </svg>
      );

    case 'zip':
      return (
        <svg viewBox="0 0 36 42" fill="none" className={className} aria-hidden="true">
          <path
            d="M5 3.5A2.5 2.5 0 0 1 7.5 1H23L33 11V38.5A2.5 2.5 0 0 1 30.5 41H7.5A2.5 2.5 0 0 1 5 38.5V3.5Z"
            fill="#FFFFFF"
            stroke="#7C3AED"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M23 1V8.5A2.5 2.5 0 0 0 25.5 11H33L23 1Z"
            fill="#EDE9FE"
            stroke="#7C3AED"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Zipper teeth down the center */}
          <rect x="15.2" y="2.5" width="2.8" height="2.6" rx="0.5" fill="#7C3AED" />
          <rect x="18" y="5.6" width="2.8" height="2.6" rx="0.5" fill="#8B5CF6" />
          <rect x="15.2" y="8.7" width="2.8" height="2.6" rx="0.5" fill="#7C3AED" />
          <rect x="18" y="11.8" width="2.8" height="2.6" rx="0.5" fill="#8B5CF6" />
          <rect x="15.2" y="14.9" width="2.8" height="2.6" rx="0.5" fill="#7C3AED" />
          {/* Zipper pull */}
          <rect x="14.5" y="18.2" width="7" height="4.8" rx="1.6" fill="#DDD6FE" stroke="#7C3AED" strokeWidth="1.5" />
          <rect x="2.5" y="25" width="27" height="11.2" rx="3" fill="#7C3AED" />
          <text
            x="16"
            y="33.4"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="8.3"
            fontWeight="800"
            fontFamily="system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
            letterSpacing="0.4"
          >
            ZIP
          </text>
        </svg>
      );

    case 'image':
      return (
        <svg viewBox="0 0 36 42" fill="none" className={className} aria-hidden="true">
          <path
            d="M5 3.5A2.5 2.5 0 0 1 7.5 1H23L33 11V38.5A2.5 2.5 0 0 1 30.5 41H7.5A2.5 2.5 0 0 1 5 38.5V3.5Z"
            fill="#EFF6FF"
            stroke="#2563EB"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M23 1V8.5A2.5 2.5 0 0 0 25.5 11H33L23 1Z"
            fill="#BFDBFE"
            stroke="#2563EB"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Photo scene */}
          <rect x="8.5" y="12.5" width="20" height="14.5" rx="2.2" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.6" />
          <circle cx="14.2" cy="17.5" r="2.2" fill="#3B82F6" />
          <path
            d="M9.6 26L15.2 20.5L19.2 24L22.5 19.8L27.4 26H9.6Z"
            fill="#2563EB"
          />
          <rect x="2.5" y="29" width="27" height="8.5" rx="2.6" fill="#2563EB" />
          <text
            x="16"
            y="35.6"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={ribbonSize(ribbonText('IMG'), 6.7)}
            fontWeight="800"
            fontFamily="system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
            letterSpacing="0.3"
          >
            {ribbonText('IMG')}
          </text>
        </svg>
      );

    case 'audio':
      return (
        <svg viewBox="0 0 36 42" fill="none" className={className} aria-hidden="true">
          <path
            d="M5 3.5A2.5 2.5 0 0 1 7.5 1H23L33 11V38.5A2.5 2.5 0 0 1 30.5 41H7.5A2.5 2.5 0 0 1 5 38.5V3.5Z"
            fill="#FDF2F8"
            stroke="#DB2777"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M23 1V8.5A2.5 2.5 0 0 0 25.5 11H33L23 1Z"
            fill="#FBCFE8"
            stroke="#DB2777"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Equalizer / waveform bars */}
          <rect x="10.2" y="16.5" width="2.6" height="6.5" rx="1.3" fill="#EC4899" />
          <rect x="14.4" y="12.2" width="2.6" height="12.5" rx="1.3" fill="#DB2777" />
          <rect x="18.6" y="14.8" width="2.6" height="9.2" rx="1.3" fill="#EC4899" />
          <rect x="22.8" y="11.5" width="2.6" height="13.5" rx="1.3" fill="#BE185D" />
          <rect x="2.5" y="26.5" width="27" height="10" rx="2.8" fill="#DB2777" />
          <text
            x="16"
            y="34.1"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="7.4"
            fontWeight="800"
            fontFamily="system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
            letterSpacing="0.2"
          >
            MP3
          </text>
        </svg>
      );

    case 'video':
      return (
        <svg viewBox="0 0 36 42" fill="none" className={className} aria-hidden="true">
          <path
            d="M5 3.5A2.5 2.5 0 0 1 7.5 1H23L33 11V38.5A2.5 2.5 0 0 1 30.5 41H7.5A2.5 2.5 0 0 1 5 38.5V3.5Z"
            fill="#F5F3FF"
            stroke="#6D28D9"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M23 1V8.5A2.5 2.5 0 0 0 25.5 11H33L23 1Z"
            fill="#DDD6FE"
            stroke="#6D28D9"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Rounded play badge */}
          <circle cx="19" cy="18.2" r="7.2" fill="#6D28D9" />
          <path d="M16.9 14.8L22.6 18.2L16.9 21.6V14.8Z" fill="#FFFFFF" strokeLinejoin="round" />
          <rect x="2.5" y="27.2" width="27" height="9.5" rx="2.8" fill="#6D28D9" />
          <text
            x="16"
            y="34.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="7.2"
            fontWeight="800"
            fontFamily="system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
            letterSpacing="0.2"
          >
            MP4
          </text>
        </svg>
      );

    case 'code':
      return (
        <svg viewBox="0 0 36 42" fill="none" className={className} aria-hidden="true">
          <path
            d="M5 3.5A2.5 2.5 0 0 1 7.5 1H23L33 11V38.5A2.5 2.5 0 0 1 30.5 41H7.5A2.5 2.5 0 0 1 5 38.5V3.5Z"
            fill="#FFFFFF"
            stroke="#0891B2"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M23 1V8.5A2.5 2.5 0 0 0 25.5 11H33L23 1Z"
            fill="#CFFAFE"
            stroke="#0891B2"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M14.5 15L10.5 18.8L14.5 22.6" stroke="#0891B2" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M22.5 15L26.5 18.8L22.5 22.6" stroke="#0891B2" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="19.8" y1="13.8" x2="17.2" y2="23.8" stroke="#06B6D4" strokeWidth="2" strokeLinecap="round" />
          <rect x="2.5" y="25.5" width="27" height="10.8" rx="3" fill="#0891B2" />
          <text
            x="16"
            y="33.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="7.4"
            fontWeight="800"
            fontFamily="system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
            letterSpacing="0.2"
          >
            CODE
          </text>
        </svg>
      );

    case 'vault':
      return (
        <svg viewBox="0 0 36 42" fill="none" className={className} aria-hidden="true">
          <path
            d="M5 3.5A2.5 2.5 0 0 1 7.5 1H23L33 11V38.5A2.5 2.5 0 0 1 30.5 41H7.5A2.5 2.5 0 0 1 5 38.5V3.5Z"
            fill="#ECFDF5"
            stroke="#059669"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M23 1V8.5A2.5 2.5 0 0 0 25.5 11H33L23 1Z"
            fill="#A7F3D0"
            stroke="#059669"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Padlock */}
          <path d="M14.5 19.5V16.5a4.5 4.5 0 0 1 9 0v3" stroke="#059669" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="12" y="19.5" width="14" height="10.5" rx="2.5" fill="#059669" />
          <circle cx="19" cy="24.2" r="1.7" fill="#FFFFFF" />
          <rect x="18.1" y="24.8" width="1.8" height="3" rx="0.9" fill="#FFFFFF" />
        </svg>
      );

    case 'txt':
    default:
      return (
        <svg viewBox="0 0 36 42" fill="none" className={className} aria-hidden="true">
          <path
            d="M5 3.5A2.5 2.5 0 0 1 7.5 1H23L33 11V38.5A2.5 2.5 0 0 1 30.5 41H7.5A2.5 2.5 0 0 1 5 38.5V3.5Z"
            fill="#FFFFFF"
            stroke="#3B82F6"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M23 1V8.5A2.5 2.5 0 0 0 25.5 11H33L23 1Z"
            fill="#DBEAFE"
            stroke="#3B82F6"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <rect x="10" y="13" width="10" height="2.2" rx="1.1" fill="#93C5FD" />
          <rect x="10" y="17.5" width="17" height="2.2" rx="1.1" fill="#93C5FD" />
          <rect x="10" y="21.8" width="14" height="2.2" rx="1.1" fill="#BFDBFE" />
          <rect x="2.5" y="25.5" width="27" height="10.8" rx="3" fill="#3B82F6" />
          <text
            x="16"
            y="33.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={ribbonSize(ribbonText('TXT'), 8.3)}
            fontWeight="800"
            fontFamily="system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
            letterSpacing="0.3"
          >
            {ribbonText('TXT')}
          </text>
        </svg>
      );
  }
};
