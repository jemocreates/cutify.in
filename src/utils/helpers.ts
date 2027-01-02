import { DocumentItem } from '../types';

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const exp = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const val = bytes / Math.pow(1024, exp);
  return `${val < 10 && exp > 0 ? val.toFixed(1) : Math.round(val)} ${units[exp]}`;
}

export function formatDate(ts: number, locale = 'en'): string {
  try {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(ts));
  } catch {
    return new Date(ts).toLocaleDateString();
  }
}

export function parsePageRange(input: string, maxPage: number): number[] {
  const cleaned = input.trim();
  if (!cleaned) {
    return Array.from({ length: maxPage }, (_, i) => i + 1);
  }
  const set = new Set<number>();
  const parts = cleaned.split(',');
  for (const raw of parts) {
    const part = raw.trim();
    if (!part) continue;
    if (part.includes('-')) {
      const [aStr, bStr] = part.split('-').map((s) => s.trim());
      const start = Math.max(1, parseInt(aStr, 10));
      const end = Math.min(maxPage, parseInt(bStr, 10));
      if (!Number.isNaN(start) && !Number.isNaN(end) && start <= end) {
        for (let p = start; p <= end; p++) set.add(p);
      }
    } else {
      const n = parseInt(part, 10);
      if (!Number.isNaN(n) && n >= 1 && n <= maxPage) set.add(n);
    }
  }
  return Array.from(set).sort((a, b) => a - b);
}

export function sortDocuments(
  docs: DocumentItem[],
  sortBy: 'name' | 'date' | 'size' | 'recent',
  direction: 'asc' | 'desc' = 'desc'
): DocumentItem[] {
  const factor = direction === 'asc' ? 1 : -1;
  return [...docs].sort((a, b) => {
    if (sortBy === 'name') {
      return a.name.localeCompare(b.name) * factor;
    }
    if (sortBy === 'size') {
      return (a.size - b.size) * factor;
    }
    if (sortBy === 'recent') {
      const ta = a.lastOpenedAt || a.updatedAt || 0;
      const tb = b.lastOpenedAt || b.updatedAt || 0;
      return (ta - tb) * factor;
    }
    return ((a.updatedAt || 0) - (b.updatedAt || 0)) * factor;
  });
}

/**
 * Returns the top `limit` recently opened documents sorted by `lastOpenedAt` descending
 * (newest first), without mutating or deleting any source records.
 * Unopened documents (without `lastOpenedAt`) sort after opened ones by `updatedAt` descending.
 */
export function getRecentHomeDocuments(docs: DocumentItem[], limit = 2): DocumentItem[] {
  if (limit <= 0) return [];
  return [...docs]
    .sort((a, b) => {
      const aOpened = a.lastOpenedAt || 0;
      const bOpened = b.lastOpenedAt || 0;
      if (aOpened !== bOpened) return bOpened - aOpened;
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    })
    .slice(0, limit);
}

export function parseTagInput(raw: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(',')) {
    const clean = part.trim().replace(/\s+/g, ' ').slice(0, 28);
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(clean);
    }
  }
  return out;
}

export function collectAllTags(docs: DocumentItem[]): string[] {
  const map = new Map<string, string>();
  for (const d of docs) {
    for (const tag of d.tags ?? []) {
      const clean = tag.trim();
      if (clean && !map.has(clean.toLowerCase())) {
        map.set(clean.toLowerCase(), clean);
      }
    }
  }
  return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
}

export function filterDocumentsByTag(docs: DocumentItem[], tag: string | null): DocumentItem[] {
  if (!tag) return docs;
  const target = tag.toLowerCase();
  return docs.filter((d) => (d.tags ?? []).some((t) => t.toLowerCase() === target));
}

export function reorderArray<T>(items: T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length ||
    fromIndex === toIndex
  ) {
    return [...items];
  }
  const next = [...items];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function getResolutionMaxDimension(resolution: 'low' | 'medium' | 'high'): number {
  if (resolution === 'low') return 1200; // ~150 DPI A4
  if (resolution === 'high') return 2400; // ~300 DPI A4
  return 1700; // ~200 DPI balanced
}

export function getCompressionPresetValues(
  preset: 'maximum' | 'balanced' | 'high'
): { quality: number; resolution: 'low' | 'medium' | 'high' } {
  if (preset === 'maximum') return { quality: 58, resolution: 'low' };
  if (preset === 'high') return { quality: 94, resolution: 'high' };
  return { quality: 82, resolution: 'medium' };
}

export function estimatePdfExportBytes(
  pageCount: number,
  quality: number,
  resolution: 'low' | 'medium' | 'high'
): number {
  if (pageCount <= 0) return 0;
  const resScale = resolution === 'low' ? 0.55 : resolution === 'high' ? 1.75 : 1.0;
  const qNorm = Math.max(0.4, Math.min(1, quality / 100));
  const qFactor = Math.pow(qNorm, 1.7);
  const perPageBytes = 320 * 1024 * resScale * qFactor;
  return Math.round(pageCount * perPageBytes + 12 * 1024);
}

export function findDuplicateGroups(docs: DocumentItem[]): DocumentItem[][] {
  const map = new Map<string, DocumentItem[]>();
  for (const doc of docs) {
    const key = doc.contentHash || `${doc.name.toLowerCase()}::${doc.size}`;
    const list = map.get(key) ?? [];
    list.push(doc);
    map.set(key, list);
  }
  return Array.from(map.values()).filter((g) => g.length > 1);
}

export async function computeBlobHash(blob: Blob): Promise<string> {
  const buffer = await blob.arrayBuffer();
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic FNV-1a style hash for non-HTTPS test environments
  const bytes = new Uint8Array(buffer);
  let h = 2166136261;
  for (let i = 0; i < bytes.length; i += Math.max(1, Math.floor(bytes.length / 4096))) {
    h ^= bytes[i];
    h = Math.imul(h, 16777619);
  }
  return `${bytes.length}-${(h >>> 0).toString(16)}`;
}

export async function downloadBlob(blob: Blob, fileName: string): Promise<boolean> {
  const { saveFileBlob } = await import('./download');
  const res = await saveFileBlob(blob, fileName);
  return res.ok;
}

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function ensureExtension(name: string, ext: string): string {
  const clean = name.trim() || 'document';
  const dotExt = ext.startsWith('.') ? ext : `.${ext}`;
  return clean.toLowerCase().endsWith(dotExt.toLowerCase()) ? clean : `${clean}${dotExt}`;
}

export function sanitizeFileName(name: string): string {
  return name.replace(/[\\/:*?"<>|]+/g, '_').trim() || 'document';
}
