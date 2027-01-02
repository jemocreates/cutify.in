import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CopyCheck,
  Download,
  Folder,
  FolderPlus,
  Pencil,
  Search,
  Share2,
  Star,
  Tag,
  Trash2,
  Upload,
} from 'lucide-react';
import { DocumentItem, FolderItem } from '../types';
import { TranslationStrings } from '../i18n/translations';
import {
  collectAllTags,
  filterDocumentsByTag,
  findDuplicateGroups,
  formatBytes,
  formatDate,
  parseTagInput,
  sortDocuments,
} from '../utils/helpers';
import { notifyDownloadResult, saveFileBlob, shareFileBlob } from '../utils/download';
import { getDocumentBlob } from '../utils/storage';
import { ConfirmDialog } from './ConfirmDialog';
import { DocumentTypeIcon } from './DocumentTypeIcon';
import { iconFgClass } from '../theme/iconColors';
import { USE_AUTHENTIC_FORMAT_ICONS } from './FileFormatGlyph';
import { ToolGlyph } from './ToolGlyph';

interface DocumentManagerProps {
  t: TranslationStrings;
  locale: string;
  documents: DocumentItem[];
  folders: FolderItem[];
  onOpenDocument: (doc: DocumentItem) => void;
  onImportFiles: (files: File[], folderId: string | null) => Promise<void>;
  onCreateFolder: (name: string) => Promise<void>;
  onDeleteFolder: (folderId: string) => Promise<void>;
  onRenameDocument: (doc: DocumentItem, newName: string) => Promise<void>;
  onUpdateTags: (doc: DocumentItem, tags: string[]) => Promise<void>;
  onToggleFavorite: (doc: DocumentItem) => Promise<void>;
  onMoveDocument: (doc: DocumentItem, folderId: string | null) => Promise<void>;
  onDeleteDocument: (docId: string) => Promise<void>;
  onToast: (msg: string, tone?: 'info' | 'success' | 'error') => void;
  initialScope?: 'all' | 'recent' | 'favorites' | 'scans';
  scopeRequestKey?: number;
}

export const DocumentManager: React.FC<DocumentManagerProps> = ({
  t,
  locale,
  documents,
  folders,
  onOpenDocument,
  onImportFiles,
  onCreateFolder,
  onDeleteFolder,
  onRenameDocument,
  onUpdateTags,
  onToggleFavorite,
  onMoveDocument,
  onDeleteDocument,
  onToast,
  initialScope = 'all',
  scopeRequestKey,
}) => {
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [scope, setScope] = useState<'all' | 'recent' | 'favorites' | 'scans'>(initialScope);

  useEffect(() => {
    if (scopeRequestKey !== undefined) {
      setScope(initialScope);
    }
  }, [initialScope, scopeRequestKey]);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'size' | 'recent'>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [renamingDoc, setRenamingDoc] = useState<DocumentItem | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [taggingDoc, setTaggingDoc] = useState<DocumentItem | null>(null);
  const [tagInputValue, setTagInputValue] = useState('');
  const [deletingDoc, setDeletingDoc] = useState<DocumentItem | null>(null);
  const [deletingFolder, setDeletingFolder] = useState<FolderItem | null>(null);
  const [dupResult, setDupResult] = useState<DocumentItem[][] | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const allTags = useMemo(() => collectAllTags(documents), [documents]);

  const visibleDocs = useMemo(() => {
    let list = documents;
    if (selectedFolder) {
      list = list.filter((d) => d.folderId === selectedFolder);
    }
    if (selectedTag) {
      list = filterDocumentsByTag(list, selectedTag);
    }
    if (scope === 'favorites') {
      list = list.filter((d) => d.favorite);
    } else if (scope === 'scans') {
      list = list.filter((d) => d.source === 'scanned' || d.kind === 'scan' || d.kind === 'photo');
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          (d.tags && d.tags.some((tg) => tg.toLowerCase().includes(q))) ||
          (d.extractedText && d.extractedText.toLowerCase().includes(q))
      );
    }
    const effectiveSort = scope === 'recent' ? 'recent' : sortBy;
    return sortDocuments(list, effectiveSort, sortDir);
  }, [documents, selectedFolder, selectedTag, scope, search, sortBy, sortDir]);

  const handleCheckDuplicates = () => {
    const groups = findDuplicateGroups(documents);
    setDupResult(groups);
    if (groups.length === 0) {
      onToast(t.documents.noDuplicates, 'info');
    } else {
      onToast(`${groups.length} ${t.documents.duplicatesFound}`, 'info');
    }
  };

  const handleShare = async (doc: DocumentItem) => {
    const blob = await getDocumentBlob(doc.id);
    if (!blob) {
      onToast(t.common.downloadFailed, 'error');
      return;
    }
    const result = await shareFileBlob(blob, doc.name);
    notifyDownloadResult(result, t, onToast);
  };

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        multiple
        onChange={async (e) => {
          const picked = Array.from(e.target.files ?? []);
          e.target.value = '';
          if (picked.length) await onImportFiles(picked, selectedFolder);
        }}
        className="hidden"
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-theme-text">
            {t.documents.title}
          </h2>
          <p className="mt-1 text-sm text-theme-muted">{t.documents.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowNewFolder((v) => !v)}
            className="cutify-tool-interactive flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-theme-border bg-theme-surface px-3.5 py-2 text-xs font-medium text-theme-text hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent"
          >
            {USE_AUTHENTIC_FORMAT_ICONS ? (
              <ToolGlyph kind="folder-new" className="h-4 w-4 shrink-0" />
            ) : (
              <FolderPlus className={`h-3.5 w-3.5 ${iconFgClass('blue')}`} />
            )}
            {t.documents.newFolder}
          </button>
          <button
            type="button"
            onClick={handleCheckDuplicates}
            className="cutify-tool-interactive flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-theme-border bg-theme-surface px-3.5 py-2 text-xs font-medium text-theme-text hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent"
          >
            {USE_AUTHENTIC_FORMAT_ICONS ? (
              <ToolGlyph kind="duplicates" className="h-4 w-4 shrink-0" />
            ) : (
              <CopyCheck className={`h-3.5 w-3.5 ${iconFgClass('purple')}`} />
            )}
            {t.documents.findDuplicates}
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="cutify-tool-interactive flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-theme-accent px-4 py-2 text-xs font-medium text-theme-on-accent hover:bg-theme-accent-hover active:bg-theme-accent-active"
          >
            {USE_AUTHENTIC_FORMAT_ICONS ? (
              <ToolGlyph kind="upload" className="h-4 w-4 shrink-0" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            {t.common.addFiles}
          </button>
        </div>
      </div>

      {/* Create Folder Inline Bar */}
      {showNewFolder && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!newFolderName.trim()) return;
            await onCreateFolder(newFolderName.trim());
            setNewFolderName('');
            setShowNewFolder(false);
          }}
          className="flex flex-wrap items-center gap-2 rounded-2xl border border-theme-border bg-theme-surface p-3 shadow-xs"
        >
          <input
            type="text"
            autoFocus
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder={t.documents.folderNamePlaceholder}
            className="flex-1 min-w-[200px] rounded-xl border border-theme-border bg-theme-soft px-3 py-1.5 text-sm text-theme-text"
          />
          <button
            type="submit"
            className="rounded-xl bg-theme-accent px-4 py-1.5 text-xs font-medium text-theme-on-accent transition-colors hover:bg-theme-accent-hover"
          >
            {t.common.save}
          </button>
          <button
            type="button"
            onClick={() => setShowNewFolder(false)}
            className="rounded-xl border border-theme-border bg-theme-soft px-3 py-1.5 text-xs font-medium text-theme-text transition-colors hover:bg-theme-muted-surface"
          >
            {t.common.cancel}
          </button>
        </form>
      )}

      {/* Duplicate Groups Report */}
      {dupResult && dupResult.length > 0 && (
        <div className="space-y-2 rounded-2xl border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] p-4 text-xs text-[var(--color-warning-text)]">
          <div className="flex items-center justify-between font-medium">
            <span>
              {dupResult.length} {t.documents.duplicatesFound}
            </span>
            <button type="button" onClick={() => setDupResult(null)} className="underline">
              {t.common.close}
            </button>
          </div>
          {dupResult.map((group, idx) => (
            <p key={idx} className="opacity-90">
              {group.map((g) => g.name).join(' · ')} ({formatBytes(group[0].size)})
            </p>
          ))}
        </div>
      )}

      {/* Folders Strip */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedFolder(null)}
          className={`flex items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
            selectedFolder === null
              ? 'border-theme-accent bg-theme-accent text-theme-on-accent shadow-xs'
              : 'border-theme-border bg-theme-surface text-theme-text hover:border-theme-accent'
          }`}
        >
          {t.documents.rootFolder}
        </button>
        {folders.map((f) => (
          <div
            key={f.id}
            className={`flex items-center rounded-xl border text-xs font-medium transition-colors ${
              selectedFolder === f.id
                ? 'border-theme-accent bg-theme-accent text-theme-on-accent shadow-xs'
                : 'border-theme-border bg-theme-surface text-theme-text hover:border-theme-accent'
            }`}
          >
            <button
              type="button"
              onClick={() => setSelectedFolder(f.id)}
              className="flex items-center gap-1.5 px-3 py-1.5"
            >
              {USE_AUTHENTIC_FORMAT_ICONS ? (
                <ToolGlyph kind="documents" className="h-4 w-4 shrink-0" />
              ) : (
                <Folder className={`h-3.5 w-3.5 ${selectedFolder === f.id ? '' : iconFgClass('blue')}`} />
              )}
              {f.name}
            </button>
            <button
              type="button"
              aria-label={`${t.common.delete} ${f.name}`}
              onClick={() => setDeletingFolder(f)}
              className="border-l border-current/20 px-2 py-1.5 opacity-75 hover:opacity-100"
            >
              {USE_AUTHENTIC_FORMAT_ICONS ? (
                <ToolGlyph kind="trash" className="h-3.5 w-3.5" />
              ) : (
                <Trash2 className={`h-3 w-3 ${selectedFolder === f.id ? '' : iconFgClass('rose')}`} />
              )}
            </button>
          </div>
        ))}
      </div>

      {/* Tag Filter Strip */}
      {allTags.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 flex items-center gap-1 text-xs font-medium text-theme-muted">
            {USE_AUTHENTIC_FORMAT_ICONS ? (
              <ToolGlyph kind="tag" className="h-4 w-4 shrink-0" />
            ) : (
              <Tag className={`h-3.5 w-3.5 ${iconFgClass('teal')}`} />
            )}
            {t.documents.tags}:
          </span>
          <button
            type="button"
            onClick={() => setSelectedTag(null)}
            className={`whitespace-nowrap rounded-xl border px-2.5 py-1 text-[11px] font-medium transition-colors ${
              selectedTag === null
                ? 'border-theme-accent bg-theme-accent text-theme-on-accent'
                : 'border-theme-border bg-theme-surface text-theme-text hover:border-theme-accent'
            }`}
          >
            {t.documents.allTags}
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag((prev) => (prev === tag ? null : tag))}
              className={`whitespace-nowrap rounded-xl border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                selectedTag === tag
                  ? 'border-theme-accent bg-theme-accent text-theme-on-accent'
                  : 'border-theme-border bg-theme-surface text-theme-text hover:border-theme-accent'
              }`}
            >
              #{tag}
            </button>
          ))}
        </div>
      )}

      {/* Filters, Search & Sort */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-theme-border bg-theme-surface p-1">
          {([
            { id: 'all', label: t.documents.allDocuments },
            { id: 'recent', label: t.documents.recentFiles },
            { id: 'favorites', label: t.documents.favoritesOnly },
            { id: 'scans', label: t.documents.recentScans },
          ] as const).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setScope(s.id)}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                scope === s.id
                  ? 'bg-theme-accent text-theme-on-accent shadow-xs'
                  : 'text-theme-muted hover:bg-theme-soft hover:text-theme-text'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            {USE_AUTHENTIC_FORMAT_ICONS ? (
              <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2">
                <ToolGlyph kind="search" className="h-4 w-4" />
              </span>
            ) : (
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-theme-muted" />
            )}
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.documents.searchPlaceholder}
              className="w-full rounded-xl border border-theme-border bg-theme-surface py-2 pl-9 pr-3 text-xs text-theme-text"
            />
          </div>
          <select
            aria-label={t.documents.sortBy}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'name' | 'date' | 'size' | 'recent')}
            className="rounded-xl border border-theme-border bg-theme-surface px-2.5 py-2 text-xs text-theme-text"
          >
            <option value="date">{t.documents.sortDate}</option>
            <option value="recent">{t.documents.sortRecent}</option>
            <option value="name">{t.documents.sortName}</option>
            <option value="size">{t.documents.sortSize}</option>
          </select>
          <button
            type="button"
            onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
            aria-label={t.documents.sortBy}
            className="rounded-xl border border-theme-border bg-theme-surface px-2.5 py-2 font-mono text-xs text-theme-text transition-colors hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent"
          >
            {sortDir === 'asc' ? '↑' : '↓'}
          </button>
        </div>
      </div>

      {/* Documents Table */}
      {visibleDocs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-theme-border-strong bg-theme-surface px-6 py-12 text-center text-theme-text">
          {USE_AUTHENTIC_FORMAT_ICONS && (
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-theme-soft/80 ring-1 ring-inset ring-theme-border/60">
              <ToolGlyph kind="documents" className="h-10 w-10" />
            </div>
          )}
          <h3 className="font-display text-base font-semibold text-theme-text">{t.documents.emptyTitle}</h3>
          <p className="mt-1 text-sm text-theme-muted">{t.documents.emptyDesc}</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-theme-border bg-theme-surface shadow-xs">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-theme-border text-xs font-medium text-theme-muted">
                <th className="px-4 py-3">{t.documents.nameCol}</th>
                <th className="px-4 py-3">{t.documents.typeCol}</th>
                <th className="px-4 py-3 text-right">{t.documents.sizeCol}</th>
                <th className="px-4 py-3 text-right">{t.documents.updatedCol}</th>
                <th className="px-4 py-3 text-right">{t.documents.actionsCol}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-theme-border/70">
              {visibleDocs.map((doc) => (
                <tr
                  key={doc.id}
                  className="group bg-theme-surface text-theme-text transition-colors hover:bg-theme-soft focus-within:bg-theme-soft"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(doc)}
                        aria-label={doc.favorite ? t.common.unfavorite : t.common.favorite}
                        className={`transition-colors ${doc.favorite ? iconFgClass('amber') : 'text-theme-muted hover:text-amber-500'}`}
                      >
                        {USE_AUTHENTIC_FORMAT_ICONS && doc.favorite ? (
                          <ToolGlyph kind="star-fav" className="h-4 w-4" />
                        ) : (
                          <Star className={`h-4 w-4 ${doc.favorite ? 'fill-current' : ''}`} />
                        )}
                      </button>
                      <DocumentTypeIcon doc={doc} size="md" chip />
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => onOpenDocument(doc)}
                          className="block truncate max-w-[300px] text-left font-medium text-theme-text hover:text-theme-accent-text"
                        >
                          {doc.name}
                        </button>
                        {doc.tags && doc.tags.length > 0 && (
                          <div className="mt-1 flex flex-wrap gap-1">
                            {doc.tags.map((tg) => (
                              <span
                                key={tg}
                                className="rounded-md border border-theme-border bg-theme-soft px-1.5 py-0.5 text-[10px] font-medium text-theme-muted"
                              >
                                #{tg}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs uppercase text-theme-muted">
                    {doc.kind}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-theme-muted">
                    {formatBytes(doc.size)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-theme-muted">
                    {formatDate(doc.updatedAt, locale)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {folders.length > 0 && (
                        <select
                          aria-label={t.documents.moveToFolder}
                          value={doc.folderId || ''}
                          onChange={(e) => onMoveDocument(doc, e.target.value || null)}
                          className="mr-1 rounded-lg border border-theme-border bg-theme-soft px-1.5 py-1 text-[11px] text-theme-text"
                        >
                          <option value="">{t.documents.noFolder}</option>
                          {folders.map((f) => (
                            <option key={f.id} value={f.id}>
                              {f.name}
                            </option>
                          ))}
                        </select>
                      )}
                      <button
                        type="button"
                        aria-label={`${t.documents.editTags} ${doc.name}`}
                        onClick={() => {
                          setTaggingDoc(doc);
                          setTagInputValue((doc.tags ?? []).join(', '));
                        }}
                        className={`rounded-lg p-1.5 ${iconFgClass('teal')} transition-colors hover:bg-theme-soft`}
                      >
                        {USE_AUTHENTIC_FORMAT_ICONS ? (
                          <ToolGlyph kind="tag" className="h-4 w-4" />
                        ) : (
                          <Tag className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        aria-label={`${t.common.rename} ${doc.name}`}
                        onClick={() => {
                          setRenamingDoc(doc);
                          setRenameValue(doc.name);
                        }}
                        className={`rounded-lg p-1.5 ${iconFgClass('orange')} transition-colors hover:bg-theme-soft`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`${t.common.download} ${doc.name}`}
                        onClick={async () => {
                          const b = await getDocumentBlob(doc.id);
                          if (!b) {
                            onToast(t.common.downloadFailed, 'error');
                            return;
                          }
                          const result = await saveFileBlob(b, doc.name);
                          notifyDownloadResult(result, t, onToast);
                        }}
                        className={`rounded-lg p-1.5 ${iconFgClass('blue')} transition-colors hover:bg-theme-soft`}
                      >
                        {USE_AUTHENTIC_FORMAT_ICONS ? (
                          <ToolGlyph kind="download" className="h-4 w-4" />
                        ) : (
                          <Download className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        aria-label={`${t.common.share} ${doc.name}`}
                        onClick={() => handleShare(doc)}
                        className={`rounded-lg p-1.5 ${iconFgClass('indigo')} transition-colors hover:bg-theme-soft`}
                      >
                        {USE_AUTHENTIC_FORMAT_ICONS ? (
                          <ToolGlyph kind="share" className="h-4 w-4" />
                        ) : (
                          <Share2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        aria-label={`${t.common.delete} ${doc.name}`}
                        onClick={() => setDeletingDoc(doc)}
                        className={`rounded-lg p-1.5 ${iconFgClass('rose')} transition-colors hover:bg-theme-soft`}
                      >
                        {USE_AUTHENTIC_FORMAT_ICONS ? (
                          <ToolGlyph kind="trash" className="h-4 w-4" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Rename Dialog */}
      {renamingDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-theme-overlay p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!renameValue.trim()) return;
              await onRenameDocument(renamingDoc, renameValue.trim());
              setRenamingDoc(null);
            }}
            className="w-full max-w-md rounded-2xl border border-theme-border bg-theme-surface p-6 shadow-xl"
          >
            <h3 className="font-display text-lg font-semibold text-theme-text">{t.documents.renameTitle}</h3>
            <input
              type="text"
              autoFocus
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              className="mt-4 w-full rounded-xl border border-theme-border bg-theme-soft px-3 py-2 text-sm text-theme-text"
            />
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRenamingDoc(null)}
                className="rounded-xl border border-theme-border bg-theme-soft px-4 py-2 text-xs font-medium text-theme-text transition-colors hover:bg-theme-muted-surface"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                className="rounded-xl bg-theme-accent px-4 py-2 text-xs font-medium text-theme-on-accent transition-colors hover:bg-theme-accent-hover"
              >
                {t.common.save}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Tags Dialog */}
      {taggingDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-theme-overlay p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-tags-dialog-title"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setTaggingDoc(null);
          }}
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await onUpdateTags(taggingDoc, parseTagInput(tagInputValue));
              setTaggingDoc(null);
            }}
            className="w-full max-w-md rounded-2xl border border-theme-border bg-theme-surface p-6 shadow-xl"
          >
            <h3 id="edit-tags-dialog-title" className="font-display text-lg font-semibold text-theme-text">
              {t.documents.editTags}
            </h3>
            <p className="mt-1 truncate text-xs text-theme-muted">
              {taggingDoc.name}
            </p>
            <input
              type="text"
              autoFocus
              value={tagInputValue}
              onChange={(e) => setTagInputValue(e.target.value)}
              placeholder={t.documents.tagPlaceholder}
              className="mt-4 w-full rounded-xl border border-theme-border bg-theme-soft px-3 py-2 text-sm text-theme-text"
            />
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setTaggingDoc(null)}
                className="rounded-xl border border-theme-border bg-theme-soft px-4 py-2 text-xs font-medium text-theme-text transition-colors hover:bg-theme-muted-surface"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                className="rounded-xl bg-theme-accent px-4 py-2 text-xs font-medium text-theme-on-accent transition-colors hover:bg-theme-accent-hover"
              >
                {t.common.save}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deletingDoc)}
        title={t.documents.deleteTitle}
        description={t.documents.deleteDesc}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        onConfirm={async () => {
          if (deletingDoc) await onDeleteDocument(deletingDoc.id);
          setDeletingDoc(null);
        }}
        onCancel={() => setDeletingDoc(null)}
      />

      <ConfirmDialog
        open={Boolean(deletingFolder)}
        title={t.documents.deleteFolderTitle}
        description={t.documents.deleteFolderDesc}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        onConfirm={async () => {
          if (deletingFolder) {
            await onDeleteFolder(deletingFolder.id);
            if (selectedFolder === deletingFolder.id) setSelectedFolder(null);
          }
          setDeletingFolder(null);
        }}
        onCancel={() => setDeletingFolder(null)}
      />
    </div>
  );
};
