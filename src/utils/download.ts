import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import type { TranslationStrings } from '../i18n/translations';

export type DownloadMethod = 'native-saved' | 'native-shared' | 'web' | 'cancelled' | 'error';

export interface DownloadResult {
  ok: boolean;
  method: DownloadMethod;
  fileName: string;
  location?: string;
  uri?: string;
  error?: string;
}

export interface SaveFileOptions {
  /** Subfolder created inside Android public Documents directory. Defaults to "Cutify". */
  directoryName?: string;
  /** Optional title for the Android share sheet fallback/dialog. */
  dialogTitle?: string;
  /** If true, opens the native share sheet directly after writing to Cache instead of saving silently to Documents. */
  preferShare?: boolean;
}

export interface DownloadPlatformDeps {
  isNative: () => boolean;
  getPlatform: () => string;
  checkPermissions: () => Promise<{ publicStorage?: string }>;
  requestPermissions: () => Promise<{ publicStorage?: string }>;
  writeFile: (options: {
    path: string;
    data: string;
    directory: Directory;
    recursive?: boolean;
  }) => Promise<{ uri?: string }>;
  stat?: (options: { path: string; directory: Directory }) => Promise<unknown>;
  getUri: (options: { path: string; directory: Directory }) => Promise<{ uri: string }>;
  share: (options: {
    title?: string;
    text?: string;
    files?: string[];
    dialogTitle?: string;
  }) => Promise<unknown>;
  canWebShareFiles: (files: File[]) => boolean;
  webShare: (data: { title?: string; files?: File[] }) => Promise<void>;
  webDownload: (blob: Blob, fileName: string) => void;
}

const MIME_BY_EXT: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.bmp': 'image/bmp',
  '.tif': 'image/tiff',
  '.tiff': 'image/tiff',
  '.zip': 'application/zip',
  '.txt': 'text/plain',
  '.csv': 'text/csv',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.md': 'text/markdown',
  '.html': 'text/html',
  '.json': 'application/json',
  '.pkvault': 'application/octet-stream',
};

const EXT_BY_MIME: Record<string, string> = {
  'application/pdf': '.pdf',
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/bmp': '.bmp',
  'image/tiff': '.tiff',
  'application/zip': '.zip',
  'text/plain': '.txt',
  'text/csv': '.csv',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': '.pptx',
  'text/markdown': '.md',
  'text/html': '.html',
  'application/json': '.json',
};

function getLowerExtension(fileName: string): string {
  const idx = fileName.lastIndexOf('.');
  if (idx <= 0 || idx === fileName.length - 1) return '';
  return fileName.slice(idx).toLowerCase();
}

export function resolveMimeType(fileName: string, blobType?: string): string {
  const cleanBlobType = (blobType || '').trim().split(';')[0].toLowerCase();
  const ext = getLowerExtension(fileName);
  const extMime = ext ? MIME_BY_EXT[ext] : undefined;

  if (cleanBlobType && cleanBlobType !== 'application/octet-stream') {
    return cleanBlobType;
  }
  return extMime || cleanBlobType || 'application/octet-stream';
}

export function sanitizeDownloadFileName(rawName: string, mimeType?: string): string {
  const replaced = (rawName || '')
    .replace(/[\\/:*?"<>|\x00-\x1f]+/g, '_')
    .replace(/\.{2,}/g, '.')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[.\s]+/, '')
    .replace(/[.\s]+$/, '');

  let base = replaced || 'document';
  const ext = getLowerExtension(base);

  if (ext) {
    const stem = base.slice(0, -ext.length).slice(0, 180).trim().replace(/[.\s]+$/, '') || 'document';
    base = `${stem}${ext}`;
    return base;
  }

  const normalizedMime = (mimeType || '').trim().split(';')[0].toLowerCase();
  const inferredExt = EXT_BY_MIME[normalizedMime] || '';
  return `${base.slice(0, 180)}${inferredExt}`;
}

export function bytesToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000; // 32 KB chunks avoid call-stack limits on large PDFs/images
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    let segment = '';
    for (let j = 0; j < chunk.length; j++) {
      segment += String.fromCharCode(chunk[j]);
    }
    binary += segment;
  }
  return btoa(binary);
}

export async function blobToBase64(blob: Blob): Promise<string> {
  if (typeof FileReader !== 'undefined') {
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') resolve(reader.result);
          else reject(new Error('FileReader produced non-string result'));
        };
        reader.onerror = () => reject(reader.error || new Error('FileReader failed'));
        reader.readAsDataURL(blob);
      });
      const marker = dataUrl.indexOf(';base64,');
      if (marker !== -1) {
        return dataUrl.slice(marker + 8);
      }
    } catch {
      // Fall through to arrayBuffer conversion
    }
  }
  const buffer = await blob.arrayBuffer();
  return bytesToBase64(new Uint8Array(buffer));
}

function isShareCancelled(err: unknown): boolean {
  const name = err && typeof err === 'object' && 'name' in err ? String((err as { name?: unknown }).name) : '';
  const msg =
    err instanceof Error
      ? err.message
      : err && typeof err === 'object' && 'message' in err
        ? String((err as { message?: unknown }).message)
        : String(err ?? '');
  return /abort|cancel|dismiss/i.test(`${name} ${msg}`);
}

function triggerWebAnchorDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    if (a.parentNode) a.parentNode.removeChild(a);
  }, 0);
  setTimeout(() => URL.revokeObjectURL(url), 2500);
}

const defaultDeps: DownloadPlatformDeps = {
  isNative: () => {
    try {
      return Capacitor.isNativePlatform();
    } catch {
      return false;
    }
  },
  getPlatform: () => {
    try {
      return Capacitor.getPlatform();
    } catch {
      return 'web';
    }
  },
  checkPermissions: () => Filesystem.checkPermissions(),
  requestPermissions: () => Filesystem.requestPermissions(),
  writeFile: (options) => Filesystem.writeFile(options),
  stat: (options) => Filesystem.stat(options),
  getUri: (options) => Filesystem.getUri(options),
  share: (options) => Share.share(options),
  canWebShareFiles: (files) =>
    typeof navigator !== 'undefined' &&
    typeof navigator.canShare === 'function' &&
    typeof navigator.share === 'function' &&
    navigator.canShare({ files }),
  webShare: (data) => navigator.share(data),
  webDownload: triggerWebAnchorDownload,
};

/**
 * Generates a collision-free filename inside Android Documents/<dirName>/ using stat().
 * Falls back to the original safeName if stat() is unavailable or the file does not exist.
 */
export async function resolveUniqueNativeFileName(
  dirName: string,
  safeName: string,
  deps: Pick<DownloadPlatformDeps, 'stat'>
): Promise<string> {
  if (!deps.stat) return safeName;

  const exists = async (candidate: string): Promise<boolean> => {
    try {
      await deps.stat!({
        path: `${dirName}/${candidate}`,
        directory: Directory.Documents,
      });
      return true;
    } catch {
      return false;
    }
  };

  if (!(await exists(safeName))) {
    return safeName;
  }

  const dotIdx = safeName.lastIndexOf('.');
  const hasExt = dotIdx > 0 && dotIdx < safeName.length - 1;
  const stem = hasExt ? safeName.slice(0, dotIdx) : safeName;
  const ext = hasExt ? safeName.slice(dotIdx) : '';

  for (let i = 1; i <= 99; i++) {
    const candidate = `${stem} (${i})${ext}`;
    if (!(await exists(candidate))) {
      return candidate;
    }
  }

  const stamp = Date.now().toString(36);
  return `${stem}-${stamp}${ext}`;
}

async function writeToCacheAndShare(
  base64Data: string,
  safeName: string,
  dialogTitle: string,
  deps: DownloadPlatformDeps
): Promise<DownloadResult> {
  const cachePath = safeName;
  const written = await deps.writeFile({
    path: cachePath,
    data: base64Data,
    directory: Directory.Cache,
    recursive: true,
  });
  let uri = written?.uri;
  if (!uri) {
    const lookedUp = await deps.getUri({ path: cachePath, directory: Directory.Cache });
    uri = lookedUp.uri;
  }
  try {
    await deps.share({
      title: safeName,
      files: [uri],
      dialogTitle,
    });
    return {
      ok: true,
      method: 'native-shared',
      fileName: safeName,
      location: safeName,
      uri,
    };
  } catch (shareErr) {
    if (isShareCancelled(shareErr)) {
      return {
        ok: false,
        method: 'cancelled',
        fileName: safeName,
        uri,
      };
    }
    throw shareErr;
  }
}

export async function saveFileBlob(
  blob: Blob,
  fileName: string,
  options: SaveFileOptions = {},
  deps: DownloadPlatformDeps = defaultDeps
): Promise<DownloadResult> {
  if (!blob) {
    return {
      ok: false,
      method: 'error',
      fileName: fileName || 'document',
      error: 'No file data available',
    };
  }

  const mimeType = resolveMimeType(fileName, blob.type);
  const safeName = sanitizeDownloadFileName(fileName, mimeType);
  const normalizedBlob = blob.type === mimeType ? blob : new Blob([blob], { type: mimeType });
  const dirName = (options.directoryName || 'Cutify').replace(/[\\/:*?"<>|]+/g, '_').trim() || 'Cutify';
  const dialogTitle = options.dialogTitle || safeName;

  if (deps.isNative()) {
    try {
      const base64Data = await blobToBase64(normalizedBlob);

      if (options.preferShare) {
        return await writeToCacheAndShare(base64Data, safeName, dialogTitle, deps);
      }

      // Check/request storage permission gracefully on Android without blocking Android 11+ scoped storage writes
      if (deps.getPlatform() === 'android') {
        try {
          const perm = await deps.checkPermissions();
          if (perm.publicStorage === 'prompt' || perm.publicStorage === 'prompt-with-rationale') {
            await deps.requestPermissions();
          }
        } catch {
          // On Android 11+ (API 30+), app-created files in Documents do not require legacy storage permission
        }
      }

      const uniqueName = await resolveUniqueNativeFileName(dirName, safeName, deps);
      const publicPath = `${dirName}/${uniqueName}`;
      try {
        const res = await deps.writeFile({
          path: publicPath,
          data: base64Data,
          directory: Directory.Documents,
          recursive: true,
        });
        return {
          ok: true,
          method: 'native-saved',
          fileName: uniqueName,
          location: `Documents/${publicPath}`,
          uri: res?.uri,
        };
      } catch {
        // Fallback for Android 10 scoped-storage restrictions or external file conflicts:
        // write to app Cache and open the native Share sheet so user can save/open immediately.
        return await writeToCacheAndShare(base64Data, uniqueName, dialogTitle, deps);
      }
    } catch (err) {
      return {
        ok: false,
        method: 'error',
        fileName: safeName,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }

  try {
    deps.webDownload(normalizedBlob, safeName);
    return {
      ok: true,
      method: 'web',
      fileName: safeName,
    };
  } catch (err) {
    return {
      ok: false,
      method: 'error',
      fileName: safeName,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function shareFileBlob(
  blob: Blob,
  fileName: string,
  options: SaveFileOptions = {},
  deps: DownloadPlatformDeps = defaultDeps
): Promise<DownloadResult> {
  if (!blob) {
    return {
      ok: false,
      method: 'error',
      fileName: fileName || 'document',
      error: 'No file data available',
    };
  }

  const mimeType = resolveMimeType(fileName, blob.type);
  const safeName = sanitizeDownloadFileName(fileName, mimeType);
  const normalizedBlob = blob.type === mimeType ? blob : new Blob([blob], { type: mimeType });

  if (deps.isNative()) {
    return saveFileBlob(normalizedBlob, safeName, { ...options, preferShare: true }, deps);
  }

  try {
    const file = new File([normalizedBlob], safeName, { type: mimeType });
    if (deps.canWebShareFiles([file])) {
      await deps.webShare({ title: safeName, files: [file] });
      return {
        ok: true,
        method: 'native-shared',
        fileName: safeName,
      };
    }
  } catch (err) {
    if (isShareCancelled(err)) {
      return { ok: false, method: 'cancelled', fileName: safeName };
    }
    // Fall through to browser download if Web Share rejects
  }

  return saveFileBlob(normalizedBlob, safeName, options, deps);
}

export function notifyDownloadResult(
  result: DownloadResult,
  t: TranslationStrings,
  onToast: (msg: string, tone?: 'info' | 'success' | 'error') => void
): void {
  if (result.method === 'cancelled') return;
  if (!result.ok) {
    onToast(t.common.downloadFailed, 'error');
    return;
  }
  if (result.method === 'native-saved') {
    onToast(`${t.common.savedToLocation} ${result.location || result.fileName}`, 'success');
  } else if (result.method === 'native-shared') {
    onToast(`${t.common.sharedFile} ${result.fileName}`, 'success');
  } else {
    onToast(`${t.common.downloaded}: ${result.fileName}`, 'success');
  }
}
