import React from 'react';
import {
  BookOpen,
  FileText,
  FolderOpen,
  Home,
  Moon,
  Settings,
  Sun,
  Wrench,
  Download,
} from 'lucide-react';
import { CutifyLogo } from './CutifyLogo';
import { AppView, LocaleCode } from '../types';
import { SUPPORTED_LOCALES, TranslationStrings } from '../i18n/translations';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { NAV_ICON_TONE, iconChipClass, iconFgClass } from '../theme/iconColors';
import { renderNavGlyph, USE_AUTHENTIC_FORMAT_ICONS } from './AppIconRegistry';
import { ToolGlyph } from './ToolGlyph';

interface LayoutProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  locale: LocaleCode;
  onChangeLocale: (locale: LocaleCode) => void;
  t: TranslationStrings;
  viewTitle: string;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  activeView,
  onNavigate,
  theme,
  onToggleTheme,
  locale,
  onChangeLocale,
  t,
  viewTitle,
  children,
}) => {
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const isOnline = useOnlineStatus();
  const currentYear = new Date().getFullYear();

  const navItems: { id: AppView; label: string; icon: React.ReactNode; fallbackIcon: React.ReactNode }[] = [
    {
      id: 'home',
      label: t.nav.home,
      icon: renderNavGlyph('home', 'h-[22px] w-[22px]'),
      fallbackIcon: <Home className="h-[18px] w-[18px]" />,
    },
    {
      id: 'scanner',
      label: t.nav.scanner,
      icon: renderNavGlyph('scanner', 'h-[22px] w-[22px]'),
      fallbackIcon: <BookOpen className="h-[18px] w-[18px]" />,
    },
    {
      id: 'tools',
      label: t.nav.tools,
      icon: renderNavGlyph('tools', 'h-[22px] w-[22px]'),
      fallbackIcon: <Wrench className="h-[18px] w-[18px]" />,
    },
    {
      id: 'viewer',
      label: t.nav.viewer,
      icon: renderNavGlyph('viewer', 'h-[22px] w-[22px]'),
      fallbackIcon: <FileText className="h-[18px] w-[18px]" />,
    },
    {
      id: 'documents',
      label: t.nav.documents,
      icon: renderNavGlyph('documents', 'h-[22px] w-[22px]'),
      fallbackIcon: <FolderOpen className="h-[18px] w-[18px]" />,
    },
    {
      id: 'settings',
      label: t.nav.settings,
      icon: renderNavGlyph('settings', 'h-[22px] w-[22px]'),
      fallbackIcon: <Settings className="h-[18px] w-[18px]" />,
    },
  ];

  const activeIndex = Math.max(
    0,
    navItems.findIndex((item) => item.id === activeView)
  );

  const handleBottomNavigate = (id: AppView) => {
    if (id !== activeView) {
      try {
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          navigator.vibrate(10);
        }
      } catch {
        // Haptic feedback unsupported or blocked
      }
    }
    onNavigate(id);
  };

  return (
    <div className="flex min-h-screen bg-theme-bg text-theme-text">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col border-r border-theme-border bg-theme-surface lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-theme-border px-5">
          <CutifyLogo size="md" />
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="whitespace-nowrap font-display text-[17px] font-bold tracking-tight text-theme-text"
          >
            {t.appName}
          </button>
        </div>

        <nav aria-label="Main navigation" className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => {
            const active = activeView === item.id;
            const tone = NAV_ICON_TONE[item.id];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`group flex w-full items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'cutify-nav-sidebar-active bg-theme-accent text-theme-on-accent shadow-xs'
                    : 'text-theme-text hover:bg-theme-soft'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={
                    USE_AUTHENTIC_FORMAT_ICONS
                      ? `flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${active ? 'bg-white/95 shadow-xs' : ''}`
                      : `flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${iconChipClass(tone)}`
                  }
                >
                  {USE_AUTHENTIC_FORMAT_ICONS ? item.icon : item.fallbackIcon}
                </span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-theme-border p-4">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="sidebar-locale" className="sr-only">
              {t.settings.language}
            </label>
            <select
              id="sidebar-locale"
              value={locale}
              onChange={(e) => onChangeLocale(e.target.value as LocaleCode)}
              className="w-full rounded-xl border border-theme-border bg-theme-soft px-2.5 py-1.5 text-xs font-medium text-theme-text"
            >
              {SUPPORTED_LOCALES.map((loc) => (
                <option key={loc.code} value={loc.code}>
                  {loc.nativeName}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? t.common.lightTheme : t.common.darkTheme}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-theme-border bg-theme-soft text-theme-text transition-colors hover:border-theme-accent"
            >
              {theme === 'dark' ? (
                USE_AUTHENTIC_FORMAT_ICONS ? (
                  <ToolGlyph kind="theme-sun" className="h-5 w-5" />
                ) : (
                  <Sun className={`h-4 w-4 ${iconFgClass('amber')}`} />
                )
              ) : USE_AUTHENTIC_FORMAT_ICONS ? (
                <ToolGlyph kind="theme-moon" className="h-5 w-5" />
              ) : (
                <Moon className={`h-4 w-4 ${iconFgClass('indigo')}`} />
              )}
            </button>
          </div>

          {!isInstalled && isInstallable && (
            <button
              type="button"
              onClick={install}
              className="flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-theme-accent px-3 py-2 text-xs font-medium text-theme-on-accent transition-colors hover:bg-theme-accent-hover active:bg-theme-accent-active"
            >
              {USE_AUTHENTIC_FORMAT_ICONS ? (
                <ToolGlyph kind="install" className="h-4 w-4" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              {t.common.installApp}
            </button>
          )}
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Compact Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-theme-border bg-theme-surface/95 px-4 backdrop-blur-sm lg:h-16 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex shrink-0 items-center gap-2 lg:hidden"
              aria-label={t.appName}
            >
              <CutifyLogo size="sm" />
            </button>
            <h1 className="truncate font-display text-base font-semibold tracking-tight text-theme-text lg:text-lg">
              {viewTitle}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? t.common.lightTheme : t.common.darkTheme}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-theme-border bg-theme-soft text-theme-text transition-colors hover:border-theme-accent"
            >
              {theme === 'dark' ? (
                USE_AUTHENTIC_FORMAT_ICONS ? (
                  <ToolGlyph kind="theme-sun" className="h-5 w-5" />
                ) : (
                  <Sun className={`h-4 w-4 ${iconFgClass('amber')}`} />
                )
              ) : USE_AUTHENTIC_FORMAT_ICONS ? (
                <ToolGlyph kind="theme-moon" className="h-5 w-5" />
              ) : (
                <Moon className={`h-4 w-4 ${iconFgClass('indigo')}`} />
              )}
            </button>
          </div>
        </header>

        {!isOnline && (
          <div className="border-b border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] px-4 py-2 text-xs font-medium text-[var(--color-warning-text)] lg:px-8">
            {t.common.offlineMode}
          </div>
        )}

        <main className="flex min-w-0 flex-1 flex-col px-4 py-5 pb-[calc(env(safe-area-inset-bottom,0px)+88px)] lg:px-8 lg:py-7 lg:pb-8">
          <div className="mx-auto w-full max-w-[1240px] flex-1">{children}</div>
          {/* Global Copyright Footer */}
          <footer className="no-print mx-auto mt-auto flex w-full max-w-[1240px] flex-col items-center justify-center gap-1 pt-10 text-center">
            <p className="text-[11px] leading-relaxed text-theme-muted">
              © {currentYear} Cutify. All rights reserved.
            </p>
            <a
              href="https://github.com/jemocreates/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-theme-text transition-opacity hover:underline active:opacity-70"
            >
              @jemocreates
            </a>
          </footer>
        </main>
      </div>

      {/* Mobile & Tablet Floating Bottom Navigation */}
      <div className="cutify-bottom-nav-wrap no-print pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-2 sm:px-3 lg:hidden">
        <nav
          aria-label="Mobile navigation"
          className="pointer-events-auto w-full max-w-[540px] rounded-[28px] border border-theme-border bg-theme-surface/95 p-1 shadow-[0_8px_28px_-6px_rgb(var(--color-shadow-rgb)/0.16),0_2px_6px_rgb(var(--color-shadow-rgb)/0.06)] backdrop-blur-xl sm:p-1.5"
        >
          <div className="relative grid grid-cols-6">
            {/* Sliding Active Pill Indicator */}
            <div
              aria-hidden="true"
              className="cutify-nav-pill pointer-events-none absolute inset-y-0 left-0 px-0.5 py-0.5"
              style={{
                width: `${100 / navItems.length}%`,
                transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
              }}
            >
              <div className="h-full w-full rounded-[22px] bg-theme-accent-soft ring-1 ring-inset ring-theme-accent/20" />
            </div>

            {navItems.map((item) => {
              const active = activeView === item.id;
              const tone = NAV_ICON_TONE[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  data-active={active}
                  onClick={() => handleBottomNavigate(item.id)}
                  aria-label={item.label}
                  aria-current={active ? 'page' : undefined}
                  className={`cutify-nav-item relative z-10 flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-[22px] py-1.5 text-[9px] leading-tight tracking-[-0.015em] sm:text-[10px] sm:tracking-normal ${
                    active
                      ? 'font-semibold text-theme-accent-text'
                      : 'font-medium text-theme-muted hover:text-theme-text'
                  }`}
                >
                  <span
                    className={`cutify-nav-icon-wrap flex h-7 w-7 items-center justify-center rounded-xl ${
                      USE_AUTHENTIC_FORMAT_ICONS
                        ? active
                          ? 'bg-white/95 shadow-xs'
                          : 'bg-transparent'
                        : active
                          ? 'bg-theme-accent text-theme-on-accent shadow-xs'
                          : `bg-transparent ${iconFgClass(tone)}`
                    }`}
                  >
                    {USE_AUTHENTIC_FORMAT_ICONS ? item.icon : item.fallbackIcon}
                  </span>
                  <span className="cutify-nav-label max-w-full truncate px-0.5">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
};
