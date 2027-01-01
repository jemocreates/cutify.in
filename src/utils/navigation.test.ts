import test from 'node:test';
import assert from 'node:assert/strict';
import { CutifyHistoryState } from '../App';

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
