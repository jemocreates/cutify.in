import React, { useEffect, useRef } from 'react';
import { AlertTriangle, Info } from 'lucide-react';
import { iconChipClass } from '../theme/iconColors';
import { USE_AUTHENTIC_FORMAT_ICONS } from './FileFormatGlyph';
import { ToolGlyph } from './ToolGlyph';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  destructive = true,
  onConfirm,
  onCancel,
}) => {
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKey);
    confirmRef.current?.focus();
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-theme-overlay p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-theme-border bg-theme-surface p-6 shadow-xl">
        <div className="flex items-center gap-3">
          {USE_AUTHENTIC_FORMAT_ICONS ? (
            <span
              aria-hidden="true"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-theme-soft/80 ring-1 ring-inset ring-theme-border/60"
            >
              <ToolGlyph kind={destructive ? 'warning' : 'info'} className="h-7 w-7" />
            </span>
          ) : (
            <span
              aria-hidden="true"
              className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconChipClass(
                destructive ? 'rose' : 'blue'
              )}`}
            >
              {destructive ? (
                <AlertTriangle className="h-4 w-4" />
              ) : (
                <Info className="h-4 w-4" />
              )}
            </span>
          )}
          <h2
            id="confirm-dialog-title"
            className="font-display text-lg font-semibold text-theme-text"
          >
            {title}
          </h2>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-theme-muted">
          {description}
        </p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="whitespace-nowrap rounded-xl border border-theme-border bg-theme-soft px-4 py-2 text-sm font-medium text-theme-text transition-colors hover:border-theme-border-strong hover:bg-theme-muted-surface"
          >
            {cancelLabel}
          </button>
          <button
            ref={confirmRef}
            type="button"
            onClick={onConfirm}
            className={`whitespace-nowrap rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
              destructive
                ? 'bg-theme-accent text-theme-on-accent hover:bg-theme-accent-hover active:bg-theme-accent-active'
                : 'bg-theme-navy text-theme-on-navy hover:bg-theme-navy-hover'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
