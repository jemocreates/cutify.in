import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowUpDown,
  BookOpen,
  ChevronDown,
  Contrast,
  Crop,
  FilePlus2,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Hash,
  ImageDown,
  Images,
  Layers,
  Minimize2,
  MoreVertical,
  PenTool,
  Presentation,
  ScanText,
  Scissors,
  Search,
  SlidersHorizontal,
  Stamp,
  Star,
  Unlock,
  Wrench,
  X,
} from 'lucide-react';
import {
  ALL_TOOLS_CATALOG,
  HUB_CATEGORY_ORDER,
  HubToolEntry,
  filterHubTools,
  filterVisibleCatalog,
  getHubToolById,
  splitCatalogByTier,
} from '../data/toolsHubCatalog';
import { TranslationStrings } from '../i18n/translations';
import { toolCardTouchProps } from '../utils/touchFeedback';
import {
  HUB_CATEGORY_TONE,
  getToolIconTone,
  iconChipClass,
  iconFgClass,
} from '../theme/iconColors';
import {
  USE_AUTHENTIC_FORMAT_ICONS,
  renderCategoryGlyph,
  renderToolGlyph,
} from './AppIconRegistry';
import { ToolGlyph } from './ToolGlyph';

const HUB_ICON_MAP: Record<string, React.ReactNode> = {
  ArrowLeftRight: <ArrowLeftRight className="h-[22px] w-[22px]" strokeWidth={1.6} />,
  ArrowUpDown: <ArrowUpDown className="h-[22px] w-[22px]" strokeWidth={1.6} />,
  BookOpen: <BookOpen className="h-[22px] w-[22px]" strokeWidth={1.6} />,
  Contrast: <Contrast className="h-[22px] w-[22px]" strokeWidth={1.6} />,
  Crop: <Crop className="h-[22px] w-[22px]" strokeWidth={1.6} />,
  FilePlus2: <FilePlus2 className="h-[22px] w-[22px]" strokeWidth={1.6} />,
  FileSpreadsheet: <FileSpreadsheet className="h-[22px] w-[22px]" strokeWidth={1.6} />,
  FileText: <FileText className="h-[22px] w-[22px]" strokeWidth={1.6} />,
  FolderOpen: <FolderOpen className="h-[22px] w-[22px]" strokeWidth={1.6} />,
  Hash: <Hash className="h-[22px] w-[22px]" strokeWidth={1.6} />,
  ImageDown: <ImageDown className="h-[22px] w-[22px]" strokeWidth={1.6} />,
  Images: <Images className="h-[22px] w-[22px]" strokeWidth={1.6} />,
  Layers: <Layers className="h-[22px] w-[22px]" strokeWidth={1.6} />,
  Minimize2: <Minimize2 className="h-[22px] w-[22px]" strokeWidth={1.6} />,
  PenTool: <PenTool className="h-[22px] w-[22px]" strokeWidth={1.6} />,
  Presentation: <Presentation className="h-[22px] w-[22px]" strokeWidth={1.6} />,
  ScanText: <ScanText className="h-[22px] w-[22px]" strokeWidth={1.6} />,
  Scissors: <Scissors className="h-[22px] w-[22px]" strokeWidth={1.6} />,
  SlidersHorizontal: <SlidersHorizontal className="h-[22px] w-[22px]" strokeWidth={1.6} />,
  Stamp: <Stamp className="h-[22px] w-[22px]" strokeWidth={1.6} />,
  Unlock: <Unlock className="h-[22px] w-[22px]" strokeWidth={1.6} />,
  Wrench: <Wrench className="h-[22px] w-[22px]" strokeWidth={1.6} />,
};

interface AllToolsHubProps {
  t: TranslationStrings;
  isOnline: boolean;
  layoutMode: 'grid' | 'list';
  onChangeLayoutMode: (m: 'grid' | 'list') => void;
  favoriteIds: string[];
  recentIds: string[];
  onToggleFavorite: (toolId: string) => void;
  onOpenTool: (entry: HubToolEntry) => void;
  activePdfName?: string | null;
  onClearActivePdf?: () => void;
}

const INITIAL_RECENT_VISIBLE = 2;

export const AllToolsHub: React.FC<AllToolsHubProps> = ({
  t,
  isOnline,
  favoriteIds,
  recentIds,
  onToggleFavorite,
  onOpenTool,
  activePdfName = null,
  onClearActivePdf,
}) => {
  const [search, setSearch] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showAllRecent, setShowAllRecent] = useState(false);
  const [recentMenuOpen, setRecentMenuOpen] = useState(false);
  const recentMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!recentMenuOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (recentMenuRef.current && !recentMenuRef.current.contains(event.target as Node)) {
        setRecentMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setRecentMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [recentMenuOpen]);

  const visibleCatalog = useMemo(
    () => filterVisibleCatalog(ALL_TOOLS_CATALOG, isOnline),
    [isOnline]
  );

  const catalogCounts = useMemo(() => splitCatalogByTier(visibleCatalog), [visibleCatalog]);

  const favoriteTools = useMemo(
    () =>
      favoriteIds
        .map((id) => getHubToolById(id))
        .filter(
          (entry): entry is HubToolEntry =>
            Boolean(entry) && (isOnline || entry!.availability === 'offline')
        ),
    [favoriteIds, isOnline]
  );

  const recentTools = useMemo(
    () =>
      recentIds
        .map((id) => getHubToolById(id))
        .filter(
          (entry): entry is HubToolEntry =>
            Boolean(entry) && (isOnline || entry!.availability === 'offline')
        ),
    [recentIds, isOnline]
  );

  const displayedRecentTools = useMemo(
    () => (showAllRecent ? recentTools : recentTools.slice(0, INITIAL_RECENT_VISIBLE)),
    [recentTools, showAllRecent]
  );

  const isSearching = search.trim().length > 0;

  const filteredTools = useMemo(
    () => filterHubTools(visibleCatalog, t, 'all', search),
    [visibleCatalog, t, search]
  );

  const { essential: filteredEssential, advanced: filteredAdvanced } = useMemo(
    () => splitCatalogByTier(filteredTools),
    [filteredTools]
  );

  const visibleSections = useMemo(
    () =>
      HUB_CATEGORY_ORDER.map((cat) => ({
        cat,
        entries: filteredEssential.filter((item) => item.category === cat),
      })).filter((section) => section.entries.length > 0),
    [filteredEssential]
  );

  const advancedExpanded = showAdvanced || (isSearching && filteredAdvanced.length > 0);

  const renderToolItem = (entry: HubToolEntry, keyPrefix: string) => {
    const copy = entry.getCopy(t);
    const isFav = favoriteIds.includes(entry.id);
    const tone = getToolIconTone(entry.id);
    const authenticGlyph = USE_AUTHENTIC_FORMAT_ICONS
      ? renderToolGlyph(entry.id, 'h-9 w-9 drop-shadow-xs')
      : null;
    const icon = HUB_ICON_MAP[entry.icon] ?? (
      <Wrench className="h-[22px] w-[22px]" strokeWidth={1.6} />
    );

    return (
      <div
        key={`${keyPrefix}-${entry.id}`}
        className="group relative flex flex-col items-center rounded-xl hover:bg-theme-accent"
      >
        <button
          type="button"
          onClick={() => onOpenTool(entry)}
          title={copy.desc}
          aria-label={`${copy.name} — ${copy.desc}`}
          {...toolCardTouchProps}
          className="cutify-tool-card-hub flex min-h-[108px] w-full flex-col items-center justify-start gap-2.5 rounded-xl px-2 py-3 text-center text-theme-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-theme-border-strong"
        >
          {authenticGlyph ? (
            <span className="cutify-hub-icon flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-theme-soft/75 p-1 ring-1 ring-inset ring-theme-border/60 transition-transform duration-150 group-hover:scale-105 group-hover:bg-white/95">
              {authenticGlyph}
            </span>
          ) : (
            <span
              className={`cutify-hub-icon flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconChipClass(tone)}`}
            >
              {icon}
            </span>
          )}
          <span className="cutify-hub-label text-xs font-medium leading-snug text-theme-text group-hover:text-white">
            {copy.name}
          </span>
          {entry.availability === 'online' && (
            <span className="cutify-hub-tag text-[10px] leading-none text-theme-muted group-hover:text-white/80">
              {t.toolsHub.onlineOnlyTag}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => onToggleFavorite(entry.id)}
          aria-pressed={isFav}
          aria-label={isFav ? t.toolsHub.removeFavorite : t.toolsHub.addFavorite}
          className={`absolute right-0.5 top-0.5 z-10 flex h-8 w-8 items-center justify-center rounded-lg focus-visible:outline-none focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-theme-border-strong ${
            isFav
              ? `${iconFgClass('amber')} opacity-100`
              : 'text-theme-muted opacity-0 group-hover:opacity-100 hover:text-theme-text'
          }`}
        >
          <Star className={`h-3.5 w-3.5 ${isFav ? 'fill-current' : ''}`} strokeWidth={1.75} />
        </button>
      </div>
    );
  };

  const renderToolGrid = (entries: HubToolEntry[], keyPrefix: string) => (
    <div className="grid grid-cols-3 gap-x-2 gap-y-5 sm:grid-cols-4 sm:gap-x-4 sm:gap-y-6">
      {entries.map((entry) => renderToolItem(entry, keyPrefix))}
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-3xl space-y-8 pb-6">
      {/* Header + Subtitle + Search Bar */}
      <div className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-bold tracking-tight text-theme-text sm:text-3xl">
            {t.toolsHub.title}
          </h2>
          <p className="text-sm text-theme-muted">{t.toolsHub.subtitle}</p>
          <p className="text-xs tabular-nums text-theme-muted/90">
            {catalogCounts.essential.length} {t.toolsHub.essentialsNote} ·{' '}
            {catalogCounts.advanced.length} {t.toolsHub.advancedTitle.toLowerCase()} ·{' '}
            {isOnline ? t.toolsHub.onlineCatalogNote : t.toolsHub.offlineCatalogNote}
          </p>
        </div>

        {activePdfName && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-theme-border bg-theme-surface px-3 py-2 text-xs">
            <div className="flex min-w-0 items-center gap-2">
              <FileText className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
              <span className="shrink-0 text-theme-muted">{t.viewer.activePdfReady}</span>
              <span className="truncate font-semibold text-theme-text">{activePdfName}</span>
            </div>
            {onClearActivePdf && (
              <button
                type="button"
                onClick={onClearActivePdf}
                aria-label={t.common.close}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-theme-muted hover:bg-theme-soft hover:text-theme-text"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}

        <div className="relative">
          {USE_AUTHENTIC_FORMAT_ICONS ? (
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
              <ToolGlyph kind="search" className="h-[18px] w-[18px]" />
            </span>
          ) : (
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-theme-muted"
              strokeWidth={1.75}
            />
          )}
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.toolsHub.searchPlaceholder}
            aria-label={t.toolsHub.searchPlaceholder}
            className="min-h-[44px] w-full rounded-xl border border-theme-border bg-theme-surface py-2.5 pl-10 pr-10 text-sm text-theme-text focus:border-theme-text focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label={t.toolsHub.clearSearch}
              className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-theme-muted hover:bg-theme-soft hover:text-theme-text"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          )}
        </div>
      </div>

      {/* Category Sections + Collapsible Advanced Section */}
      {isSearching && visibleSections.length === 0 && filteredAdvanced.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-sm text-theme-muted">{t.common.noResults}</p>
        </div>
      ) : (
        <div className="space-y-10 sm:space-y-12">
          {/* Favourite Tools */}
          {!isSearching && favoriteTools.length > 0 && (
            <section className="space-y-4" aria-labelledby="hub-favorites-heading">
              <h3
                id="hub-favorites-heading"
                className="flex items-center gap-2 font-display text-lg font-bold uppercase tracking-wide text-theme-text sm:text-xl"
              >
                {USE_AUTHENTIC_FORMAT_ICONS ? (
                  <ToolGlyph kind="star-fav" className="h-5 w-5" />
                ) : (
                  <Star className={`h-4 w-4 fill-current ${iconFgClass('amber')}`} strokeWidth={1.8} />
                )}
                {t.toolsHub.favoritesTitle}
              </h3>
              {renderToolGrid(favoriteTools, 'fav')}
            </section>
          )}

          {/* Recently Used */}
          {!isSearching && recentTools.length > 0 && (
            <section className="space-y-4" aria-labelledby="hub-recent-heading">
              <div className="flex items-center justify-between gap-2">
                <h3
                  id="hub-recent-heading"
                  className="font-display text-lg font-bold uppercase tracking-wide text-theme-text sm:text-xl"
                >
                  {t.toolsHub.recentTitle}
                </h3>

                <div ref={recentMenuRef} className="relative">
                  <button
                    id="hub-recent-menu-btn"
                    type="button"
                    aria-haspopup="menu"
                    aria-expanded={recentMenuOpen}
                    aria-label={t.toolsHub.recentMenuLabel}
                    onClick={() => setRecentMenuOpen((open) => !open)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-theme-muted transition-colors hover:bg-theme-soft hover:text-theme-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent"
                  >
                    <MoreVertical className="h-4 w-4" strokeWidth={1.75} />
                  </button>

                  {recentMenuOpen && (
                    <div
                      role="menu"
                      aria-labelledby="hub-recent-menu-btn"
                      className="absolute right-0 top-full z-20 mt-1.5 min-w-[160px] rounded-xl border border-theme-border bg-theme-surface p-1 shadow-lg"
                    >
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setShowAllRecent((prev) => !prev);
                          setRecentMenuOpen(false);
                        }}
                        className="flex w-full items-center rounded-lg px-3 py-2 text-left text-xs font-medium text-theme-text transition-colors hover:bg-theme-soft focus-visible:bg-theme-soft focus-visible:outline-none"
                      >
                        {showAllRecent ? t.toolsHub.showLessRecent : t.toolsHub.viewAllRecent}
                      </button>
                    </div>
                  )}
                </div>
              </div>
              {renderToolGrid(displayedRecentTools, 'recent')}
            </section>
          )}

          {/* 4 Primary Student Categories */}
          {visibleSections.map(({ cat, entries }) => (
            <section key={cat} aria-labelledby={`hub-cat-${cat}`} className="space-y-4">
              <h3
                id={`hub-cat-${cat}`}
                className="flex items-center gap-2.5 font-display text-lg font-bold uppercase tracking-wide text-theme-text sm:text-xl"
              >
                {USE_AUTHENTIC_FORMAT_ICONS ? (
                  renderCategoryGlyph(cat, 'h-6 w-6 shrink-0')
                ) : (
                  <span
                    aria-hidden="true"
                    className={`h-2.5 w-2.5 rounded-full ${iconFgClass(HUB_CATEGORY_TONE[cat])}`}
                    style={{ backgroundColor: 'currentColor' }}
                  />
                )}
                {t.toolsHub.categories[cat]}
              </h3>
              {renderToolGrid(entries, cat)}
            </section>
          ))}

          {/* Collapsible Advanced Tools Section (collapsed by default; auto-expands on search match) */}
          {filteredAdvanced.length > 0 && (
            <section
              aria-labelledby="hub-advanced-heading"
              className="rounded-2xl border border-theme-border bg-theme-surface p-4 sm:p-5"
            >
              <button
                type="button"
                id="hub-advanced-heading"
                aria-expanded={advancedExpanded}
                onClick={() => setShowAdvanced((v) => !v)}
                className="flex min-h-[48px] w-full items-center justify-between gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent rounded-xl"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-base font-bold uppercase tracking-wide text-theme-text sm:text-lg">
                      {t.toolsHub.advancedTitle}
                    </span>
                    <span className="font-mono text-xs font-semibold tabular-nums text-theme-muted">
                      ({filteredAdvanced.length})
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-theme-muted">
                    {t.toolsHub.advancedDesc}
                  </p>
                </div>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-theme-muted transition-transform duration-200 ${
                    advancedExpanded ? 'rotate-180 text-theme-text' : ''
                  }`}
                />
              </button>

              {advancedExpanded && (
                <div className="mt-5 border-t border-theme-border/70 pt-5">
                  {renderToolGrid(filteredAdvanced, 'advanced')}
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
};
