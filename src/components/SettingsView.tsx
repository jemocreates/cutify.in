import React, { useEffect, useState } from 'react';
import { Download, ShieldCheck, Trash2 } from 'lucide-react';
import { AppSettings, LocaleCode, PdfPageSize, ScanFilter } from '../types';
import { SUPPORTED_LOCALES, TranslationStrings } from '../i18n/translations';
import { estimateStorageUsage } from '../utils/storage';
import { formatBytes } from '../utils/helpers';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { ConfirmDialog } from './ConfirmDialog';

interface SettingsViewProps {
  t: TranslationStrings;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onClearAllData: () => Promise<void>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  t,
  settings,
  onUpdateSettings,
  onClearAllData,
}) => {
  const [usage, setUsage] = useState<{ usageBytes: number; documentCount: number }>({
    usageBytes: 0,
    documentCount: 0,
  });
  const [confirmClear, setConfirmClear] = useState(false);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  useEffect(() => {
    estimateStorageUsage().then(setUsage).catch(() => {});
  }, []);

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-[#17191C] dark:text-[#F0F1F2]">
          {t.settings.title}
        </h2>
        <p className="mt-1 text-sm text-[#575C63] dark:text-[#A4ABB5]">{t.settings.subtitle}</p>
      </div>

      {/* Language */}
      <section className="space-y-3 rounded-xl border border-[#E4E4E0] bg-white p-5 dark:border-[#24282E] dark:bg-[#16191D]">
        <div>
          <h3 className="font-display text-base font-semibold">{t.settings.language}</h3>
          <p className="mt-0.5 text-xs text-[#575C63] dark:text-[#A4ABB5]">{t.settings.languageDesc}</p>
        </div>
        <select
          aria-label={t.settings.language}
          value={settings.locale}
          onChange={(e) => onUpdateSettings({ locale: e.target.value as LocaleCode })}
          className="w-full max-w-xs rounded-lg border border-[#DCDCD7] bg-[#F7F7F5] px-3 py-2 text-sm dark:border-[#323840] dark:bg-[#111315] dark:text-[#F0F1F2]"
        >
          {SUPPORTED_LOCALES.map((loc) => (
            <option key={loc.code} value={loc.code}>
              {loc.nativeName} — {loc.englishName}
            </option>
          ))}
        </select>
      </section>

      {/* Appearance */}
      <section className="flex flex-col gap-3 rounded-xl border border-[#E4E4E0] bg-white p-5 dark:border-[#24282E] dark:bg-[#16191D] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-display text-base font-semibold">{t.settings.appearance}</h3>
          <p className="mt-0.5 text-xs text-[#575C63] dark:text-[#A4ABB5]">{t.settings.appearanceDesc}</p>
        </div>
        <div className="flex items-center gap-1 rounded-lg bg-[#EFEFEA] p-1 dark:bg-[#1B1F24]">
          {(['light', 'dark'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => onUpdateSettings({ theme: mode })}
              className={`rounded-md px-4 py-1.5 text-xs font-medium ${
                settings.theme === mode
                  ? 'bg-white text-[#17191C] shadow-xs dark:bg-[#2A2F37] dark:text-[#F0F1F2]'
                  : 'text-[#575C63] dark:text-[#A4ABB5]'
              }`}
            >
              {mode === 'light' ? t.common.lightTheme : t.common.darkTheme}
            </button>
          ))}
        </div>
      </section>

      {/* Scanner Defaults */}
      <section className="space-y-4 rounded-xl border border-[#E4E4E0] bg-white p-5 dark:border-[#24282E] dark:bg-[#16191D]">
        <h3 className="font-display text-base font-semibold">{t.settings.defaultScan}</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[#4B5057] dark:text-[#B5BBC4]">
              {t.settings.defaultPageSize}
            </label>
            <select
              value={settings.defaultPageSize}
              onChange={(e) => onUpdateSettings({ defaultPageSize: e.target.value as PdfPageSize })}
              className="mt-1 w-full rounded-lg border border-[#DCDCD7] bg-[#F7F7F5] px-3 py-2 text-sm dark:border-[#323840] dark:bg-[#111315] dark:text-[#F0F1F2]"
            >
              <option value="a4">A4</option>
              <option value="letter">Letter</option>
              <option value="legal">Legal</option>
              <option value="fit">Fit Image</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4B5057] dark:text-[#B5BBC4]">
              {t.settings.defaultFilter}
            </label>
            <select
              value={settings.defaultFilter}
              onChange={(e) => onUpdateSettings({ defaultFilter: e.target.value as ScanFilter })}
              className="mt-1 w-full rounded-lg border border-[#DCDCD7] bg-[#F7F7F5] px-3 py-2 text-sm dark:border-[#323840] dark:bg-[#111315] dark:text-[#F0F1F2]"
            >
              {(['original', 'color', 'enhancedColor', 'magicColor', 'shadowRemoval', 'grayscale', 'bw', 'document'] as ScanFilter[]).map(
                (f) => (
                  <option key={f} value={f}>
                    {t.scanner.filters[f]}
                  </option>
                )
              )}
            </select>
          </div>
        </div>
        <div>
          <div className="flex justify-between text-xs text-[#4B5057] dark:text-[#B5BBC4]">
            <span>{t.settings.defaultQuality}</span>
            <span className="font-mono tabular-nums">{settings.defaultQuality}%</span>
          </div>
          <input
            type="range"
            min={50}
            max={100}
            value={settings.defaultQuality}
            onChange={(e) => onUpdateSettings({ defaultQuality: Number(e.target.value) })}
            className="mt-1.5 w-full accent-[#C83226]"
          />
        </div>
      </section>

      {/* Install PWA */}
      {!isInstalled && (isInstallable || isIOS) && (
        <section className="flex flex-col gap-3 rounded-xl border border-[#E4E4E0] bg-white p-5 dark:border-[#24282E] dark:bg-[#16191D] sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-base font-semibold">{t.settings.installTitle}</h3>
            <p className="mt-0.5 text-xs text-[#575C63] dark:text-[#A4ABB5]">
              {isIOS ? t.settings.iosInstallGuide : t.settings.installDesc}
            </p>
          </div>
          {isInstallable && (
            <button
              type="button"
              onClick={install}
              className="flex items-center gap-2 whitespace-nowrap rounded-lg border border-[#262B32] bg-[#16191D] px-4 py-2 text-xs font-medium text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] active:border-[#C83226] active:bg-[#C83226]"
            >
              <Download className="h-3.5 w-3.5" />
              {t.common.installApp}
            </button>
          )}
        </section>
      )}

      {/* Local Storage */}
      <section className="space-y-3 rounded-xl border border-[#E4E4E0] bg-white p-5 dark:border-[#24282E] dark:bg-[#16191D]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-base font-semibold">{t.settings.storageTitle}</h3>
            <p className="mt-0.5 text-xs text-[#575C63] dark:text-[#A4ABB5]">{t.settings.storageDesc}</p>
            <p className="mt-2 font-mono text-xs tabular-nums text-[#373B40] dark:text-[#D1D5DB]">
              {usage.documentCount} files · {formatBytes(usage.usageBytes)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#262B32] bg-[#16191D] px-3.5 py-2 text-xs font-medium text-[#FF8A80] transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] active:border-[#C83226] active:bg-[#C83226]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {t.settings.clearAllData}
          </button>
        </div>
      </section>

      {/* Privacy & About */}
      <section className="space-y-2 rounded-xl border border-[#E4E4E0] bg-white p-5 dark:border-[#24282E] dark:bg-[#16191D]">
        <h3 className="flex items-center gap-2 font-display text-base font-semibold">
          <ShieldCheck className="h-4 w-4 text-[#C83226]" />
          {t.settings.privacyTitle}
        </h3>
        <p className="text-xs leading-relaxed text-[#575C63] dark:text-[#A4ABB5]">
          {t.settings.privacyDesc}
        </p>
        <p className="pt-2 text-xs leading-relaxed text-[#6B717A] dark:text-[#8E96A0]">
          {t.settings.aboutDesc}
        </p>
      </section>

      <ConfirmDialog
        open={confirmClear}
        title={t.settings.clearAllDataTitle}
        description={t.settings.clearAllDataDesc}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        onConfirm={async () => {
          setConfirmClear(false);
          await onClearAllData();
          setUsage({ usageBytes: 0, documentCount: 0 });
        }}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
};
