import React from 'react';
import {
  BookOpen,
  FileText,
  FolderOpen,
  Home,
  Moon,
  Scissors,
  Settings,
  Sun,
  Wrench,
  Download,
} from 'lucide-react';
import { AppView, LocaleCode } from '../types';
import { SUPPORTED_LOCALES, TranslationStrings } from '../i18n/translations';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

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

  const navItems: { id: AppView; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: t.nav.home, icon: <Home className="h-[18px] w-[18px]" /> },
    { id: 'scanner', label: t.nav.scanner, icon: <BookOpen className="h-[18px] w-[18px]" /> },
    { id: 'tools', label: t.nav.tools, icon: <Wrench className="h-[18px] w-[18px]" /> },
    { id: 'viewer', label: t.nav.viewer, icon: <FileText className="h-[18px] w-[18px]" /> },
    { id: 'documents', label: t.nav.documents, icon: <FolderOpen className="h-[18px] w-[18px]" /> },
    { id: 'settings', label: t.nav.settings, icon: <Settings className="h-[18px] w-[18px]" /> },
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
    <div className="flex min-h-screen bg-[#F7F7F5] text-[#17191C] dark:bg-[#111315] dark:text-[#F0F1F2]">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col border-r border-[#E4E4E0] bg-white dark:border-[#24282E] dark:bg-[#16191D] lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-[#E4E4E0] px-5 dark:border-[#24282E]">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C83226] text-white">
            <Scissors className="h-4 w-4 -rotate-45" />
          </span>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="whitespace-nowrap font-display text-[17px] font-bold tracking-tight text-[#17191C] dark:text-[#F0F1F2]"
          >
            {t.appName}
          </button>
        </div>

        <nav aria-label="Main navigation" className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex w-full items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#C83226]/10 text-[#A8261C] dark:bg-[#C83226]/20 dark:text-[#FF8A80]'
                    : 'text-[#4B5057] hover:bg-[#F2F2EE] hover:text-[#17191C] dark:text-[#A4ABB5] dark:hover:bg-[#22262C] dark:hover:text-[#F0F1F2]'
                }`}
              >
                {item.icon}
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-[#E4E4E0] p-4 dark:border-[#24282E]">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="sidebar-locale" className="sr-only">
              {t.settings.language}
            </label>
            <select
              id="sidebar-locale"
              value={locale}
              onChange={(e) => onChangeLocale(e.target.value as LocaleCode)}
              className="w-full rounded-lg border border-[#DCDCD7] bg-[#F7F7F5] px-2.5 py-1.5 text-xs font-medium text-[#2A2E33] dark:border-[#2E343C] dark:bg-[#1D2126] dark:text-[#E2E5E9]"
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
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#DCDCD7] text-[#373B40] transition-colors hover:bg-[#F2F2EE] dark:border-[#2E343C] dark:text-[#D1D5DB] dark:hover:bg-[#23272D]"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>

          {!isInstalled && isInstallable && (
            <button
              type="button"
              onClick={install}
              className="flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#C83226] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#A9281D]"
            >
              <Download className="h-3.5 w-3.5" />
              {t.common.installApp}
            </button>
          )}
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Compact Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-[#E4E4E0] bg-white/95 px-4 backdrop-blur-sm dark:border-[#24282E] dark:bg-[#16191D]/95 lg:h-16 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex shrink-0 items-center gap-2 lg:hidden"
              aria-label={t.appName}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#C83226] text-white">
                <Scissors className="h-3.5 w-3.5 -rotate-45" />
              </span>
            </button>
            <h1 className="truncate font-display text-base font-semibold tracking-tight text-[#17191C] dark:text-[#F0F1F2] lg:text-lg">
              {viewTitle}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? t.common.lightTheme : t.common.darkTheme}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCDCD7] text-[#373B40] dark:border-[#2E343C] dark:text-[#D1D5DB]"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {!isOnline && (
          <div className="border-b border-amber-300 bg-amber-50 px-4 py-2 text-xs font-medium text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-200 lg:px-8">
            {t.common.offlineMode}
          </div>
        )}

        <main className="min-w-0 flex-1 px-4 py-5 pb-[calc(env(safe-area-inset-bottom,0px)+88px)] lg:px-8 lg:py-7 lg:pb-8">
          <div className="mx-auto max-w-[1240px]">{children}</div>
        </main>
      </div>

      {/* Mobile & Tablet Floating Bottom Navigation */}
      <div className="cutify-bottom-nav-wrap no-print pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-2 sm:px-3 lg:hidden">
        <nav
          aria-label="Mobile navigation"
          className="pointer-events-auto w-full max-w-[540px] rounded-[28px] border border-[#E4E4E0]/90 bg-white/88 p-1 shadow-[0_8px_28px_-6px_rgba(23,25,28,0.12),0_2px_6px_rgba(23,25,28,0.04)] backdrop-blur-xl dark:border-white/[0.09] dark:bg-[#16191D]/88 dark:shadow-[0_12px_32px_-8px_rgba(0,0,0,0.5),0_2px_6px_rgba(0,0,0,0.24)] sm:p-1.5"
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
              <div className="h-full w-full rounded-[22px] bg-[#C83226]/[0.07] ring-1 ring-inset ring-[#C83226]/[0.08] dark:bg-[#C83226]/[0.14] dark:ring-white/[0.06]" />
            </div>

            {navItems.map((item) => {
              const active = activeView === item.id;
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
                      ? 'font-semibold text-[#C83226] dark:text-[#FF8A80]'
                      : 'font-medium text-[#575C63] hover:text-[#17191C] dark:text-[#9CA3AF] dark:hover:text-[#F0F1F2]'
                  }`}
                >
                  <span
                    className={`cutify-nav-icon-wrap flex h-7 w-7 items-center justify-center rounded-full ${
                      active
                        ? 'bg-[#C83226]/[0.10] dark:bg-[#FF8A80]/[0.12]'
                        : 'bg-transparent'
                    }`}
                  >
                    {item.icon}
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
