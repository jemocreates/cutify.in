import assert from 'node:assert/strict';
import test from 'node:test';
import { ALL_TOOLS_CATALOG, HUB_CATEGORY_ORDER } from '../data/toolsHubCatalog';
import { PDF_TOOLS } from '../utils/pdfTools';
import { CONVERSION_LIST } from '../utils/convertEngine';
import {
  AUTHENTIC_TOOL_IDS,
  USE_AUTHENTIC_FORMAT_ICONS,
  renderCategoryGlyph,
  renderConversionGlyph,
  renderNavGlyph,
  renderScannerGlyph,
  renderToolGlyph,
} from './AppIconRegistry';
import type { AppView, ScannerKind } from '../types';

test('rollback flag USE_AUTHENTIC_FORMAT_ICONS defaults to true', () => {
  assert.equal(USE_AUTHENTIC_FORMAT_ICONS, true);
});

test('covers all 23 catalog tools with authentic glyph mappings', () => {
  assert.equal(ALL_TOOLS_CATALOG.length, 23);
  const idSet = new Set<string>(AUTHENTIC_TOOL_IDS);
  for (const tool of ALL_TOOLS_CATALOG) {
    assert.equal(idSet.has(tool.id), true, `Missing catalog tool in AUTHENTIC_TOOL_IDS: ${tool.id}`);
    assert.notEqual(renderToolGlyph(tool.id), null, `Missing glyph for catalog tool: ${tool.id}`);
  }
});

test('covers all 16 PDF tools with authentic glyph mappings', () => {
  assert.equal(PDF_TOOLS.length, 16);
  for (const tool of PDF_TOOLS) {
    assert.notEqual(renderToolGlyph(tool.id), null, `Missing glyph for PDF tool: ${tool.id}`);
  }
});

test('covers all conversions, categories, nav views, and scanner kinds', () => {
  for (const conv of CONVERSION_LIST) {
    assert.ok(renderConversionGlyph(conv.id), `Missing conversion glyph: ${conv.id}`);
  }
  for (const cat of HUB_CATEGORY_ORDER) {
    assert.ok(renderCategoryGlyph(cat), `Missing category glyph: ${cat}`);
  }
  const views: AppView[] = ['home', 'scanner', 'tools', 'viewer', 'documents', 'settings'];
  for (const view of views) {
    assert.ok(renderNavGlyph(view), `Missing nav glyph: ${view}`);
  }
  const kinds: ScannerKind[] = ['document', 'book'];
  for (const kind of kinds) {
    assert.ok(renderScannerGlyph(kind), `Missing scanner glyph: ${kind}`);
  }
});

test('assigns red PDF icon tone to Home Open PDF picker shortcut', async () => {
  const { getToolIconTone } = await import('../theme/iconColors');
  assert.equal(getToolIconTone('open-pdf-picker'), 'red');
  assert.equal(getToolIconTone('open-pdf'), 'red');
});
