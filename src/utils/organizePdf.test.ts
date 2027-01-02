import assert from 'node:assert/strict';
import test from 'node:test';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import {
  addRotationDelta,
  applyOrganizePdfOperations,
  createInitialPageOrder,
  movePageEntry,
  removePageEntries,
  rotatePageEntries,
} from './organizePdf';

async function createSamplePdfBlob(pageSizes: Array<[number, number]>): Promise<Blob> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  pageSizes.forEach(([w, h], idx) => {
    const page = doc.addPage([w, h]);
    page.drawText(`Page ${idx + 1}`, { x: 24, y: h - 40, size: 16, font });
  });
  const bytes = await doc.save();
  return new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
}

test('createInitialPageOrder creates 1-indexed zero-rotation entries', () => {
  const order = createInitialPageOrder(3);
  assert.deepEqual(order, [
    { id: 'pg-1', originalPage: 1, rotationDelta: 0 },
    { id: 'pg-2', originalPage: 2, rotationDelta: 0 },
    { id: 'pg-3', originalPage: 3, rotationDelta: 0 },
  ]);
  assert.deepEqual(createInitialPageOrder(0), []);
});

test('addRotationDelta and rotatePageEntries wrap clockwise cleanly', () => {
  assert.equal(addRotationDelta(0, 90), 90);
  assert.equal(addRotationDelta(90, 90), 180);
  assert.equal(addRotationDelta(270, 90), 0);
  assert.equal(addRotationDelta(180, 180), 0);

  const base = createInitialPageOrder(3);
  const rotatedSelected = rotatePageEntries(base, new Set(['pg-2']), 90);
  assert.equal(rotatedSelected[0].rotationDelta, 0);
  assert.equal(rotatedSelected[1].rotationDelta, 90);
  assert.equal(rotatedSelected[2].rotationDelta, 0);

  const rotatedAll = rotatePageEntries(rotatedSelected, null, 90);
  assert.deepEqual(
    rotatedAll.map((x) => x.rotationDelta),
    [90, 180, 90]
  );
});

test('movePageEntry reorders cleanly and ignores out-of-bounds moves', () => {
  const base = createInitialPageOrder(3);
  const moved = movePageEntry(base, 0, 2);
  assert.deepEqual(
    moved.map((x) => x.originalPage),
    [2, 3, 1]
  );
  assert.equal(movePageEntry(base, -1, 1), base);
  assert.equal(movePageEntry(base, 1, 5), base);
  assert.equal(movePageEntry(base, 1, 1), base);
});

test('removePageEntries removes selected pages and refuses deleting all pages', () => {
  const base = createInitialPageOrder(3);
  const afterDelete = removePageEntries(base, new Set(['pg-2']));
  assert.deepEqual(
    afterDelete.map((x) => x.originalPage),
    [1, 3]
  );
  assert.throws(
    () => removePageEntries(afterDelete, new Set(['pg-1', 'pg-3'])),
    /Cannot delete all pages/
  );
});

test('applyOrganizePdfOperations deletes, reorders, and rotates real PDF pages', async () => {
  const srcBlob = await createSamplePdfBlob([
    [300, 400],
    [420, 520],
    [540, 640],
  ]);

  // Keep pages 3 (rotated 90°) then 1 (rotated 270°), deleting page 2
  const ops = [
    { id: 'pg-3', originalPage: 3, rotationDelta: 90 as const },
    { id: 'pg-1', originalPage: 1, rotationDelta: 270 as const },
  ];
  const outBlob = await applyOrganizePdfOperations(srcBlob, ops);
  const outDoc = await PDFDocument.load(new Uint8Array(await outBlob.arrayBuffer()));

  assert.equal(outDoc.getPageCount(), 2);
  const p0 = outDoc.getPage(0);
  const p1 = outDoc.getPage(1);
  assert.deepEqual(p0.getSize(), { width: 540, height: 640 });
  assert.equal(p0.getRotation().angle, 90);
  assert.deepEqual(p1.getSize(), { width: 300, height: 400 });
  assert.equal(p1.getRotation().angle, 270);
});
