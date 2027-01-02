import { PDFDocument, degrees } from 'pdf-lib';

export type RotationDelta = 0 | 90 | 180 | 270;

export interface PageOrganizeEntry {
  id: string;
  /** 1-indexed page number in the original PDF */
  originalPage: number;
  /** Additional clockwise rotation to apply on top of the page's original rotation */
  rotationDelta: RotationDelta;
}

export function createInitialPageOrder(pageCount: number): PageOrganizeEntry[] {
  const safeCount = Math.max(0, Math.floor(pageCount));
  return Array.from({ length: safeCount }, (_, idx) => ({
    id: `pg-${idx + 1}`,
    originalPage: idx + 1,
    rotationDelta: 0,
  }));
}

export function addRotationDelta(
  current: RotationDelta,
  step: 90 | 180 | 270
): RotationDelta {
  return (((current + step) % 360) as RotationDelta);
}

export function rotatePageEntries(
  entries: PageOrganizeEntry[],
  targetIds: Set<string> | null,
  step: 90 | 180 | 270 = 90
): PageOrganizeEntry[] {
  return entries.map((entry) => {
    if (targetIds && !targetIds.has(entry.id)) return entry;
    return {
      ...entry,
      rotationDelta: addRotationDelta(entry.rotationDelta, step),
    };
  });
}

export function movePageEntry(
  entries: PageOrganizeEntry[],
  fromIndex: number,
  toIndex: number
): PageOrganizeEntry[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= entries.length ||
    toIndex >= entries.length ||
    fromIndex === toIndex
  ) {
    return entries;
  }
  const next = [...entries];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function removePageEntries(
  entries: PageOrganizeEntry[],
  removeIds: Set<string>
): PageOrganizeEntry[] {
  const kept = entries.filter((entry) => !removeIds.has(entry.id));
  if (kept.length === 0) {
    throw new Error('Cannot delete all pages from a PDF');
  }
  return kept;
}

/**
 * Applies page deletion (omitted originalPage entries), reordering (array order),
 * and per-page rotation deltas into a single clean output PDF.
 */
export async function applyOrganizePdfOperations(
  blob: Blob,
  operations: PageOrganizeEntry[]
): Promise<Blob> {
  if (!operations.length) {
    throw new Error('Cannot delete all pages from a PDF');
  }

  const bytes = new Uint8Array(await blob.arrayBuffer());
  const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const totalPages = src.getPageCount();

  const validOps = operations.filter(
    (op) => op.originalPage >= 1 && op.originalPage <= totalPages
  );
  if (validOps.length === 0) {
    throw new Error('No valid pages selected');
  }

  const dst = await PDFDocument.create();
  const copiedPages = await dst.copyPages(
    src,
    validOps.map((op) => op.originalPage - 1)
  );

  copiedPages.forEach((page, idx) => {
    const delta = validOps[idx].rotationDelta;
    if (delta !== 0) {
      const currentAngle = page.getRotation().angle;
      page.setRotation(degrees((currentAngle + delta) % 360));
    }
    dst.addPage(page);
  });

  const outBytes = await dst.save({ useObjectStreams: true });
  return new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
}
