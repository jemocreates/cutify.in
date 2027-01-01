import { Capacitor, registerPlugin } from '@capacitor/core';
import type { PluginListenerHandle } from '@capacitor/core';

export const SUPPORTED_OPEN_WITH_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const SUPPORTED_OPEN_WITH_EXTENSIONS = [
  '.pdf',
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
] as const;

export type OpenWithTarget = 'pdf-viewer' | 'image-editor' | 'unsupported';

export interface IncomingNativeFilePayload {
  uri: string;
  name?: string;
  mimeType?: string;
  dataBase64: string;
  size?: number;
  intentId?: string;
}

export interface ParsedIncomingFile {
  uri: string;
  name: string;
  mimeType: string;
  target: Exclude<OpenWithTarget, 'unsupported'>;
  blob: Blob;
  dedupeKey: string;
}

export interface OpenWithPlugin {
  getPendingFile(): Promise<{ file?: IncomingNativeFilePayload | null }>;
  clearPendingFile(): Promise<void>;
  addListener(
    eventName: 'fileOpened',
    listenerFunc: (file: IncomingNativeFilePayload) => void
  ): Promise<PluginListenerHandle>;
}

const MIME_TO_TARGET: Record<string, Exclude<OpenWithTarget, 'unsupported'>> = {
  'application/pdf': 'pdf-viewer',
  'application/x-pdf': 'pdf-viewer',
  'image/jpeg': 'image-editor',
  'image/jpg': 'image-editor',
  'image/pjpeg': 'image-editor',
  'image/png': 'image-editor',
  'image/webp': 'image-editor',
};

const EXT_TO_MIME: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

const MIME_TO_EXT: Record<string, string> = {
  'application/pdf': '.pdf',
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const DUPLICATE_WINDOW_MS = 2000;

function extractExtension(fileName?: string): string {
  if (!fileName) return '';
  const clean = fileName.split('?')[0].split('#')[0].trim().toLowerCase();
  const idx = clean.lastIndexOf('.');
  return idx >= 0 ? clean.slice(idx) : '';
}

function normalizeMimeType(mimeType?: string): string {
  if (!mimeType) return '';
  return mimeType.split(';')[0].trim().toLowerCase();
}

export function sanitizeIncomingFileName(rawName: string | undefined, mimeType: string): string {
  const fallbackExt = MIME_TO_EXT[mimeType] ?? '';
  const base = (rawName ?? '')
    .replace(/[/\\:*?"<>|\x00-\x1f]/g, '_')
    .trim();
  if (!base) {
    return `document${fallbackExt}`;
  }
  const ext = extractExtension(base);
  if (ext && EXT_TO_MIME[ext]) {
    return base;
  }
  return fallbackExt ? `${base}${fallbackExt}` : base;
}

/**
 * Resolves the canonical MIME type and Cutify target screen for an incoming file.
 * Strictly allows only formats Cutify can genuinely open (PDF, JPG/JPEG, PNG, WEBP).
 */
export function resolveIncomingFile(
  fileName?: string,
  mimeType?: string
): { target: OpenWithTarget; mimeType: string } {
  const normalizedMime = normalizeMimeType(mimeType);
  const directTarget = MIME_TO_TARGET[normalizedMime];
  if (directTarget) {
    const canonicalMime =
      normalizedMime === 'application/x-pdf'
        ? 'application/pdf'
        : normalizedMime === 'image/jpg' || normalizedMime === 'image/pjpeg'
          ? 'image/jpeg'
          : normalizedMime;
    return { target: directTarget, mimeType: canonicalMime };
  }

  // Fallback to extension only when MIME is absent or generic (e.g. content providers sending octet-stream)
  if (!normalizedMime || normalizedMime === 'application/octet-stream' || normalizedMime === '*/*') {
    const ext = extractExtension(fileName);
    const inferredMime = EXT_TO_MIME[ext];
    if (inferredMime) {
      return { target: MIME_TO_TARGET[inferredMime], mimeType: inferredMime };
    }
  }

  return { target: 'unsupported', mimeType: normalizedMime || 'application/octet-stream' };
}

export function base64ToBlob(base64Input: string, mimeType: string): Blob {
  const commaIdx = base64Input.indexOf(',');
  const cleaned = (commaIdx >= 0 && base64Input.slice(0, commaIdx).includes('base64')
    ? base64Input.slice(commaIdx + 1)
    : base64Input
  ).replace(/\s+/g, '');

  if (!cleaned) {
    throw new Error('EMPTY_FILE_PAYLOAD');
  }

  const binary = atob(cleaned);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

export function shouldSkipDuplicateOpen(
  key: string,
  lastKey: string | null,
  lastTimestamp: number,
  now: number,
  windowMs: number = DUPLICATE_WINDOW_MS
): boolean {
  return Boolean(key && lastKey === key && now - lastTimestamp < windowMs);
}

export function parseIncomingNativeFile(
  payload: IncomingNativeFilePayload
): { ok: true; file: ParsedIncomingFile } | { ok: false; reason: 'invalid' | 'unsupported' } {
  if (!payload || typeof payload.uri !== 'string' || !payload.uri.trim()) {
    return { ok: false, reason: 'invalid' };
  }
  if (typeof payload.dataBase64 !== 'string' || !payload.dataBase64.trim()) {
    return { ok: false, reason: 'invalid' };
  }

  const resolved = resolveIncomingFile(payload.name, payload.mimeType);
  if (resolved.target === 'unsupported') {
    return { ok: false, reason: 'unsupported' };
  }

  let blob: Blob;
  try {
    blob = base64ToBlob(payload.dataBase64, resolved.mimeType);
  } catch {
    return { ok: false, reason: 'invalid' };
  }

  if (blob.size === 0) {
    return { ok: false, reason: 'invalid' };
  }

  const safeName = sanitizeIncomingFileName(payload.name, resolved.mimeType);
  const dedupeKey = payload.intentId?.trim() || `${payload.uri}::${safeName}::${blob.size}`;

  return {
    ok: true,
    file: {
      uri: payload.uri,
      name: safeName,
      mimeType: resolved.mimeType,
      target: resolved.target,
      blob,
      dedupeKey,
    },
  };
}

let cachedPlugin: OpenWithPlugin | null = null;

function getOpenWithPlugin(): OpenWithPlugin | null {
  try {
    if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') {
      return null;
    }
    if (!Capacitor.isPluginAvailable('OpenWith')) {
      return null;
    }
    if (!cachedPlugin) {
      cachedPlugin = registerPlugin<OpenWithPlugin>('OpenWith');
    }
    return cachedPlugin;
  } catch {
    return null;
  }
}

export interface OpenWithCallbacks {
  onFile: (file: ParsedIncomingFile) => void | Promise<void>;
  onError: (reason: 'invalid' | 'unsupported') => void;
}

/**
 * Subscribes to Android native Open With intents (both cold launch and warm onNewIntent).
 * Safely no-ops on web/PWA or when the native OpenWith plugin is not installed.
 */
export function subscribeToOpenWithFiles(callbacks: OpenWithCallbacks): () => void {
  const plugin = getOpenWithPlugin();
  if (!plugin) {
    return () => {};
  }

  let active = true;
  let listenerHandle: PluginListenerHandle | null = null;
  let lastKey: string | null = null;
  let lastAt = 0;

  const handlePayload = async (payload: IncomingNativeFilePayload | null | undefined) => {
    if (!active || !payload) return;
    const parsed = parseIncomingNativeFile(payload);
    if (!parsed.ok) {
      callbacks.onError(parsed.reason);
      return;
    }
    const now = Date.now();
    if (shouldSkipDuplicateOpen(parsed.file.dedupeKey, lastKey, lastAt, now)) {
      return;
    }
    lastKey = parsed.file.dedupeKey;
    lastAt = now;
    await callbacks.onFile(parsed.file);
  };

  // Register listener for warm launches (onNewIntent)
  plugin
    .addListener('fileOpened', (payload) => {
      void handlePayload(payload);
    })
    .then((handle) => {
      if (!active) {
        void handle.remove();
      } else {
        listenerHandle = handle;
      }
    })
    .catch(() => {});

  // Check for pending file from cold launch (onCreate)
  plugin
    .getPendingFile()
    .then(async (res) => {
      if (!active || !res?.file) return;
      await plugin.clearPendingFile().catch(() => {});
      await handlePayload(res.file);
    })
    .catch(() => {});

  return () => {
    active = false;
    if (listenerHandle) {
      void listenerHandle.remove();
    }
  };
}
