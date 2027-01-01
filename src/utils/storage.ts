import { openDB, DBSchema, IDBPDatabase } from 'idb';
import {
  AppSettings,
  DocumentItem,
  FolderItem,
  ScanPage,
  ScanSessionMeta,
} from '../types';
import { detectSystemLocale } from '../i18n/translations';

interface CutifyDB extends DBSchema {
  documents: {
    key: string;
    value: DocumentItem;
  };
  documentBlobs: {
    key: string;
    value: Blob;
  };
  folders: {
    key: string;
    value: FolderItem;
  };
  scanSessions: {
    key: string;
    value: ScanSessionMeta;
  };
  scanPages: {
    key: string;
    value: ScanPage;
  };
  scanBlobs: {
    key: string;
    value: Blob;
  };
}

let dbPromise: Promise<IDBPDatabase<CutifyDB>> | null = null;

function getDb(): Promise<IDBPDatabase<CutifyDB>> {
  if (!dbPromise) {
    dbPromise = openDB<CutifyDB>('cutify-db', 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('documents')) {
          db.createObjectStore('documents', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('documentBlobs')) {
          db.createObjectStore('documentBlobs');
        }
        if (!db.objectStoreNames.contains('folders')) {
          db.createObjectStore('folders', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('scanSessions')) {
          db.createObjectStore('scanSessions', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('scanPages')) {
          db.createObjectStore('scanPages', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('scanBlobs')) {
          db.createObjectStore('scanBlobs');
        }
      },
    });
  }
  return dbPromise;
}

const SETTINGS_KEY = 'cutify_settings_v1';

export function loadSettings(): AppSettings {
  const defaults: AppSettings = {
    theme: 'light',
    locale: detectSystemLocale(),
    layoutMode: 'grid',
    defaultPageSize: 'a4',
    defaultQuality: 90,
    defaultFilter: 'document',
  };
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaults;
    return { ...defaults, ...JSON.parse(raw) };
  } catch {
    return defaults;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota issues for lightweight prefs
  }
}

// --- Documents & Folders ---
export async function listDocuments(): Promise<DocumentItem[]> {
  const db = await getDb();
  const docs = await db.getAll('documents');
  return docs.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

export async function saveDocument(doc: DocumentItem, blob?: Blob): Promise<void> {
  const db = await getDb();
  await db.put('documents', doc);
  if (blob) {
    await db.put('documentBlobs', blob, doc.id);
  }
}

export async function getDocument(docId: string): Promise<DocumentItem | undefined> {
  const db = await getDb();
  return db.get('documents', docId);
}

export async function getDocumentBlob(docId: string): Promise<Blob | undefined> {
  const db = await getDb();
  return db.get('documentBlobs', docId);
}

export async function deleteDocument(docId: string): Promise<void> {
  const db = await getDb();
  await db.delete('documents', docId);
  await db.delete('documentBlobs', docId);
}

export async function listFolders(): Promise<FolderItem[]> {
  const db = await getDb();
  const list = await db.getAll('folders');
  return list.sort((a, b) => a.name.localeCompare(b.name));
}

export async function saveFolder(folder: FolderItem): Promise<void> {
  const db = await getDb();
  await db.put('folders', folder);
}

export async function deleteFolder(folderId: string): Promise<void> {
  const db = await getDb();
  const docs = await db.getAll('documents');
  for (const doc of docs) {
    if (doc.folderId === folderId) {
      await db.put('documents', { ...doc, folderId: null });
    }
  }
  await db.delete('folders', folderId);
}

// --- Active Scan Session Recovery Persistence ---
const ACTIVE_SESSION_ID = 'active-scan-session';

export async function saveActiveScanSession(
  meta: Omit<ScanSessionMeta, 'id'>,
  pages: ScanPage[]
): Promise<void> {
  const db = await getDb();
  await db.put('scanSessions', { ...meta, id: ACTIVE_SESSION_ID });
  const tx = db.transaction('scanPages', 'readwrite');
  for (const p of pages) {
    await tx.store.put(p);
  }
  await tx.done;
}

export async function saveScanBlob(key: string, blob: Blob): Promise<void> {
  const db = await getDb();
  await db.put('scanBlobs', blob, key);
}

export async function getScanBlob(key: string): Promise<Blob | undefined> {
  const db = await getDb();
  return db.get('scanBlobs', key);
}

export async function deleteScanPage(page: ScanPage): Promise<void> {
  const db = await getDb();
  await db.delete('scanPages', page.id);
  // Only delete blobs not referenced by duplicates
  const allPages = await db.getAll('scanPages');
  const origStillUsed = allPages.some((p) => p.originalKey === page.originalKey);
  const procStillUsed = allPages.some((p) => p.processedKey === page.processedKey);
  if (!origStillUsed) await db.delete('scanBlobs', page.originalKey);
  if (!procStillUsed) await db.delete('scanBlobs', page.processedKey);
}

export async function loadActiveScanSession(): Promise<{
  meta: ScanSessionMeta;
  pages: ScanPage[];
} | null> {
  const db = await getDb();
  const meta = await db.get('scanSessions', ACTIVE_SESSION_ID);
  if (!meta || meta.pageIds.length === 0) return null;
  const pages: ScanPage[] = [];
  for (const id of meta.pageIds) {
    const page = await db.get('scanPages', id);
    if (page) pages.push(page);
  }
  if (pages.length === 0) return null;
  pages.sort((a, b) => a.order - b.order);
  return { meta, pages };
}

export async function clearActiveScanSession(): Promise<void> {
  const db = await getDb();
  await db.delete('scanSessions', ACTIVE_SESSION_ID);
  await db.clear('scanPages');
  await db.clear('scanBlobs');
}

export async function estimateStorageUsage(): Promise<{ usageBytes: number; documentCount: number }> {
  const docs = await listDocuments();
  let sum = docs.reduce((acc, d) => acc + (d.size || 0), 0);
  if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
    try {
      const est = await navigator.storage.estimate();
      if (est.usage && est.usage > sum) sum = est.usage;
    } catch {
      // Ignore
    }
  }
  return { usageBytes: sum, documentCount: docs.length };
}

export async function clearAllLocalData(): Promise<void> {
  const db = await getDb();
  await db.clear('documents');
  await db.clear('documentBlobs');
  await db.clear('folders');
  await db.clear('scanSessions');
  await db.clear('scanPages');
  await db.clear('scanBlobs');
}
