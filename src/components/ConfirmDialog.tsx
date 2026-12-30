import React, { useEffect, useRef } from 'react';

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full max-w-md rounded-xl border border-[#E4E4E0] bg-white p-6 shadow-xl dark:border-[#2C3138] dark:bg-[#181B1F]">
        <h2
          id="confirm-dialog-title"
          className="font-display text-lg font-semibold text-[#17191C] dark:text-[#F0F1F2]"
        >
          {title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#575C63] dark:text-[#A4ABB5]">
          {description}
        </p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="whitespace-nowrap rounded-lg border border-[#DCDCD7] px-4 py-2 text-sm font-medium text-[#373B40] transition-colors hover:bg-[#F2F2EE] dark:border-[#323840] dark:text-[#D1D5DB] dark:hover:bg-[#23272D]"
          >
            {cancelLabel}
          </button>
          <button
            ref={confirmRef}
            type="button"
            onClick={onConfirm}
            className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors ${
              destructive
                ? 'bg-[#C83226] hover:bg-[#A9281D]'
                : 'bg-[#17191C] hover:bg-[#2D3138] dark:bg-[#C83226] dark:hover:bg-[#A9281D]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
