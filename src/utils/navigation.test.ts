import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ActiveToolLaunch,
  BackNavigationDeps,
  CutifyHistoryState,
  handleHardwareBackAction,
  resolveViewerDocForPopState,
  shouldDeferDirtyPopState,
} from './navigation';
import type { DocumentItem } from '../types';

test('dirty spreadsheet defers browser Back/Forward until the user confirms discard', () => {
  assert.equal(shouldDeferDirtyPopState('viewer', true), true);
  assert.equal(shouldDeferDirtyPopState('viewer', false), false);
  assert.equal(shouldDeferDirtyPopState('documents', true), false);
});

test('defines valid initial history state structure', () => {
  const defaultState: CutifyHistoryState = {
    view: 'home',
    toolLaunch: null,
    scannerKind: 'document',
    docId: null,
    idx: 0,
  };
  assert.equal(defaultState.view, 'home');
  assert.equal(defaultState.idx, 0);
  assert.equal(defaultState.toolLaunch, null);
});

test('correctly tracks tool launch in navigation state', () => {
  const toolState: CutifyHistoryState = {
    view: 'tools',
    toolLaunch: {
      toolId: 'compress',
      compressMode: 'all',
    },
    scannerKind: 'document',
    docId: null,
    idx: 1,
  };
  assert.equal(toolState.view, 'tools');
  assert.equal(toolState.toolLaunch?.toolId, 'compress');
  assert.equal(toolState.idx, 1);
});

test('correctly tracks viewer document in navigation state', () => {
  const viewerState: CutifyHistoryState = {
    view: 'viewer',
    toolLaunch: null,
    scannerKind: 'document',
    docId: 'doc_123',
    idx: 2,
  };
  assert.equal(viewerState.view, 'viewer');
  assert.equal(viewerState.docId, 'doc_123');
  assert.equal(viewerState.idx, 2);
});

function createMockDeps(overrides: {
  view?: CutifyHistoryState['view'];
  tool?: ActiveToolLaunch | null;
  idx?: number;
}) {
  let backCalls = 0;
  let closeToolCalls = 0;
  let goToHomeCalls = 0;
  let exitAppCalls = 0;

  const deps: BackNavigationDeps = {
    getActiveView: () => overrides.view ?? 'home',
    getActiveTool: () => (overrides.tool !== undefined ? overrides.tool : null),
    getHistoryIndex: () => overrides.idx ?? 0,
    goBack: () => {
      backCalls++;
    },
    closeToolToHub: () => {
      closeToolCalls++;
    },
    goToHome: () => {
      goToHomeCalls++;
    },
    exitApp: () => {
      exitAppCalls++;
    },
  };

  return {
    deps,
    getCalls: () => ({ backCalls, closeToolCalls, goToHomeCalls, exitAppCalls }),
  };
}

test('Android Back: exits app ONLY when on Home screen root with zero in-app history', () => {
  const { deps, getCalls } = createMockDeps({
    view: 'home',
    tool: null,
    idx: 0,
  });

  const action = handleHardwareBackAction(deps);
  assert.equal(action, 'exit');
  assert.equal(getCalls().exitAppCalls, 1);
  assert.equal(getCalls().backCalls, 0);
  assert.equal(getCalls().closeToolCalls, 0);
  assert.equal(getCalls().goToHomeCalls, 0);
});

test('Android Back: inside a tool with history navigates back through history', () => {
  const mockTool: ActiveToolLaunch = {
    key: 1,
    toolId: 'compress',
    compressMode: 'all',
  };
  const { deps, getCalls } = createMockDeps({
    view: 'tools',
    tool: mockTool,
    idx: 2,
  });

  const action = handleHardwareBackAction(deps);
  assert.equal(action, 'back');
  assert.equal(getCalls().backCalls, 1);
  assert.equal(getCalls().exitAppCalls, 0);
  assert.equal(getCalls().closeToolCalls, 0);
});

test('Android Back: in Tools Hub with history from Home navigates back to Home', () => {
  const { deps, getCalls } = createMockDeps({
    view: 'tools',
    tool: null,
    idx: 1,
  });

  const action = handleHardwareBackAction(deps);
  assert.equal(action, 'back');
  assert.equal(getCalls().backCalls, 1);
  assert.equal(getCalls().exitAppCalls, 0);
});

test('Android Back: on Home but with prior navigation history does NOT exit and goes back', () => {
  // e.g. Home (0) -> Documents (1) -> clicked Home tab (2)
  const { deps, getCalls } = createMockDeps({
    view: 'home',
    tool: null,
    idx: 2,
  });

  const action = handleHardwareBackAction(deps);
  assert.equal(action, 'back');
  assert.equal(getCalls().backCalls, 1);
  assert.equal(getCalls().exitAppCalls, 0);
});

test('Android Back: in Document Viewer with history navigates back to previous list', () => {
  const { deps, getCalls } = createMockDeps({
    view: 'viewer',
    tool: null,
    idx: 2,
  });

  const action = handleHardwareBackAction(deps);
  assert.equal(action, 'back');
  assert.equal(getCalls().backCalls, 1);
  assert.equal(getCalls().exitAppCalls, 0);
});

test('Android Back: refreshed on a tool at root index (0) closes tool to hub instead of exiting', () => {
  const mockTool: ActiveToolLaunch = {
    key: 1,
    toolId: 'pdf-redact-crop',
  };
  const { deps, getCalls } = createMockDeps({
    view: 'tools',
    tool: mockTool,
    idx: 0,
  });

  const action = handleHardwareBackAction(deps);
  assert.equal(action, 'close-tool');
  assert.equal(getCalls().closeToolCalls, 1);
  assert.equal(getCalls().exitAppCalls, 0);
});

test('Android Back: refreshed on secondary view at root index (0) returns to Home instead of exiting', () => {
  const { deps, getCalls } = createMockDeps({
    view: 'settings',
    tool: null,
    idx: 0,
  });

  const action = handleHardwareBackAction(deps);
  assert.equal(action, 'go-home');
  assert.equal(getCalls().goToHomeCalls, 1);
  assert.equal(getCalls().exitAppCalls, 0);
});

const makeDoc = (id: string, name: string): DocumentItem => ({
  id,
  name,
  mimeType: 'application/pdf',
  kind: 'pdf',
  size: 128,
  folderId: null,
  favorite: false,
  createdAt: 1,
  updatedAt: 1,
  source: 'imported',
  contentHash: 'hash',
});

test('resolveViewerDocForPopState restores both doc metadata and blob from cache', async () => {
  const docA = makeDoc('doc_a', 'alpha.pdf');
  const docB = makeDoc('doc_b', 'beta.pdf');
  const blobA = new Blob(['A'], { type: 'application/pdf' });
  let dbLookups = 0;
  const result: { doc: DocumentItem | null; blob: Blob | null } = { doc: null, blob: null };

  const ok = await resolveViewerDocForPopState<DocumentItem, Blob>({
    docId: 'doc_a',
    findInMemory: (id) => [docA, docB].find((d) => d.id === id),
    fetchDoc: async () => {
      dbLookups++;
      return undefined;
    },
    fetchBlob: async (id) => (id === 'doc_a' ? blobA : undefined),
    isStillCurrent: () => true,
    onResolve: (doc, blob) => {
      result.doc = doc;
      result.blob = blob;
    },
  });

  assert.equal(ok, true);
  assert.equal(dbLookups, 0);
  assert.equal(result.doc?.id, 'doc_a');
  assert.equal(result.doc?.name, 'alpha.pdf');
  assert.equal(result.blob, blobA);
});

test('resolveViewerDocForPopState falls back to fetchDoc when metadata is not cached', async () => {
  const docB = makeDoc('doc_b', 'beta.pdf');
  const blobB = new Blob(['B'], { type: 'application/pdf' });
  const result: { doc: DocumentItem | null; blob: Blob | null } = { doc: null, blob: null };

  const ok = await resolveViewerDocForPopState<DocumentItem, Blob>({
    docId: 'doc_b',
    findInMemory: () => undefined,
    fetchDoc: async (id) => (id === 'doc_b' ? docB : undefined),
    fetchBlob: async (id) => (id === 'doc_b' ? blobB : undefined),
    isStillCurrent: () => true,
    onResolve: (doc, blob) => {
      result.doc = doc;
      result.blob = blob;
    },
  });

  assert.equal(ok, true);
  assert.equal(result.doc?.id, 'doc_b');
  assert.equal(result.blob, blobB);
});

test('resolveViewerDocForPopState clears viewer when docId is null and drops stale async replies', async () => {
  let clearedDoc: DocumentItem | null = makeDoc('old', 'old.pdf');
  let clearedBlob: Blob | null = new Blob(['old']);
  const clearedOk = await resolveViewerDocForPopState<DocumentItem, Blob>({
    docId: null,
    findInMemory: () => undefined,
    fetchDoc: async () => undefined,
    fetchBlob: async () => undefined,
    isStillCurrent: () => true,
    onResolve: (doc, blob) => {
      clearedDoc = doc;
      clearedBlob = blob;
    },
  });
  assert.equal(clearedOk, true);
  assert.equal(clearedDoc, null);
  assert.equal(clearedBlob, null);

  let staleCalled = false;
  const staleOk = await resolveViewerDocForPopState<DocumentItem, Blob>({
    docId: 'doc_a',
    findInMemory: (id) => (id === 'doc_a' ? makeDoc('doc_a', 'a.pdf') : undefined),
    fetchDoc: async () => undefined,
    fetchBlob: async () => new Blob(['A']),
    isStillCurrent: () => false,
    onResolve: () => {
      staleCalled = true;
    },
  });
  assert.equal(staleOk, false);
  assert.equal(staleCalled, false);
});

test('resolveViewerDocForPopState clears both values when either lookup is missing', async () => {
  const doc = makeDoc('doc_a', 'alpha.pdf');
  const blob = new Blob(['A'], { type: 'application/pdf' });

  for (const scenario of ['missing-doc', 'missing-blob'] as const) {
    let resolvedDoc: DocumentItem | null = doc;
    let resolvedBlob: Blob | null = blob;
    const ok = await resolveViewerDocForPopState<DocumentItem, Blob>({
      docId: 'doc_a',
      findInMemory: () => (scenario === 'missing-doc' ? undefined : doc),
      fetchDoc: async () => (scenario === 'missing-doc' ? undefined : doc),
      fetchBlob: async () => (scenario === 'missing-blob' ? undefined : blob),
      isStillCurrent: () => true,
      onResolve: (nextDoc, nextBlob) => {
        resolvedDoc = nextDoc;
        resolvedBlob = nextBlob;
      },
    });

    assert.equal(ok, false);
    assert.equal(resolvedDoc, null);
    assert.equal(resolvedBlob, null);
  }
});
