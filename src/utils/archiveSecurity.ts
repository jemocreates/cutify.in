import JSZip from 'jszip';

/** Maximum raw document size allowed before parsing in WebView memory (50 MB). */
export const MAX_DOCUMENT_BYTES = 50 * 1024 * 1024;

/** Maximum number of ZIP entries allowed inside an Office OOXML package (.docx / .xlsx). */
export const MAX_ARCHIVE_ENTRIES = 2500;

/** Maximum total actual decompressed bytes allowed for an OOXML archive (120 MB). */
export const MAX_UNCOMPRESSED_BYTES = 120 * 1024 * 1024;

/** Maximum actual decompressed bytes allowed for any single entry (50 MB). */
export const MAX_ENTRY_UNCOMPRESSED_BYTES = 50 * 1024 * 1024;

/** Maximum compression ratio allowed to guard against zip bombs. */
export const MAX_COMPRESSION_RATIO = 120;

/** Minimum uncompressed size before enforcing compression ratio limits (1 MB). */
export const MIN_RATIO_CHECK_BYTES = 1 * 1024 * 1024;

export type ExpectedOoxmlType = 'docx' | 'xlsx';

export type ArchiveErrorCode =
  | 'empty'
  | 'too-large'
  | 'invalid-zip'
  | 'encrypted'
  | 'too-many-entries'
  | 'unsafe-path'
  | 'duplicate-path'
  | 'uncompressed-limit'
  | 'entry-limit'
  | 'compression-ratio'
  | 'invalid-ooxml'
  | 'stream-error';

export interface ArchiveSafetyLimits {
  maxCompressedBytes?: number;
  maxEntries?: number;
  maxUncompressedBytes?: number;
  maxEntryUncompressedBytes?: number;
  maxCompressionRatio?: number;
  minRatioCheckBytes?: number;
  expectedType?: ExpectedOoxmlType;
  /** Skip actual streaming decompression only if explicitly requested (defaults to false). */
  skipDecompressionCheck?: boolean;
}

export interface ArchiveSafetyResult {
  ok: boolean;
  entryCount: number;
  uncompressedBytes: number;
  errorCode?: ArchiveErrorCode;
  reason?: string;
  detectedType?: ExpectedOoxmlType;
  /** Reused raw buffer when caller passed a Blob so callers avoid double arrayBuffer() reads. */
  buffer?: ArrayBuffer;
}

/**
 * Validates and normalizes an archive entry path, blocking directory traversal,
 * absolute paths, Windows drive letters, backslashes, and control characters.
 */
export function sanitizeArchivePath(rawPath: string): string | null {
  if (!rawPath || typeof rawPath !== 'string') return null;
  if (rawPath.includes('\0') || /[\x01-\x1f\x7f]/.test(rawPath)) return null;
  if (rawPath.includes('\\')) return null;
  if (rawPath.startsWith('/') || /^[a-zA-Z]:/.test(rawPath)) return null;

  const segments = rawPath.split('/');
  const clean: string[] = [];
  for (const seg of segments) {
    if (!seg || seg === '.') continue;
    if (seg === '..') return null;
    clean.push(seg);
  }
  if (clean.length === 0) return null;
  return clean.join('/');
}

/** Checks for standard ZIP magic signature (local file header, empty EOCD, or spanned header). */
function hasZipMagicBytes(bytes: Uint8Array): boolean {
  if (bytes.length < 4) return false;
  if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) return false;
  const sig = (bytes[2] << 8) | bytes[3];
  return sig === 0x0304 || sig === 0x0506 || sig === 0x0708;
}

/**
 * Scans the raw ZIP central directory and local file headers BEFORE JSZip loads the archive.
 * Catches:
 * - Encryption flag bit (bit 0) in either the Central Directory or the Local File Header.
 * - Raw path traversal / unsafe entry names before JSZip silently strips `..` segments.
 */
function inspectRawZipHeaders(
  bytes: Uint8Array
): { ok: true } | { ok: false; errorCode: 'encrypted' | 'unsafe-path'; reason: string } {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const decoder = new TextDecoder('utf-8', { fatal: false });

  // 1. Check Local File Header(s) starting at offset 0 for encryption bit
  let lfhPos = 0;
  let lfhChecked = 0;
  while (lfhPos + 30 <= bytes.length && lfhChecked < MAX_ARCHIVE_ENTRIES) {
    if (view.getUint32(lfhPos, true) !== 0x04034b50) break;
    const flags = view.getUint16(lfhPos + 6, true);
    if ((flags & 0x0001) !== 0) {
      return {
        ok: false,
        errorCode: 'encrypted',
        reason: 'This Office document is password-protected and cannot be opened offline.',
      };
    }
    const nameLen = view.getUint16(lfhPos + 26, true);
    const extraLen = view.getUint16(lfhPos + 28, true);
    const compSize = view.getUint32(lfhPos + 18, true);
    const nameStart = lfhPos + 30;
    const nameEnd = nameStart + nameLen;
    if (nameEnd > bytes.length) break;
    const rawName = decoder.decode(bytes.subarray(nameStart, nameEnd));
    if (rawName && !rawName.endsWith('/') && !sanitizeArchivePath(rawName)) {
      return {
        ok: false,
        errorCode: 'unsafe-path',
        reason: 'This document contains an unsafe internal file path.',
      };
    }
    const hasDataDescriptor = (flags & 0x0008) !== 0;
    if (hasDataDescriptor || compSize === 0xffffffff) {
      // Fall through to Central Directory walk for remaining entries
      break;
    }
    lfhPos = nameEnd + extraLen + compSize;
    lfhChecked++;
  }

  // 2. Walk Central Directory headers near end of file
  const searchStart = Math.max(0, bytes.length - 65558);
  let eocdOffset = -1;
  for (let i = bytes.length - 22; i >= searchStart; i--) {
    if (
      bytes[i] === 0x50 &&
      bytes[i + 1] === 0x4b &&
      bytes[i + 2] === 0x05 &&
      bytes[i + 3] === 0x06
    ) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset !== -1 && eocdOffset + 20 <= bytes.length) {
    const cdOffset = view.getUint32(eocdOffset + 16, true);
    const cdSize = view.getUint32(eocdOffset + 12, true);
    let pos = cdOffset;
    const end = Math.min(bytes.length, cdOffset + cdSize);
    while (pos + 46 <= end) {
      if (view.getUint32(pos, true) !== 0x02014b50) break;
      const flags = view.getUint16(pos + 8, true);
      if ((flags & 0x0001) !== 0) {
        return {
          ok: false,
          errorCode: 'encrypted',
          reason: 'This Office document is password-protected and cannot be opened offline.',
        };
      }
      const nameLen = view.getUint16(pos + 28, true);
      const extraLen = view.getUint16(pos + 30, true);
      const commentLen = view.getUint16(pos + 32, true);
      const nameStart = pos + 46;
      const nameEnd = nameStart + nameLen;
      if (nameEnd > end) break;
      const rawName = decoder.decode(bytes.subarray(nameStart, nameEnd));
      if (rawName && !rawName.endsWith('/') && !sanitizeArchivePath(rawName)) {
        return {
          ok: false,
          errorCode: 'unsafe-path',
          reason: 'This document contains an unsafe internal file path.',
        };
      }
      pos += 46 + nameLen + extraLen + commentLen;
    }
  }
  return { ok: true };
}

/**
 * Streams an individual archive entry to measure its actual decompressed byte length
 * without trusting ZIP header metadata (which can be omitted or spoofed in zip bombs).
 * Stops immediately if any limit is crossed.
 */
async function measureEntryDecompressedBytes(
  entry: JSZip.JSZipObject,
  compressedSize: number,
  runningTotal: number,
  limits: {
    maxUncompressedBytes: number;
    maxEntryUncompressedBytes: number;
    maxCompressionRatio: number;
    minRatioCheckBytes: number;
  }
): Promise<{ ok: true; bytes: number } | { ok: false; errorCode: ArchiveErrorCode; reason: string; bytes: number }> {
  return new Promise((resolve) => {
    let entryBytes = 0;
    let settled = false;

    const finish = (
      result:
        | { ok: true; bytes: number }
        | { ok: false; errorCode: ArchiveErrorCode; reason: string; bytes: number }
    ) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    try {
      interface ChainableStream {
        on: (event: string, cb: (...args: unknown[]) => void) => ChainableStream;
        pause: () => void;
        resume: () => void;
      }
      const streamable = entry as JSZip.JSZipObject & {
        internalStream: (type: 'uint8array') => ChainableStream;
      };
      const stream = streamable.internalStream('uint8array');
      stream
        .on('data', (chunk: unknown) => {
          if (settled) return;
          const chunkLen = chunk instanceof Uint8Array ? chunk.byteLength : 0;
          entryBytes += chunkLen;
          const totalSoFar = runningTotal + entryBytes;

          if (entryBytes > limits.maxEntryUncompressedBytes) {
            try {
              stream.pause();
            } catch {
              // ignore pause errors
            }
            finish({
              ok: false,
              errorCode: 'entry-limit',
              bytes: totalSoFar,
              reason: 'An internal file inside this document exceeds the safe offline memory limit.',
            });
            return;
          }

          if (totalSoFar > limits.maxUncompressedBytes) {
            try {
              stream.pause();
            } catch {
              // ignore pause errors
            }
            finish({
              ok: false,
              errorCode: 'uncompressed-limit',
              bytes: totalSoFar,
              reason: 'This document expands beyond the safe offline memory limit.',
            });
            return;
          }

          if (
            totalSoFar > limits.minRatioCheckBytes &&
            compressedSize > 0 &&
            totalSoFar / compressedSize > limits.maxCompressionRatio
          ) {
            try {
              stream.pause();
            } catch {
              // ignore pause errors
            }
            finish({
              ok: false,
              errorCode: 'compression-ratio',
              bytes: totalSoFar,
              reason: 'This document has an unusual compression ratio and was blocked for safety.',
            });
          }
        })
        .on('error', () => {
          finish({
            ok: false,
            errorCode: 'stream-error',
            bytes: runningTotal + entryBytes,
            reason: 'This archive could not be safely decompressed. It may be corrupted.',
          });
        })
        .on('end', () => {
          finish({ ok: true, bytes: entryBytes });
        })
        .resume();
    } catch {
      finish({
        ok: false,
        errorCode: 'stream-error',
        bytes: runningTotal + entryBytes,
        reason: 'This archive could not be safely inspected.',
      });
    }
  });
}

function normalizeToBuffer(input: Blob | ArrayBuffer | Uint8Array): Promise<ArrayBuffer> {
  if (input instanceof ArrayBuffer) {
    return Promise.resolve(input);
  }
  if (input instanceof Uint8Array) {
    const copy = new Uint8Array(input.byteLength);
    copy.set(input);
    return Promise.resolve(copy.buffer);
  }
  return input.arrayBuffer();
}

function looksLikeXml(text: string): boolean {
  const trimmed = text.replace(/^\uFEFF/, '').trimStart();
  return trimmed.startsWith('<');
}

/**
 * Performs pre-parse security inspection on ZIP-based Office packages (.docx, .xlsx):
 * - Validates raw byte limit & ZIP signature (rejects empty / non-ZIP / encrypted archives)
 * - Blocks path traversal, absolute paths, drive letters, backslashes, control chars, duplicate normalized paths
 * - Measures ACTUAL decompressed byte counts via streaming (never trusts header metadata alone)
 * - Enforces per-entry, total uncompressed, and compression ratio limits
 * - Optionally verifies expected OOXML package structure ([Content_Types].xml + word/document.xml or xl/workbook.xml + sheet)
 *
 * Accepts a Blob or pre-read ArrayBuffer so callers avoid double memory allocations on large files.
 */
export async function inspectZipSafety(
  input: Blob | ArrayBuffer | Uint8Array,
  limits: ArchiveSafetyLimits = {}
): Promise<ArchiveSafetyResult> {
  const maxCompressedBytes = limits.maxCompressedBytes ?? MAX_DOCUMENT_BYTES;
  const maxEntries = limits.maxEntries ?? MAX_ARCHIVE_ENTRIES;
  const maxUncompressedBytes = limits.maxUncompressedBytes ?? MAX_UNCOMPRESSED_BYTES;
  const maxEntryUncompressedBytes = limits.maxEntryUncompressedBytes ?? MAX_ENTRY_UNCOMPRESSED_BYTES;
  const maxCompressionRatio = limits.maxCompressionRatio ?? MAX_COMPRESSION_RATIO;
  const minRatioCheckBytes = limits.minRatioCheckBytes ?? MIN_RATIO_CHECK_BYTES;

  const rawSize =
    input instanceof ArrayBuffer
      ? input.byteLength
      : input instanceof Uint8Array
        ? input.byteLength
        : input.size;

  if (rawSize <= 0) {
    return {
      ok: false,
      entryCount: 0,
      uncompressedBytes: 0,
      errorCode: 'empty',
      reason: 'This file is empty.',
    };
  }

  if (rawSize > maxCompressedBytes) {
    return {
      ok: false,
      entryCount: 0,
      uncompressedBytes: 0,
      errorCode: 'too-large',
      reason: 'This file exceeds the 50 MB offline preview limit.',
    };
  }

  let buffer: ArrayBuffer;
  try {
    buffer = await normalizeToBuffer(input);
  } catch {
    return {
      ok: false,
      entryCount: 0,
      uncompressedBytes: 0,
      errorCode: 'invalid-zip',
      reason: 'This file could not be read.',
    };
  }

  const bytes = new Uint8Array(buffer);
  if (!hasZipMagicBytes(bytes)) {
    return {
      ok: false,
      entryCount: 0,
      uncompressedBytes: 0,
      errorCode: 'invalid-zip',
      reason: 'This file does not appear to be a valid Office document archive.',
    };
  }

  const headerCheck = inspectRawZipHeaders(bytes);
  if (!headerCheck.ok) {
    return {
      ok: false,
      entryCount: 0,
      uncompressedBytes: 0,
      errorCode: headerCheck.errorCode,
      reason: headerCheck.reason,
    };
  }

  let zip: JSZip;
  try {
    zip = await JSZip.loadAsync(buffer);
  } catch {
    return {
      ok: false,
      entryCount: 0,
      uncompressedBytes: 0,
      errorCode: 'invalid-zip',
      reason: 'This file does not appear to be a valid Office document archive.',
    };
  }

  const entries = Object.values(zip.files);
  if (entries.length > maxEntries) {
    return {
      ok: false,
      entryCount: entries.length,
      uncompressedBytes: 0,
      errorCode: 'too-many-entries',
      reason: `This document contains too many internal entries (${entries.length}).`,
    };
  }

  const seenPaths = new Map<string, JSZip.JSZipObject>();
  let declaredTotal = 0;

  for (const entry of entries) {
    if (entry.dir) continue;
    const safePath = sanitizeArchivePath(entry.name);
    if (!safePath) {
      return {
        ok: false,
        entryCount: entries.length,
        uncompressedBytes: 0,
        errorCode: 'unsafe-path',
        reason: 'This document contains an unsafe internal file path.',
      };
    }
    const lowerKey = safePath.toLowerCase();
    if (seenPaths.has(lowerKey)) {
      return {
        ok: false,
        entryCount: entries.length,
        uncompressedBytes: 0,
        errorCode: 'duplicate-path',
        reason: 'This document contains conflicting duplicate internal paths.',
      };
    }
    seenPaths.set(lowerKey, entry);

    // Pre-screen declared metadata as a fast-reject optimization (NOT relied upon alone)
    const meta = entry as JSZip.JSZipObject & {
      _data?: { uncompressedSize?: number };
    };
    const declared = meta._data?.uncompressedSize;
    if (typeof declared === 'number' && Number.isFinite(declared) && declared > 0) {
      if (declared > maxEntryUncompressedBytes) {
        return {
          ok: false,
          entryCount: entries.length,
          uncompressedBytes: declared,
          errorCode: 'entry-limit',
          reason: 'An internal file inside this document exceeds the safe offline memory limit.',
        };
      }
      declaredTotal += declared;
      if (declaredTotal > maxUncompressedBytes) {
        return {
          ok: false,
          entryCount: entries.length,
          uncompressedBytes: declaredTotal,
          errorCode: 'uncompressed-limit',
          reason: 'This document expands beyond the safe offline memory limit.',
        };
      }
    }
  }

  // Fast-reject obvious declared zip bombs before streaming
  if (
    declaredTotal > minRatioCheckBytes &&
    rawSize > 0 &&
    declaredTotal / rawSize > maxCompressionRatio
  ) {
    return {
      ok: false,
      entryCount: entries.length,
      uncompressedBytes: declaredTotal,
      errorCode: 'compression-ratio',
      reason: 'This document has an unusual compression ratio and was blocked for safety.',
    };
  }

  // Authoritative check: stream-decompress entries and measure ACTUAL bytes (immune to spoofed headers)
  let actualTotal = 0;
  if (!limits.skipDecompressionCheck) {
    for (const entry of seenPaths.values()) {
      const measured = await measureEntryDecompressedBytes(entry, rawSize, actualTotal, {
        maxUncompressedBytes,
        maxEntryUncompressedBytes,
        maxCompressionRatio,
        minRatioCheckBytes,
      });
      if (!measured.ok) {
        return {
          ok: false,
          entryCount: entries.length,
          uncompressedBytes: measured.bytes,
          errorCode: measured.errorCode,
          reason: measured.reason,
        };
      }
      actualTotal += measured.bytes;
    }
  } else {
    actualTotal = declaredTotal;
  }

  // Final OOXML package structure validation
  const contentTypesEntry = seenPaths.get('[content_types].xml');
  const hasWordDoc = seenPaths.has('word/document.xml');
  const hasXlWorkbook = seenPaths.has('xl/workbook.xml');
  const hasXlSheet = Array.from(seenPaths.keys()).some(
    (p) => p.startsWith('xl/worksheets/') && p.endsWith('.xml')
  );

  let detectedType: ExpectedOoxmlType | undefined;
  if (contentTypesEntry && hasWordDoc) detectedType = 'docx';
  else if (contentTypesEntry && hasXlWorkbook && hasXlSheet) detectedType = 'xlsx';

  if (limits.expectedType) {
    if (!contentTypesEntry) {
      return {
        ok: false,
        entryCount: entries.length,
        uncompressedBytes: actualTotal,
        errorCode: 'invalid-ooxml',
        reason: `This file is missing required Office metadata ([Content_Types].xml) and is not a valid .${limits.expectedType} document.`,
      };
    }

    try {
      const ctText = await contentTypesEntry.async('text');
      if (!looksLikeXml(ctText)) {
        return {
          ok: false,
          entryCount: entries.length,
          uncompressedBytes: actualTotal,
          errorCode: 'invalid-ooxml',
          reason: `This file has invalid Office content types metadata.`,
        };
      }

      if (limits.expectedType === 'docx') {
        const docEntry = seenPaths.get('word/document.xml');
        if (!docEntry) {
          return {
            ok: false,
            entryCount: entries.length,
            uncompressedBytes: actualTotal,
            errorCode: 'invalid-ooxml',
            reason: 'This file is missing word/document.xml and is not a valid .docx document.',
          };
        }
        const docXml = await docEntry.async('text');
        if (!looksLikeXml(docXml)) {
          return {
            ok: false,
            entryCount: entries.length,
            uncompressedBytes: actualTotal,
            errorCode: 'invalid-ooxml',
            reason: 'This .docx file has invalid document XML.',
          };
        }
      } else if (limits.expectedType === 'xlsx') {
        const wbEntry = seenPaths.get('xl/workbook.xml');
        if (!wbEntry || !hasXlSheet) {
          return {
            ok: false,
            entryCount: entries.length,
            uncompressedBytes: actualTotal,
            errorCode: 'invalid-ooxml',
            reason: 'This file is missing required Excel workbook/worksheet XML and is not a valid .xlsx document.',
          };
        }
        const wbXml = await wbEntry.async('text');
        if (!looksLikeXml(wbXml)) {
          return {
            ok: false,
            entryCount: entries.length,
            uncompressedBytes: actualTotal,
            errorCode: 'invalid-ooxml',
            reason: 'This .xlsx file has invalid workbook XML.',
          };
        }
      }
    } catch {
      return {
        ok: false,
        entryCount: entries.length,
        uncompressedBytes: actualTotal,
        errorCode: 'invalid-ooxml',
        reason: `Could not verify this .${limits.expectedType} document structure.`,
      };
    }
  }

  return {
    ok: true,
    entryCount: entries.length,
    uncompressedBytes: actualTotal,
    detectedType,
    buffer,
  };
}
