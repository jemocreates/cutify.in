import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Download, ShieldCheck, Trash2 } from 'lucide-react';
import { AppSettings, LocaleCode, PdfPageSize, ScanFilter } from '../types';
import { SUPPORTED_LOCALES, TranslationStrings } from '../i18n/translations';
import { estimateStorageUsage } from '../utils/storage';
import { formatBytes } from '../utils/helpers';
import {
  CONTACT_EMAIL,
  GITHUB_URL,
  INSTAGRAM_URL,
  buildMailtoUrl,
  handleContactEmailClick,
} from '../utils/contactLinks';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { ConfirmDialog } from './ConfirmDialog';
import { iconChipClass } from '../theme/iconColors';
import { USE_AUTHENTIC_FORMAT_ICONS } from './FileFormatGlyph';
import { ToolGlyph } from './ToolGlyph';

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
        <h2 className="font-display text-2xl font-bold tracking-tight text-theme-text">
          {t.settings.title}
        </h2>
        <p className="mt-1 text-sm text-theme-muted">{t.settings.subtitle}</p>
      </div>

      {/* Language */}
      <section className="space-y-3 rounded-2xl border border-theme-border bg-theme-surface p-5 shadow-xs">
        <div className="flex items-start gap-3">
          {USE_AUTHENTIC_FORMAT_ICONS && (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-theme-soft/80 ring-1 ring-inset ring-theme-border/60">
              <ToolGlyph kind="language" className="h-6 w-6" />
            </span>
          )}
          <div>
            <h3 className="font-display text-base font-semibold text-theme-text">{t.settings.language}</h3>
            <p className="mt-0.5 text-xs text-theme-muted">{t.settings.languageDesc}</p>
          </div>
        </div>
        <select
          aria-label={t.settings.language}
          value={settings.locale}
          onChange={(e) => onUpdateSettings({ locale: e.target.value as LocaleCode })}
          className="w-full max-w-xs rounded-xl border border-theme-border bg-theme-soft px-3 py-2 text-sm text-theme-text"
        >
          {SUPPORTED_LOCALES.map((loc) => (
            <option key={loc.code} value={loc.code}>
              {loc.nativeName} — {loc.englishName}
            </option>
          ))}
        </select>
      </section>

      {/* Appearance */}
      <section className="flex flex-col gap-3 rounded-2xl border border-theme-border bg-theme-surface p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          {USE_AUTHENTIC_FORMAT_ICONS && (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-theme-soft/80 ring-1 ring-inset ring-theme-border/60">
              <ToolGlyph
                kind={settings.theme === 'dark' ? 'theme-moon' : 'theme-sun'}
                className="h-6 w-6"
              />
            </span>
          )}
          <div>
            <h3 className="font-display text-base font-semibold text-theme-text">{t.settings.appearance}</h3>
            <p className="mt-0.5 text-xs text-theme-muted">{t.settings.appearanceDesc}</p>
          </div>
        </div>
        <div className="flex items-center gap-1 rounded-xl border border-theme-border bg-theme-soft p-1">
          {(['light', 'dark'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => onUpdateSettings({ theme: mode })}
              className={`rounded-lg px-4 py-1.5 text-xs font-medium transition-colors ${
                settings.theme === mode
                  ? 'bg-theme-accent text-theme-on-accent shadow-xs'
                  : 'text-theme-muted hover:text-theme-text'
              }`}
            >
              {mode === 'light' ? t.common.lightTheme : t.common.darkTheme}
            </button>
          ))}
        </div>
      </section>

      {/* Scanner Defaults */}
      <section className="space-y-4 rounded-2xl border border-theme-border bg-theme-surface p-5 shadow-xs">
        <h3 className="flex items-center gap-3 font-display text-base font-semibold text-theme-text">
          {USE_AUTHENTIC_FORMAT_ICONS && (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-theme-soft/80 ring-1 ring-inset ring-theme-border/60">
              <ToolGlyph kind="scanner" className="h-6 w-6" />
            </span>
          )}
          {t.settings.defaultScan}
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-theme-muted">
              {t.settings.defaultPageSize}
            </label>
            <select
              value={settings.defaultPageSize}
              onChange={(e) => onUpdateSettings({ defaultPageSize: e.target.value as PdfPageSize })}
              className="mt-1 w-full rounded-xl border border-theme-border bg-theme-soft px-3 py-2 text-sm text-theme-text"
            >
              <option value="a4">A4</option>
              <option value="letter">Letter</option>
              <option value="legal">Legal</option>
              <option value="fit">Fit Image</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-theme-muted">
              {t.settings.defaultFilter}
            </label>
            <select
              value={settings.defaultFilter}
              onChange={(e) => onUpdateSettings({ defaultFilter: e.target.value as ScanFilter })}
              className="mt-1 w-full rounded-xl border border-theme-border bg-theme-soft px-3 py-2 text-sm text-theme-text"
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
          <div className="flex justify-between text-xs text-theme-muted">
            <span>{t.settings.defaultQuality}</span>
            <span className="font-mono font-semibold tabular-nums text-theme-accent-text">{settings.defaultQuality}%</span>
          </div>
          <input
            type="range"
            min={50}
            max={100}
            value={settings.defaultQuality}
            onChange={(e) => onUpdateSettings({ defaultQuality: Number(e.target.value) })}
            className="mt-1.5 w-full accent-theme-accent"
          />
        </div>
      </section>

      {/* Install PWA */}
      {!isInstalled && (isInstallable || isIOS) && (
        <section className="flex flex-col gap-3 rounded-2xl border border-theme-border bg-theme-surface p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            {USE_AUTHENTIC_FORMAT_ICONS && (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-theme-soft/80 ring-1 ring-inset ring-theme-border/60">
                <ToolGlyph kind="install" className="h-6 w-6" />
              </span>
            )}
            <div>
              <h3 className="font-display text-base font-semibold text-theme-text">{t.settings.installTitle}</h3>
              <p className="mt-0.5 text-xs text-theme-muted">
                {isIOS ? t.settings.iosInstallGuide : t.settings.installDesc}
              </p>
            </div>
          </div>
          {isInstallable && (
            <button
              type="button"
              onClick={install}
              className="cutify-tool-interactive flex items-center gap-2 whitespace-nowrap rounded-xl bg-theme-accent px-4 py-2 text-xs font-medium text-theme-on-accent hover:bg-theme-accent-hover active:bg-theme-accent-active"
            >
              {USE_AUTHENTIC_FORMAT_ICONS ? (
                <ToolGlyph kind="install" className="h-4 w-4 shrink-0" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              {t.common.installApp}
            </button>
          )}
        </section>
      )}

      {/* Local Storage */}
      <section className="space-y-3 rounded-2xl border border-theme-border bg-theme-surface p-5 shadow-xs">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            {USE_AUTHENTIC_FORMAT_ICONS && (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-theme-soft/80 ring-1 ring-inset ring-theme-border/60">
                <ToolGlyph kind="storage" className="h-6 w-6" />
              </span>
            )}
            <div>
              <h3 className="font-display text-base font-semibold text-theme-text">{t.settings.storageTitle}</h3>
              <p className="mt-0.5 text-xs text-theme-muted">{t.settings.storageDesc}</p>
              <p className="mt-2 font-mono text-xs tabular-nums text-theme-text">
                {usage.documentCount} files · {formatBytes(usage.usageBytes)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="cutify-tool-interactive flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-theme-accent px-3.5 py-2 text-xs font-medium text-theme-on-accent hover:bg-theme-accent-hover active:bg-theme-accent-active"
          >
            {USE_AUTHENTIC_FORMAT_ICONS ? (
              <ToolGlyph kind="trash" className="h-4 w-4 shrink-0" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" />
            )}
            {t.settings.clearAllData}
          </button>
        </div>
      </section>

      {/* Connect with Us */}
      <section className="space-y-4 rounded-2xl border border-theme-border bg-theme-surface p-5 shadow-xs">
        <div>
          <h3 className="font-display text-base font-semibold text-theme-text">
            {t.settings.connectTitle}
          </h3>
          <p className="mt-0.5 text-xs text-theme-muted">
            {t.settings.connectSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,0.88fr)_minmax(0,1.24fr)_minmax(0,0.88fr)]">
          {/* Instagram */}
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="cutify-contact-card flex min-h-[60px] items-center justify-between gap-2.5 rounded-xl border px-3.5 py-3 text-left"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <span className="cutify-contact-brand-icon flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <defs>
                    <radialGradient id="cutify-ig-grad-1" cx="30%" cy="107%" r="150%">
                      <stop offset="0%" stopColor="#FDF497" />
                      <stop offset="5%" stopColor="#FDF497" />
                      <stop offset="45%" stopColor="#FD5949" />
                      <stop offset="60%" stopColor="#D6249F" />
                      <stop offset="90%" stopColor="#285AEB" />
                    </radialGradient>
                  </defs>
                  <rect width="22" height="22" x="1" y="1" rx="6" fill="url(#cutify-ig-grad-1)" />
                  <rect
                    x="5.5"
                    y="5.5"
                    width="13"
                    height="13"
                    rx="4"
                    stroke="#FFFFFF"
                    strokeWidth="1.8"
                  />
                  <circle cx="12" cy="12" r="3.1" stroke="#FFFFFF" strokeWidth="1.8" />
                  <circle cx="15.7" cy="8.3" r="0.95" fill="#FFFFFF" />
                </svg>
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-medium text-theme-muted">
                  {t.settings.connectInstagram}
                </span>
                <span className="block truncate text-[13px] font-medium text-theme-text">
                  @jemocreates
                </span>
              </span>
            </span>
            <ArrowUpRight className="cutify-contact-arrow h-4 w-4 shrink-0" aria-hidden="true" />
          </a>

          {/* Email (Gmail) */}
          <a
            href={buildMailtoUrl()}
            onClick={(e) => handleContactEmailClick(e)}
            className="cutify-contact-card flex min-h-[60px] items-center justify-between gap-2.5 rounded-xl border px-3.5 py-3 text-left"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <span className="cutify-contact-brand-icon flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 88 66"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    fill="#4285F4"
                    d="M6 66h14V32L0 17v43c0 3.32 2.69 6 6 6"
                  />
                  <path
                    fill="#34A853"
                    d="M68 66h14c3.32 0 6-2.69 6-6V17L68 32"
                  />
                  <path
                    fill="#FBBC04"
                    d="M68 6v26l20-15V9c0-7.42-8.47-11.65-14.4-7.2"
                  />
                  <path
                    fill="#EA4335"
                    d="M20 32V6l24 18L68 6v26L44 50"
                  />
                  <path
                    fill="#C5221F"
                    d="M0 9v8l20 15V6l-5.6-4.2C8.47-2.65 0 1.58 0 9"
                  />
                </svg>
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-medium text-theme-muted">
                  {t.settings.connectEmail}
                </span>
                <span className="block truncate text-[13px] font-medium text-theme-text">
                  {CONTACT_EMAIL}
                </span>
              </span>
            </span>
            <ArrowUpRight className="cutify-contact-arrow h-4 w-4 shrink-0" aria-hidden="true" />
          </a>

          {/* GitHub */}
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="cutify-contact-card flex min-h-[60px] items-center justify-between gap-2.5 rounded-xl border px-3.5 py-3 text-left"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <span className="cutify-contact-icon flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    fill="#181717"
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
                  />
                </svg>
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-medium text-theme-muted">
                  {t.settings.connectGitHub}
                </span>
                <span className="block truncate text-[13px] font-medium text-theme-text">
                  @jemocreates
                </span>
              </span>
            </span>
            <ArrowUpRight className="cutify-contact-arrow h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* Subtle Divider */}
      <hr className="border-t border-theme-border" />

      {/* Privacy & About */}
      <section className="space-y-2 rounded-2xl border border-theme-border bg-theme-surface p-5 shadow-xs">
        <h3 className="flex items-center gap-2.5 font-display text-base font-semibold text-theme-text">
          {USE_AUTHENTIC_FORMAT_ICONS ? (
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-theme-soft/80 ring-1 ring-inset ring-theme-border/60">
              <ToolGlyph kind="security-shield" className="h-6 w-6" />
            </span>
          ) : (
            <span className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${iconChipClass('green')}`}>
              <ShieldCheck className="h-4 w-4" />
            </span>
          )}
          {t.settings.privacyTitle}
        </h3>
        <p className="text-xs leading-relaxed text-theme-muted">
          {t.settings.privacyDesc}
        </p>
        <p className="pt-2 text-xs leading-relaxed text-theme-muted/85">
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
