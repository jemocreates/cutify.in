import React from 'react';
import { Download, Share2 } from 'lucide-react';
import { DocumentItem } from '../../types';
import { TranslationStrings } from '../../i18n/translations';
import { FileTypeInfo } from '../../utils/fileTypes';
import { formatBytes } from '../../utils/helpers';
import { notifyDownloadResult, saveFileBlob, shareFileBlob } from '../../utils/download';
import { DocumentTypeIcon } from '../DocumentTypeIcon';
import { USE_AUTHENTIC_FORMAT_ICONS } from '../FileFormatGlyph';
import { ToolGlyph } from '../ToolGlyph';

interface UnsupportedFileViewProps {
  t: TranslationStrings;
  fileName: string;
  mimeType: string;
  blob: Blob;
  typeInfo: FileTypeInfo;
  onToast: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

export const UnsupportedFileView: React.FC<UnsupportedFileViewProps> = ({
  t,
  fileName,
  mimeType,
  blob,
  typeInfo,
  onToast,
}) => {
  const iconDoc: Pick<DocumentItem, 'name' | 'mimeType' | 'kind'> = {
    name: fileName,
    mimeType,
    kind: typeInfo.docKind,
  };

  return (
    <div className="rounded-2xl border border-theme-border bg-theme-surface px-6 py-12 text-center shadow-xs">
      <div className="mx-auto mb-4 flex justify-center">
        <DocumentTypeIcon doc={iconDoc} size="lg" chip />
      </div>
      <h2 className="mx-auto max-w-md truncate font-display text-lg font-semibold text-theme-text">
        {fileName}
      </h2>
      <p className="mt-1 font-mono text-xs text-theme-muted">
        {typeInfo.label} · {formatBytes(blob.size)}
      </p>
      <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-theme-muted">
        {typeInfo.note || 'Preview for this file format is not available yet in Cutify.'}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={async () => {
            const res = await saveFileBlob(blob, fileName);
            notifyDownloadResult(res, t, onToast);
          }}
          className="cutify-tool-interactive flex items-center gap-2 rounded-xl bg-theme-accent px-5 py-2.5 text-sm font-medium text-theme-on-accent hover:bg-theme-accent-hover"
        >
          {USE_AUTHENTIC_FORMAT_ICONS ? (
            <ToolGlyph kind="download" className="h-4 w-4 shrink-0" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          {t.common.download}
        </button>
        <button
          type="button"
          onClick={async () => {
            const res = await shareFileBlob(blob, fileName);
            notifyDownloadResult(res, t, onToast);
          }}
          className="cutify-tool-interactive flex items-center gap-2 rounded-xl border border-theme-border bg-theme-soft px-5 py-2.5 text-sm font-medium text-theme-text hover:border-theme-accent"
        >
          {USE_AUTHENTIC_FORMAT_ICONS ? (
            <ToolGlyph kind="share" className="h-4 w-4 shrink-0" />
          ) : (
            <Share2 className="h-4 w-4" />
          )}
          {t.common.share}
        </button>
      </div>
    </div>
  );
};
