import React from 'react';

export type ToolGlyphKind =
  | 'home'
  | 'scanner'
  | 'scan-doc'
  | 'scan-book'
  | 'scan-photo'
  | 'tools'
  | 'file-viewer'
  | 'documents'
  | 'folder-new'
  | 'settings'
  | 'compress'
  | 'compress-pdf'
  | 'compress-image'
  | 'convert'
  | 'merge'
  | 'split'
  | 'delete-pages'
  | 'rearrange-pages'
  | 'rotate-pages'
  | 'redact-crop'
  | 'signature'
  | 'watermark'
  | 'page-numbers'
  | 'bookmarks'
  | 'grayscale'
  | 'repair'
  | 'compare'
  | 'protect'
  | 'unlock'
  | 'metadata'
  | 'extract-images'
  | 'image-editor'
  | 'security-shield'
  | 'upload'
  | 'download'
  | 'share'
  | 'camera'
  | 'duplicates'
  | 'star-fav'
  | 'trash'
  | 'warning'
  | 'info'
  | 'restore'
  | 'language'
  | 'theme-sun'
  | 'theme-moon'
  | 'storage'
  | 'install'
  | 'print'
  | 'tag'
  | 'search';

interface ToolGlyphProps {
  kind: ToolGlyphKind;
  className?: string;
}

interface ConvertPairGlyphProps {
  fromLabel: string;
  toLabel: string;
  fromColor: string;
  toColor: string;
  className?: string;
}

/**
 * Dual-badge file conversion illustration (e.g., JPG -> PNG, PNG -> WEBP, IMG -> PDF).
 * Original geometric design, crisp and readable down to 24px on mobile screens.
 */
export const ConvertPairGlyph: React.FC<ConvertPairGlyphProps> = ({
  fromLabel,
  toLabel,
  fromColor,
  toColor,
  className = 'h-9 w-9',
}) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    {/* Back source file tile */}
    <rect x="3" y="4" width="21" height="22" rx="4.5" fill={fromColor} stroke="#FFFFFF" strokeWidth="1.6" />
    <text
      x="13.5"
      y="16.5"
      textAnchor="middle"
      fill="#FFFFFF"
      fontSize={fromLabel.length >= 4 ? '5.7' : '6.6'}
      fontWeight="800"
      fontFamily="system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
      letterSpacing="0.1"
    >
      {fromLabel.toUpperCase()}
    </text>

    {/* Front target file tile */}
    <rect x="16" y="14" width="21" height="22" rx="4.5" fill={toColor} stroke="#FFFFFF" strokeWidth="1.6" />
    <text
      x="26.5"
      y="27.4"
      textAnchor="middle"
      fill="#FFFFFF"
      fontSize={toLabel.length >= 4 ? '5.7' : '6.6'}
      fontWeight="800"
      fontFamily="system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
      letterSpacing="0.1"
    >
      {toLabel.toUpperCase()}
    </text>

    {/* Curved swap arrows */}
    <path d="M27 5.5C31.5 5.5 34.5 7.8 35 11.2" stroke="#64748B" strokeWidth="2.1" strokeLinecap="round" />
    <path d="M32.4 9.6L35 11.8L36.8 8.9" stroke="#64748B" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M13 34.5C8.5 34.5 5.5 32.2 5 28.8" stroke="#64748B" strokeWidth="2.1" strokeLinecap="round" />
    <path d="M7.6 30.4L5 28.2L3.2 31.1" stroke="#64748B" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Original multi-tone, recognizable SVG tool & application illustrations.
 * Designed for crisp legibility on both light and dark themes without copying
 * proprietary brand artwork or logos.
 */
export const ToolGlyph: React.FC<ToolGlyphProps> = ({ kind, className = 'h-7 w-7' }) => {
  switch (kind) {
    case 'home':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path d="M8 18.5V33a2.5 2.5 0 0 0 2.5 2.5h19A2.5 2.5 0 0 0 32 33V18.5L20 9 8 18.5Z" fill="#E0E7FF" stroke="#4F46E5" strokeWidth="2" strokeLinejoin="round" />
          <path d="M4.5 19.5L20 6.5l15.5 13" stroke="#4338CA" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="16" y="23.5" width="8" height="12" rx="1.8" fill="#4F46E5" />
          <circle cx="21.8" cy="29.8" r="0.95" fill="#FDE68A" />
          <rect x="10.8" y="19.5" width="4.2" height="4" rx="0.9" fill="#818CF8" />
          <rect x="25" y="19.5" width="4.2" height="4" rx="0.9" fill="#818CF8" />
        </svg>
      );

    case 'scanner':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="32" height="32" rx="7" fill="#CCFBF1" stroke="#0D9488" strokeWidth="2" />
          {/* Scanner corner frame */}
          <path d="M10 14v-3a1 1 0 0 1 1-1h3M26 10h3a1 1 0 0 1 1 1v3M30 26v3a1 1 0 0 1-1 1h-3M14 30h-3a1 1 0 0 1-1-1v-3" stroke="#0F766E" strokeWidth="2.3" strokeLinecap="round" />
          {/* Document sheet */}
          <rect x="13" y="11" width="14" height="18" rx="1.8" fill="#FFFFFF" stroke="#14B8A6" strokeWidth="1.4" />
          <rect x="16" y="14.5" width="8" height="1.8" rx="0.9" fill="#99F6E4" />
          <rect x="16" y="23.5" width="6.5" height="1.8" rx="0.9" fill="#99F6E4" />
          {/* Active glowing scan line */}
          <rect x="8.5" y="18.6" width="23" height="2.8" rx="1.4" fill="#0D9488" />
          <rect x="10.5" y="19.4" width="19" height="1.1" rx="0.55" fill="#5EEAD4" />
        </svg>
      );

    case 'scan-doc':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path d="M6 12V7.5A1.5 1.5 0 0 1 7.5 6H12M28 6h4.5A1.5 1.5 0 0 1 34 7.5V12M34 28v4.5a1.5 1.5 0 0 1-1.5 1.5H28M12 34H7.5A1.5 1.5 0 0 1 6 32.5V28" stroke="#0D9488" strokeWidth="2.8" strokeLinecap="round" />
          <rect x="10.5" y="9" width="19" height="22" rx="2.4" fill="#FFFFFF" stroke="#0F766E" strokeWidth="1.8" />
          <rect x="14" y="13" width="9" height="2.1" rx="1" fill="#5EEAD4" />
          <rect x="14" y="17.2" width="12" height="1.9" rx="0.95" fill="#99F6E4" />
          <rect x="14" y="25" width="8.5" height="1.9" rx="0.95" fill="#99F6E4" />
          <rect x="7.5" y="20.2" width="25" height="2.9" rx="1.45" fill="#14B8A6" />
        </svg>
      );

    case 'scan-book':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          {/* Hardcover base */}
          <rect x="3" y="10" width="34" height="22" rx="3" fill="#0F766E" />
          {/* Left page */}
          <path d="M5.5 11.5C9.5 10.5 15 11 19.5 13v17C15 28.5 9.5 28.5 5.5 29.5V11.5Z" fill="#FFFFFF" stroke="#0D9488" strokeWidth="1.2" />
          {/* Right page */}
          <path d="M34.5 11.5C30.5 10.5 25 11 20.5 13v17C25 28.5 30.5 28.5 34.5 29.5V11.5Z" fill="#F0FDFA" stroke="#0D9488" strokeWidth="1.2" />
          {/* Text lines */}
          <rect x="8.5" y="15.5" width="7.5" height="1.6" rx="0.8" fill="#5EEAD4" />
          <rect x="8.5" y="19.5" width="8.2" height="1.6" rx="0.8" fill="#99F6E4" />
          <rect x="8.5" y="23.5" width="6.2" height="1.6" rx="0.8" fill="#99F6E4" />
          <rect x="23.8" y="15.5" width="7.8" height="1.6" rx="0.8" fill="#5EEAD4" />
          <rect x="23.8" y="19.5" width="7.2" height="1.6" rx="0.8" fill="#99F6E4" />
          <rect x="23.8" y="23.5" width="5.8" height="1.6" rx="0.8" fill="#99F6E4" />
          {/* Spine scan divider */}
          <rect x="19" y="5.5" width="2" height="29" rx="1" fill="#2DD4BF" stroke="#0F766E" strokeWidth="0.7" />
        </svg>
      );

    case 'scan-photo':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path d="M6 12V7.5A1.5 1.5 0 0 1 7.5 6H12M28 6h4.5A1.5 1.5 0 0 1 34 7.5V12M34 28v4.5a1.5 1.5 0 0 1-1.5 1.5H28M12 34H7.5A1.5 1.5 0 0 1 6 32.5V28" stroke="#2563EB" strokeWidth="2.8" strokeLinecap="round" />
          <rect x="9" y="10" width="22" height="20" rx="2.8" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="1.8" />
          <circle cx="15.8" cy="16" r="2.7" fill="#F59E0B" />
          <path d="M10.4 28.5L17.2 21.5L21.5 25.5L25 20.5L29.6 28.5H10.4Z" fill="#2563EB" />
          <circle cx="30" cy="10" r="3" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.2" />
        </svg>
      );

    case 'tools':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          {/* Toolbox handle */}
          <path d="M14.5 12V9a2.5 2.5 0 0 1 2.5-2.5h6A2.5 2.5 0 0 1 25.5 9v3" stroke="#9A3412" strokeWidth="2.6" strokeLinecap="round" />
          {/* Body */}
          <rect x="4" y="12" width="32" height="22" rx="4.5" fill="#F97316" stroke="#C2410C" strokeWidth="1.8" />
          {/* Lid seam */}
          <path d="M4 21h32" stroke="#C2410C" strokeWidth="1.8" />
          <rect x="16.5" y="18.2" width="7" height="5.6" rx="1.4" fill="#FEF3C7" stroke="#C2410C" strokeWidth="1.4" />
          {/* Inner highlight */}
          <rect x="7" y="14.5" width="9" height="2.2" rx="1.1" fill="#FDBA74" />
        </svg>
      );

    case 'file-viewer':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          {/* Back blue page */}
          <rect x="5" y="7" width="18" height="24" rx="2.5" transform="rotate(-8 5 7)" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.8" />
          {/* Middle green page */}
          <rect x="13" y="5" width="18" height="24" rx="2.5" transform="rotate(6 13 5)" fill="#D1FAE5" stroke="#059669" strokeWidth="1.8" />
          {/* Front red PDF page */}
          <rect x="9" y="9" width="18" height="24" rx="2.5" fill="#FFFFFF" stroke="#DC2626" strokeWidth="1.9" />
          <rect x="12" y="13.5" width="12" height="2" rx="1" fill="#FCA5A5" />
          <rect x="12" y="17.5" width="9" height="2" rx="1" fill="#FCA5A5" />
          <rect x="11.5" y="22.5" width="13" height="6" rx="1.6" fill="#DC2626" />
          {/* Magnifier overlay */}
          <circle cx="27.5" cy="26.5" r="6.5" fill="#EFF6FF" stroke="#1E3A8A" strokeWidth="2.3" />
          <path d="M25.3 24.4a3.2 3.2 0 0 1 3.8-.5" stroke="#93C5FD" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M32.4 31.4L36.5 35.5" stroke="#1E3A8A" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );

    case 'documents':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          {/* Folder back tab */}
          <path d="M4 11a3.5 3.5 0 0 1 3.5-3.5H15l3 4h14.5A3.5 3.5 0 0 1 36 15v16a3.5 3.5 0 0 1-3.5 3.5h-25A3.5 3.5 0 0 1 4 31V11Z" fill="#2563EB" />
          {/* Tucked colored sheets */}
          <rect x="9" y="11" width="13" height="8" rx="1.4" fill="#FCA5A5" />
          <rect x="15" y="10" width="15" height="9" rx="1.4" fill="#FFFFFF" stroke="#DBEAFE" strokeWidth="1" />
          {/* Folder front flap */}
          <rect x="4" y="15.5" width="32" height="19" rx="3.5" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="1.4" />
          <rect x="7" y="18.5" width="11" height="2" rx="1" fill="#93C5FD" />
        </svg>
      );

    case 'folder-new':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path d="M3.5 11.5A3.5 3.5 0 0 1 7 8h7.5l2.8 3.8H32A3.5 3.5 0 0 1 35.5 15.3V30a3.5 3.5 0 0 1-3.5 3.5H7A3.5 3.5 0 0 1 3.5 30V11.5Z" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="1.6" />
          <rect x="3.5" y="15.5" width="32" height="18" rx="3.5" fill="#60A5FA" stroke="#1D4ED8" strokeWidth="1.4" />
          <circle cx="29" cy="28" r="8.2" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.8" />
          <path d="M29 24.3v7.4M25.3 28h7.4" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'settings':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path
            d="M17.2 4.5h5.6l.9 4.2a11.5 11.5 0 0 1 3 1.2l3.7-2.2 4 4-2.2 3.7c.5.9.9 2 1.2 3l4.2.9v5.6l-4.2.9a11.5 11.5 0 0 1-1.2 3l2.2 3.7-4 4-3.7-2.2c-.9.5-2 .9-3 1.2l-.9 4.2h-5.6l-.9-4.2a11.5 11.5 0 0 1-3-1.2l-3.7 2.2-4-4 2.2-3.7a11.5 11.5 0 0 1-1.2-3l-4.2-.9v-5.6l4.2-.9a11.5 11.5 0 0 1 1.2-3L5.6 11.7l4-4 3.7 2.2c.9-.5 2-.9 3-1.2l.9-4.2Z"
            fill="#64748B"
            stroke="#334155"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <circle cx="20" cy="20" r="7" fill="#E2E8F0" stroke="#334155" strokeWidth="1.7" />
          <circle cx="20" cy="20" r="3.4" fill="#475569" />
        </svg>
      );

    case 'compress-pdf':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          {/* Top compress arrow */}
          <path d="M20 3.5v8.2M16.2 8.4L20 12.2l3.8-3.8" stroke="#991B1B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Bottom compress arrow */}
          <path d="M20 36.5v-8.2M16.2 31.6L20 27.8l3.8 3.8" stroke="#991B1B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Compressed PDF slab */}
          <rect x="6" y="13.5" width="28" height="13" rx="3" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.4" />
          <text x="20" y="22.8" textAnchor="middle" fill="#FFFFFF" fontSize="8.8" fontWeight="800" fontFamily="system-ui, -apple-system, BlinkMacSystemFont, sans-serif" letterSpacing="0.4">PDF</text>
          {/* Side inward chevrons */}
          <path d="M2.2 20h3.5M34.3 20h3.5" stroke="#EF4444" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'compress-image':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path d="M20 3v8M16.4 7.8L20 11.4l3.6-3.6" stroke="#1E40AF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M20 37v-8M16.4 32.2L20 28.6l3.6 3.6" stroke="#1E40AF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="6" y="13" width="28" height="14" rx="3" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
          <circle cx="13.5" cy="18.2" r="2.2" fill="#F59E0B" />
          <path d="M8.5 26l6.2-5.5 4.2 3.3 4.6-4.8L31.5 26H8.5Z" fill="#2563EB" />
        </svg>
      );

    case 'compress':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="7" y="14" width="26" height="12" rx="3" fill="#F97316" stroke="#C2410C" strokeWidth="1.7" />
          <rect x="10" y="18.6" width="20" height="2.8" rx="1.4" fill="#FED7AA" />
          <path d="M20 3v9M15.8 8.2L20 12.4l4.2-4.2" stroke="#C2410C" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M20 37v-9M15.8 31.8L20 27.6l4.2 4.2" stroke="#C2410C" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'convert':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="6" width="17" height="21" rx="3" fill="#E0E7FF" stroke="#4F46E5" strokeWidth="2" />
          <rect x="7.5" y="11" width="10" height="2" rx="1" fill="#818CF8" />
          <rect x="7.5" y="15" width="7" height="2" rx="1" fill="#A5B4FC" />
          <rect x="19" y="13" width="17" height="21" rx="3" fill="#4F46E5" stroke="#FFFFFF" strokeWidth="1.5" />
          <rect x="22.5" y="18.5" width="10" height="2" rx="1" fill="#C7D2FE" />
          <rect x="22.5" y="22.5" width="7" height="2" rx="1" fill="#E0E7FF" />
          <path d="M24 7c5 0 8.5 2.4 9.5 6" stroke="#0891B2" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M31 11.4l2.7 2.2 1.8-2.9" stroke="#0891B2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M16 33c-5 0-8.5-2.4-9.5-6" stroke="#0891B2" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M9 28.6l-2.7-2.2-1.8 2.9" stroke="#0891B2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'merge':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="5" y="5" width="17" height="21" rx="2.5" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.8" />
          <rect x="12" y="10" width="17" height="21" rx="2.5" fill="#FFFFFF" stroke="#DC2626" strokeWidth="1.9" />
          <rect x="18" y="14" width="17" height="21" rx="2.5" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.5" />
          <path d="M26.5 20.5v8M22.5 24.5h8" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'split':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          {/* Top half */}
          <rect x="6" y="4.5" width="22" height="12.5" rx="2.2" fill="#FFFFFF" stroke="#DC2626" strokeWidth="1.9" />
          <rect x="9.5" y="9" width="14" height="2" rx="1" fill="#FCA5A5" />
          {/* Dashed cut line */}
          <line x1="3" y1="20" x2="31" y2="20" stroke="#EF4444" strokeWidth="2" strokeDasharray="3.2 2.8" strokeLinecap="round" />
          {/* Bottom half */}
          <rect x="6" y="23" width="22" height="12.5" rx="2.2" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.9" />
          <rect x="9.5" y="28" width="11" height="2" rx="1" fill="#F87171" />
          {/* Side scissor badge */}
          <circle cx="32.5" cy="20" r="6" fill="#B91C1C" stroke="#FFFFFF" strokeWidth="1.4" />
          <path d="M29.6 17.6l5.8 4.8M29.6 22.4l5.8-4.8" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );

    case 'delete-pages':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="6" y="5" width="21" height="28" rx="3" fill="#FFFFFF" stroke="#E11D48" strokeWidth="2" />
          <rect x="10" y="10.5" width="12" height="2" rx="1" fill="#FDA4AF" />
          <rect x="10" y="15" width="13" height="2" rx="1" fill="#FECDD3" />
          <rect x="10" y="19.5" width="8" height="2" rx="1" fill="#FECDD3" />
          {/* Delete badge */}
          <circle cx="28.5" cy="27.5" r="8.5" fill="#E11D48" stroke="#FFFFFF" strokeWidth="1.8" />
          <path d="M25 24l7 7M32 24l-7 7" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'rearrange-pages':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="6" width="15" height="20" rx="2.5" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.9" />
          <text x="11.5" y="19.5" textAnchor="middle" fill="#B45309" fontSize="10.5" fontWeight="800" fontFamily="system-ui, sans-serif">1</text>
          <rect x="21" y="14" width="15" height="20" rx="2.5" fill="#FFFFFF" stroke="#D97706" strokeWidth="1.9" />
          <text x="28.5" y="27.5" textAnchor="middle" fill="#D97706" fontSize="10.5" fontWeight="800" fontFamily="system-ui, sans-serif">2</text>
          {/* Swap arrows */}
          <path d="M24 7h9M30 4.5l3 2.5-3 2.5" stroke="#B45309" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M16 33H7M10 30.5L7 33l3 2.5" stroke="#B45309" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'rotate-pages':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="6" y="10" width="18" height="24" rx="2.8" fill="#FFEDD5" stroke="#EA580C" strokeWidth="2" />
          <rect x="9.5" y="15" width="11" height="2" rx="1" fill="#FDBA74" />
          <rect x="9.5" y="19.5" width="8" height="2" rx="1" fill="#FDBA74" />
          <path d="M17 6.5c8-1.5 16 3.5 17 11.8.6 5.2-1.8 10.4-6.3 13" stroke="#EA580C" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M27.2 26.8l-.6 5.5 5.4-1.2" stroke="#EA580C" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'redact-crop':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="7" y="7" width="26" height="26" rx="2.5" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.6" />
          {/* Black redaction bars */}
          <rect x="11.5" y="12.5" width="17" height="4.2" rx="0.9" fill="#0F172A" />
          <rect x="11.5" y="19.5" width="11.5" height="4.2" rx="0.9" fill="#0F172A" />
          <rect x="11.5" y="26.5" width="14" height="2" rx="1" fill="#CBD5E1" />
          {/* Crop guides */}
          <path d="M4 10h24a2 2 0 0 1 2 2v24" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M10 4v24a2 2 0 0 0 2 2h24" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'signature':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="6" width="32" height="28" rx="4" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="1.8" />
          {/* Cursive signature wave */}
          <path d="M8.5 26.5c2.2-5 4.2-6 5.2-1.8.8 3.2 2.4-2.5 4.2-2.2 1.6.3 1.4 3.8 3.6 3.2 2.2-.6 4.5-1.4 8-1.4" stroke="#312E81" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="8" y1="29.5" x2="32" y2="29.5" stroke="#818CF8" strokeWidth="1.6" strokeLinecap="round" />
          {/* Pen nib */}
          <path d="M23.5 19.5L32.8 10.2l3 3-9.3 9.3-4.2 1.2 1.2-4.2Z" fill="#4F46E5" stroke="#FFFFFF" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      );

    case 'watermark':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          {/* Stamped card */}
          <rect x="4" y="27" width="32" height="8" rx="2.2" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="1.7" />
          {/* Stamp pad */}
          <rect x="7" y="21.5" width="26" height="6" rx="2.2" fill="#7C3AED" />
          {/* Stamp handle */}
          <path d="M16.5 21.5v-5.5c-2.5-1.4-4-3.8-4-6.3a7.5 7.5 0 0 1 15 0c0 2.5-1.5 4.9-4 6.3v5.5h-7Z" fill="#8B5CF6" stroke="#5B21B6" strokeWidth="1.7" strokeLinejoin="round" />
          <circle cx="17.8" cy="8.5" r="2" fill="#DDD6FE" />
        </svg>
      );

    case 'page-numbers':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="5" y="5" width="24" height="28" rx="3" fill="#ECFEFF" stroke="#0891B2" strokeWidth="2" />
          <rect x="9.5" y="10.5" width="15" height="2" rx="1" fill="#67E8F9" />
          <rect x="9.5" y="15" width="12" height="2" rx="1" fill="#A5F3FC" />
          <rect x="9.5" y="19.5" width="14" height="2" rx="1" fill="#A5F3FC" />
          {/* Number badge */}
          <rect x="17" y="22.5" width="18" height="12.5" rx="3.2" fill="#0891B2" stroke="#FFFFFF" strokeWidth="1.6" />
          <text x="26" y="31.5" textAnchor="middle" fill="#FFFFFF" fontSize="8.8" fontWeight="800" fontFamily="system-ui, sans-serif">123</text>
        </svg>
      );

    case 'bookmarks':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="6" y="4.5" width="28" height="31" rx="4" fill="#FFFBEB" stroke="#D97706" strokeWidth="2" />
          <path d="M13 4.5h14v21.5l-7-4.8-7 4.8V4.5Z" fill="#F59E0B" stroke="#B45309" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M11 29.5h18" stroke="#FCD34D" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'grayscale':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="6" y="4.5" width="28" height="31" rx="4" fill="#F8FAFC" stroke="#475569" strokeWidth="2" />
          <circle cx="20" cy="20" r="9.5" fill="#E2E8F0" stroke="#334155" strokeWidth="2" />
          <path d="M20 10.5a9.5 9.5 0 0 1 0 19v-19Z" fill="#334155" />
        </svg>
      );

    case 'repair':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="5" y="4.5" width="23" height="30" rx="3" fill="#F0FDFA" stroke="#0D9488" strokeWidth="2" />
          <rect x="9.5" y="10" width="12" height="2" rx="1" fill="#5EEAD4" />
          <rect x="9.5" y="15" width="10" height="2" rx="1" fill="#99F6E4" />
          {/* Steel wrench */}
          <path d="M28.8 18.2a6 6 0 0 0-7.2 7.2l-5.7 5.7a2.2 2.2 0 1 0 3.1 3.1l5.7-5.7a6 6 0 0 0 7.2-7.2l-3.2 3.2-2.9-2.9 3-3.4Z" fill="#0F766E" stroke="#FFFFFF" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );

    case 'compare':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="3.5" y="6" width="14.5" height="28" rx="2.5" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="1.8" />
          <rect x="6.5" y="11" width="8.5" height="2.2" rx="1" fill="#818CF8" />
          <rect x="6.5" y="16" width="8.5" height="2.2" rx="1" fill="#FCA5A5" />
          <rect x="6.5" y="21" width="6" height="2.2" rx="1" fill="#818CF8" />

          <rect x="22" y="6" width="14.5" height="28" rx="2.5" fill="#FFFFFF" stroke="#4F46E5" strokeWidth="1.8" />
          <rect x="25" y="11" width="8.5" height="2.2" rx="1" fill="#818CF8" />
          <rect x="25" y="16" width="8.5" height="2.2" rx="1" fill="#34D399" />
          <rect x="25" y="21" width="8.5" height="2.2" rx="1" fill="#34D399" />

          {/* Center divider */}
          <line x1="20" y1="3" x2="20" y2="37" stroke="#6366F1" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'protect':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path d="M20 3.5L7 8.8v10.7C7 28 12.6 34.4 20 37c7.4-2.6 13-9 13-17.5V8.8L20 3.5Z" fill="#059669" stroke="#065F46" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M15.8 19.2v-2.8a4.2 4.2 0 0 1 8.4 0v2.8" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="13.2" y="19.2" width="13.6" height="10" rx="2.4" fill="#FFFFFF" />
          <circle cx="20" cy="23.6" r="1.5" fill="#059669" />
          <rect x="19.2" y="24.2" width="1.6" height="2.8" rx="0.8" fill="#059669" />
        </svg>
      );

    case 'unlock':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path d="M20 3.5L7 8.8v10.7C7 28 12.6 34.4 20 37c7.4-2.6 13-9 13-17.5V8.8L20 3.5Z" fill="#10B981" stroke="#047857" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M15.8 19.2v-2.8a4.2 4.2 0 0 1 8.4-1" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="13.2" y="19.2" width="13.6" height="10" rx="2.4" fill="#FFFFFF" />
          <circle cx="20" cy="23.6" r="1.5" fill="#047857" />
          <rect x="19.2" y="24.2" width="1.6" height="2.8" rx="0.8" fill="#047857" />
        </svg>
      );

    case 'metadata':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="5" y="4.5" width="24" height="30" rx="3" fill="#ECFEFF" stroke="#0891B2" strokeWidth="2" />
          <rect x="9.5" y="10" width="14" height="2" rx="1" fill="#22D3EE" />
          <rect x="9.5" y="14.8" width="10" height="2" rx="1" fill="#67E8F9" />
          <rect x="9.5" y="19.6" width="13" height="2" rx="1" fill="#67E8F9" />
          <circle cx="27.5" cy="27.5" r="8.2" fill="#0891B2" stroke="#FFFFFF" strokeWidth="1.8" />
          <circle cx="27.5" cy="23.8" r="1.3" fill="#FFFFFF" />
          <rect x="26.3" y="26.4" width="2.4" height="5.4" rx="1.2" fill="#FFFFFF" />
        </svg>
      );

    case 'extract-images':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          {/* PDF source back */}
          <rect x="4" y="6" width="19" height="24" rx="2.6" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.9" />
          <rect x="7.5" y="11" width="11" height="2" rx="1" fill="#FCA5A5" />
          {/* Extracted photo popping out */}
          <rect x="14" y="14" width="22" height="19" rx="3" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
          <circle cx="20.2" cy="19.5" r="2.2" fill="#F59E0B" />
          <path d="M15.8 31l5.5-5.5 3.6 3 3.4-4 5.8 6.5H15.8Z" fill="#2563EB" />
          {/* Pop-out arrow */}
          <path d="M27.5 4.5h8v8M35 5l-7 7" stroke="#2563EB" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'image-editor':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="6" width="32" height="23" rx="3.5" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
          <circle cx="12.5" cy="13" r="2.8" fill="#F59E0B" />
          <path d="M6 27l8.2-8.2 5.4 4.8 4.8-5.8L34 27H6Z" fill="#2563EB" />
          {/* Bottom adjustment sliders */}
          <line x1="6" y1="34.5" x2="34" y2="34.5" stroke="#94A3B8" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="6" y1="34.5" x2="21" y2="34.5" stroke="#4F46E5" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="21" cy="34.5" r="3.4" fill="#4F46E5" stroke="#FFFFFF" strokeWidth="1.4" />
        </svg>
      );

    case 'security-shield':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path d="M20 3.5L6.5 9v10.5C6.5 28 12.2 34.4 20 37c7.8-2.6 13.5-9 13.5-17.5V9L20 3.5Z" fill="#10B981" stroke="#047857" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M14.2 20.5l4 4 7.8-8.2" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'upload':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path d="M6 26v5a4 4 0 0 0 4 4h20a4 4 0 0 0 4-4v-5" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
          <path d="M20 26V7M12.5 14.5L20 7l7.5 7.5" stroke="#0EA5E9" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'download':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path d="M6 26v5a4 4 0 0 0 4 4h20a4 4 0 0 0 4-4v-5" stroke="#059669" strokeWidth="3" strokeLinecap="round" />
          <path d="M20 6v19M12.5 17.5L20 25l7.5-7.5" stroke="#10B981" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'share':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <line x1="12.5" y1="18.2" x2="27.2" y2="10.2" stroke="#64748B" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="12.5" y1="21.8" x2="27.2" y2="29.8" stroke="#64748B" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="9.5" cy="20" r="5" fill="#2563EB" />
          <circle cx="30" cy="9" r="5" fill="#0EA5E9" />
          <circle cx="30" cy="31" r="5" fill="#6366F1" />
        </svg>
      );

    case 'camera':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path d="M13 10l2.2-3.5h9.6L27 10h6a3.5 3.5 0 0 1 3.5 3.5v17A3.5 3.5 0 0 1 33 34H7a3.5 3.5 0 0 1-3.5-3.5v-17A3.5 3.5 0 0 1 7 10h6Z" fill="#334155" stroke="#0F172A" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="20" cy="22" r="7.5" fill="#0EA5E9" stroke="#E2E8F0" strokeWidth="2.2" />
          <circle cx="20" cy="22" r="3.4" fill="#0F172A" />
          <circle cx="17.8" cy="19.6" r="1.4" fill="#BAE6FD" />
          <rect x="29.5" y="13.5" width="3.8" height="2.4" rx="1.2" fill="#FDE047" />
        </svg>
      );

    case 'duplicates':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="5" y="5" width="20" height="24" rx="3" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="1.9" />
          <rect x="13" y="11" width="20" height="24" rx="3" fill="#FFFFFF" stroke="#7C3AED" strokeWidth="1.9" />
          <circle cx="23" cy="23" r="5.5" fill="#7C3AED" />
          <path d="M20.4 23l1.8 1.8 3.6-3.8" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'star-fav':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path d="M20 4l4.8 9.8 10.8 1.6-7.8 7.6 1.8 10.8L20 28.6l-9.6 5.2 1.8-10.8-7.8-7.6 10.8-1.6L20 4Z" fill="#F59E0B" stroke="#B45309" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M20 7.8l-3.4 7L9 16l5.5 5.2" stroke="#FEF3C7" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'trash':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path d="M14.5 9V6.5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2V9" stroke="#BE123C" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="5" y="8.5" width="30" height="4.5" rx="2.2" fill="#E11D48" />
          <path d="M9.5 13h21l-1.8 20.5a3 3 0 0 1-3 2.7H14.3a3 3 0 0 1-3-2.7L9.5 13Z" fill="#FB7185" stroke="#BE123C" strokeWidth="1.7" strokeLinejoin="round" />
          <line x1="16" y1="18.5" x2="16.6" y2="30" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          <line x1="20" y1="18.5" x2="20" y2="30" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          <line x1="24" y1="18.5" x2="23.4" y2="30" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'warning':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path d="M20 4.5L36 33.5H4L20 4.5Z" fill="#F59E0B" stroke="#B45309" strokeWidth="2" strokeLinejoin="round" />
          <rect x="18.4" y="14.5" width="3.2" height="10" rx="1.6" fill="#FFFFFF" />
          <circle cx="20" cy="28.6" r="1.9" fill="#FFFFFF" />
        </svg>
      );

    case 'info':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <circle cx="20" cy="20" r="15.5" fill="#2563EB" stroke="#1E40AF" strokeWidth="1.8" />
          <circle cx="20" cy="12.5" r="2.2" fill="#FFFFFF" />
          <rect x="18.1" y="17.2" width="3.8" height="12.5" rx="1.9" fill="#FFFFFF" />
        </svg>
      );

    case 'restore':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <circle cx="20" cy="20" r="14.5" fill="#CCFBF1" stroke="#0D9488" strokeWidth="2" />
          <path d="M12.5 20a7.5 7.5 0 1 1 2.2 5.3" stroke="#0F766E" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M11 14v6h6" stroke="#0F766E" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'language':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <circle cx="20" cy="20" r="15" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
          <ellipse cx="20" cy="20" rx="7" ry="15" stroke="#2563EB" strokeWidth="1.9" />
          <line x1="5.5" y1="15.5" x2="34.5" y2="15.5" stroke="#3B82F6" strokeWidth="1.8" />
          <line x1="5.5" y1="24.5" x2="34.5" y2="24.5" stroke="#3B82F6" strokeWidth="1.8" />
        </svg>
      );

    case 'theme-sun':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <circle cx="20" cy="20" r="8.5" fill="#F59E0B" stroke="#D97706" strokeWidth="1.8" />
          <path d="M20 4v4M20 32v4M4 20h4M32 20h4M8.7 8.7l2.8 2.8M28.5 28.5l2.8 2.8M31.3 8.7l-2.8 2.8M11.5 28.5l-2.8 2.8" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );

    case 'theme-moon':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path d="M28.5 24.5A12.5 12.5 0 0 1 15.5 7.5 13.5 13.5 0 1 0 32.5 24a12 12 0 0 1-4 .5Z" fill="#6366F1" stroke="#3730A3" strokeWidth="1.7" strokeLinejoin="round" />
          <circle cx="29" cy="11" r="1.8" fill="#FDE047" />
          <circle cx="33.5" cy="16" r="1.2" fill="#FDE047" />
        </svg>
      );

    case 'storage':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <ellipse cx="20" cy="10" rx="13" ry="5" fill="#60A5FA" stroke="#1D4ED8" strokeWidth="1.8" />
          <path d="M7 10v10c0 2.8 5.8 5 13 5s13-2.2 13-5V10" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="1.8" />
          <path d="M7 20v10c0 2.8 5.8 5 13 5s13-2.2 13-5V20" fill="#2563EB" stroke="#1E40AF" strokeWidth="1.8" />
          <circle cx="27.5" cy="29.5" r="1.8" fill="#4ADE80" />
          <circle cx="27.5" cy="19.5" r="1.8" fill="#4ADE80" />
        </svg>
      );

    case 'install':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="10" y="3.5" width="20" height="33" rx="4" fill="#F8FAFC" stroke="#0F766E" strokeWidth="2.2" />
          <rect x="16.5" y="6.8" width="7" height="1.5" rx="0.75" fill="#94A3B8" />
          <path d="M20 13v12M15.2 20.5L20 25.3l4.8-4.8" stroke="#0D9488" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="20" cy="31.5" r="1.6" fill="#0F766E" />
        </svg>
      );

    case 'print':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="10" y="4.5" width="20" height="10" rx="1.6" fill="#FFFFFF" stroke="#475569" strokeWidth="1.8" />
          <rect x="4.5" y="13" width="31" height="15" rx="3.5" fill="#334155" stroke="#0F172A" strokeWidth="1.6" />
          <circle cx="30" cy="18" r="1.7" fill="#38BDF8" />
          <rect x="10.5" y="22.5" width="19" height="13" rx="1.6" fill="#FFFFFF" stroke="#0891B2" strokeWidth="1.8" />
          <rect x="13.5" y="26.5" width="13" height="1.8" rx="0.9" fill="#67E8F9" />
          <rect x="13.5" y="30" width="9" height="1.8" rx="0.9" fill="#A5F3FC" />
        </svg>
      );

    case 'tag':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path d="M6 19.5V8a2 2 0 0 1 2-2h11.5l14.8 14.8a2.5 2.5 0 0 1 0 3.5L24.3 34.3a2.5 2.5 0 0 1-3.5 0L6 19.5Z" fill="#F59E0B" stroke="#B45309" strokeWidth="1.9" strokeLinejoin="round" />
          <circle cx="13.5" cy="13.5" r="2.8" fill="#FFFFFF" stroke="#B45309" strokeWidth="1.4" />
        </svg>
      );

    case 'search':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <circle cx="17.5" cy="17.5" r="11" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2.8" />
          <path d="M12.8 14.8a6 6 0 0 1 5.5-2.8" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M25.8 25.8L35 35" stroke="#1E40AF" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
  }
};
