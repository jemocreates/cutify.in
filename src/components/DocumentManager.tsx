import React, { useMemo, useRef, useState } from 'react';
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
  downloadBlob,
  filterDocumentsByTag,
  findDuplicateGroups,
  formatBytes,
  formatDate,
  parseTagInput,
  sortDocuments,
} from '../utils/helpers';
import { getDocumentBlob } from '../utils/storage';
import { ConfirmDialog } from './ConfirmDialog';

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
}) => {
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [scope, setScope] = useState<'all' | 'recent' | 'favorites' | 'scans'>('all');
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
    if (!blob) return;
    const file = new File([blob], doc.name, { type: doc.mimeType });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ title: doc.name, files: [file] });
        return;
      } catch {
        // User cancelled or unsupported
      }
    }
    downloadBlob(blob, doc.name);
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
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#17191C] dark:text-[#F0F1F2]">
            {t.documents.title}
          </h2>
          <p className="mt-1 text-sm text-[#575C63] dark:text-[#A4ABB5]">{t.documents.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowNewFolder((v) => !v)}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#262B32] bg-[#16191D] px-3.5 py-2 text-xs font-medium text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white"
          >
            <FolderPlus className="h-3.5 w-3.5" />
            {t.documents.newFolder}
          </button>
          <button
            type="button"
            onClick={handleCheckDuplicates}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#262B32] bg-[#16191D] px-3.5 py-2 text-xs font-medium text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white"
          >
            <CopyCheck className="h-3.5 w-3.5" />
            {t.documents.findDuplicates}
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#262B32] bg-[#16191D] px-4 py-2 text-xs font-medium text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white"
          >
            <Upload className="h-3.5 w-3.5" />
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
          className="flex flex-wrap items-center gap-2 rounded-xl border border-[#E4E4E0] bg-white p-3 dark:border-[#24282E] dark:bg-[#16191D]"
        >
          <input
            type="text"
            autoFocus
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder={t.documents.folderNamePlaceholder}
            className="flex-1 min-w-[200px] rounded-lg border border-[#DCDCD7] bg-[#F7F7F5] px-3 py-1.5 text-sm dark:border-[#323840] dark:bg-[#111315] dark:text-[#F0F1F2]"
          />
          <button
            type="submit"
            className="rounded-lg border border-[#262B32] bg-[#16191D] px-4 py-1.5 text-xs font-medium text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white"
          >
            {t.common.save}
          </button>
          <button
            type="button"
            onClick={() => setShowNewFolder(false)}
            className="rounded-lg border border-[#262B32] bg-[#16191D] px-3 py-1.5 text-xs font-medium text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white"
          >
            {t.common.cancel}
          </button>
        </form>
      )}

      {/* Duplicate Groups Report */}
      {dupResult && dupResult.length > 0 && (
        <div className="space-y-2 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs dark:border-amber-800 dark:bg-amber-950/40">
          <div className="flex items-center justify-between font-medium text-amber-950 dark:text-amber-200">
            <span>
              {dupResult.length} {t.documents.duplicatesFound}
            </span>
            <button type="button" onClick={() => setDupResult(null)} className="underline">
              {t.common.close}
            </button>
          </div>
          {dupResult.map((group, idx) => (
            <p key={idx} className="text-amber-900 dark:text-amber-300">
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
          className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white ${
            selectedFolder === null
              ? 'border-white/50 bg-[#2A3038] text-white'
              : 'border-[#262B32] bg-[#16191D] text-[#A4ABB5]'
          }`}
        >
          {t.documents.rootFolder}
        </button>
        {folders.map((f) => (
          <div
            key={f.id}
            className={`flex items-center rounded-lg border text-xs font-medium transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-within:border-[#C83226] focus-within:bg-[#C83226] focus-within:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white ${
              selectedFolder === f.id
                ? 'border-white/50 bg-[#2A3038] text-white'
                : 'border-[#262B32] bg-[#16191D] text-[#A4ABB5]'
            }`}
          >
            <button
              type="button"
              onClick={() => setSelectedFolder(f.id)}
              className="flex items-center gap-1.5 px-3 py-1.5"
            >
              <Folder className="h-3.5 w-3.5" />
              {f.name}
            </button>
            <button
              type="button"
              aria-label={`${t.common.delete} ${f.name}`}
              onClick={() => setDeletingFolder(f)}
              className="border-l border-current/20 px-2 py-1.5 opacity-75 hover:opacity-100"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>

      {/* Tag Filter Strip */}
      {allTags.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 flex items-center gap-1 text-xs font-medium text-[#6B717A] dark:text-[#9CA3AF]">
            <Tag className="h-3.5 w-3.5" />
            {t.documents.tags}:
          </span>
          <button
            type="button"
            onClick={() => setSelectedTag(null)}
            className={`whitespace-nowrap rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white ${
              selectedTag === null
                ? 'border-white/50 bg-[#2A3038] text-white'
                : 'border-[#262B32] bg-[#16191D] text-[#A4ABB5]'
            }`}
          >
            {t.documents.allTags}
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag((prev) => (prev === tag ? null : tag))}
              className={`whitespace-nowrap rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white ${
                selectedTag === tag
                  ? 'border-white/50 bg-[#2A3038] text-white'
                  : 'border-[#262B32] bg-[#16191D] text-[#A4ABB5]'
              }`}
            >
              #{tag}
            </button>
          ))}
        </div>
      )}

      {/* Filters, Search & Sort */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#262B32] bg-[#111315] p-1">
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
              className={`whitespace-nowrap rounded-md border px-3 py-1.5 text-xs font-medium transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white ${
                scope === s.id
                  ? 'border-white/40 bg-[#262B32] text-white'
                  : 'border-transparent bg-[#16191D] text-[#A4ABB5]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B717A]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.documents.searchPlaceholder}
              className="w-full rounded-lg border border-[#DCDCD7] bg-white py-2 pl-9 pr-3 text-xs dark:border-[#2E343C] dark:bg-[#16191D] dark:text-[#F0F1F2]"
            />
          </div>
          <select
            aria-label={t.documents.sortBy}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'name' | 'date' | 'size' | 'recent')}
            className="rounded-lg border border-[#DCDCD7] bg-white px-2.5 py-2 text-xs dark:border-[#2E343C] dark:bg-[#16191D] dark:text-[#F0F1F2]"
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
            className="rounded-lg border border-[#262B32] bg-[#16191D] px-2.5 py-2 font-mono text-xs text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white"
          >
            {sortDir === 'asc' ? '↑' : '↓'}
          </button>
        </div>
      </div>

      {/* Documents Table */}
      {visibleDocs.length === 0 ? (
        <div className="rounded-xl border border-[#262B32] bg-[#16191D] px-6 py-12 text-center text-[#F0F1F2]">
          <h3 className="font-display text-base font-semibold text-white">{t.documents.emptyTitle}</h3>
          <p className="mt-1 text-sm text-[#A4ABB5]">{t.documents.emptyDesc}</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#262B32] bg-[#16191D]">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#262B32] text-xs font-medium text-[#9CA3AF]">
                <th className="px-4 py-3">{t.documents.nameCol}</th>
                <th className="px-4 py-3">{t.documents.typeCol}</th>
                <th className="px-4 py-3 text-right">{t.documents.sizeCol}</th>
                <th className="px-4 py-3 text-right">{t.documents.updatedCol}</th>
                <th className="px-4 py-3 text-right">{t.documents.actionsCol}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#24282E]">
              {visibleDocs.map((doc) => (
                <tr
                  key={doc.id}
                  className="group bg-[#16191D] text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:bg-[#C83226] focus-within:bg-[#C83226] active:bg-[#C83226]"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(doc)}
                        aria-label={doc.favorite ? t.common.unfavorite : t.common.favorite}
                        className="text-[#8E949E] transition-colors duration-[280ms] ease-out hover:text-amber-300 group-hover:text-white/90"
                      >
                        <Star className={`h-4 w-4 ${doc.favorite ? 'fill-amber-400 text-amber-400 group-hover:fill-white group-hover:text-white' : ''}`} />
                      </button>
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => onOpenDocument(doc)}
                          className="block truncate max-w-[300px] text-left font-medium text-white"
                        >
                          {doc.name}
                        </button>
                        {doc.tags && doc.tags.length > 0 && (
                          <div className="mt-1 flex flex-wrap gap-1">
                            {doc.tags.map((tg) => (
                              <span
                                key={tg}
                                className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-medium text-[#D1D5DB] group-hover:bg-white/20 group-hover:text-white"
                              >
                                #{tg}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs uppercase text-[#A4ABB5] transition-colors duration-[280ms] ease-out group-hover:text-white/90">
                    {doc.kind}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-[#A4ABB5] transition-colors duration-[280ms] ease-out group-hover:text-white/90">
                    {formatBytes(doc.size)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-[#A4ABB5] transition-colors duration-[280ms] ease-out group-hover:text-white/90">
                    {formatDate(doc.updatedAt, locale)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {folders.length > 0 && (
                        <select
                          aria-label={t.documents.moveToFolder}
                          value={doc.folderId || ''}
                          onChange={(e) => onMoveDocument(doc, e.target.value || null)}
                          className="mr-1 rounded border border-[#343A43] bg-[#22262C] px-1.5 py-1 text-[11px] text-[#F0F1F2]"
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
                        className="rounded p-1.5 text-[#A4ABB5] transition-colors duration-[280ms] ease-out hover:bg-white/20 hover:text-white group-hover:text-white/90"
                      >
                        <Tag className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`${t.common.rename} ${doc.name}`}
                        onClick={() => {
                          setRenamingDoc(doc);
                          setRenameValue(doc.name);
                        }}
                        className="rounded p-1.5 text-[#A4ABB5] transition-colors duration-[280ms] ease-out hover:bg-white/20 hover:text-white group-hover:text-white/90"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`${t.common.download} ${doc.name}`}
                        onClick={async () => {
                          const b = await getDocumentBlob(doc.id);
                          if (b) downloadBlob(b, doc.name);
                        }}
                        className="rounded p-1.5 text-[#A4ABB5] transition-colors duration-[280ms] ease-out hover:bg-white/20 hover:text-white group-hover:text-white/90"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`${t.common.share} ${doc.name}`}
                        onClick={() => handleShare(doc)}
                        className="rounded p-1.5 text-[#A4ABB5] transition-colors duration-[280ms] ease-out hover:bg-white/20 hover:text-white group-hover:text-white/90"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`${t.common.delete} ${doc.name}`}
                        onClick={() => setDeletingDoc(doc)}
                        className="rounded p-1.5 text-[#FF8A80] transition-colors duration-[280ms] ease-out hover:bg-white/20 hover:text-white group-hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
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
            className="w-full max-w-md rounded-xl border border-[#E4E4E0] bg-white p-6 shadow-xl dark:border-[#2C3138] dark:bg-[#181B1F]"
          >
            <h3 className="font-display text-lg font-semibold">{t.documents.renameTitle}</h3>
            <input
              type="text"
              autoFocus
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              className="mt-4 w-full rounded-lg border border-[#DCDCD7] bg-[#F7F7F5] px-3 py-2 text-sm dark:border-[#323840] dark:bg-[#111315] dark:text-[#F0F1F2]"
            />
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRenamingDoc(null)}
                className="rounded-lg border border-[#262B32] bg-[#16191D] px-4 py-2 text-xs font-medium text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                className="rounded-lg border border-[#262B32] bg-[#16191D] px-4 py-2 text-xs font-medium text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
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
            className="w-full max-w-md rounded-xl border border-[#E4E4E0] bg-white p-6 shadow-xl dark:border-[#2C3138] dark:bg-[#181B1F]"
          >
            <h3 id="edit-tags-dialog-title" className="font-display text-lg font-semibold">
              {t.documents.editTags}
            </h3>
            <p className="mt-1 truncate text-xs text-[#6B7078] dark:text-[#9CA3AF]">
              {taggingDoc.name}
            </p>
            <input
              type="text"
              autoFocus
              value={tagInputValue}
              onChange={(e) => setTagInputValue(e.target.value)}
              placeholder={t.documents.tagPlaceholder}
              className="mt-4 w-full rounded-lg border border-[#DCDCD7] bg-[#F7F7F5] px-3 py-2 text-sm dark:border-[#323840] dark:bg-[#111315] dark:text-[#F0F1F2]"
            />
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setTaggingDoc(null)}
                className="rounded-lg border border-[#262B32] bg-[#16191D] px-4 py-2 text-xs font-medium text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                className="rounded-lg border border-[#262B32] bg-[#16191D] px-4 py-2 text-xs font-medium text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white"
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
