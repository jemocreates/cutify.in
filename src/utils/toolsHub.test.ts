import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ALL_TOOLS_CATALOG,
  HUB_CATEGORY_ORDER,
  filterHubTools,
  filterVisibleCatalog,
} from '../data/toolsHubCatalog';
import {
  DEFAULT_TOOLS_HUB_PREFS,
  MAX_RECENT_TOOLS,
  recordRecentTool,
  toggleFavoriteTool,
} from './toolsHubPrefs';
import { PDF_TOOLS, redactAndCropPdf } from './pdfTools';
import { CONVERSION_LIST } from './convertEngine';
import { getTranslations } from '../i18n/translations';

test('ALL_TOOLS_CATALOG has unique IDs and covers all 6 required categories', () => {
  const ids = ALL_TOOLS_CATALOG.map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length, 'Tool IDs must be unique');

  assert.deepEqual(HUB_CATEGORY_ORDER, [
    'pdf',
    'compress',
    'image',
    'convert',
    'view-manage',
    'scan-create',
  ]);

  for (const cat of HUB_CATEGORY_ORDER) {
    const count = ALL_TOOLS_CATALOG.filter((item) => item.category === cat).length;
    assert.ok(count > 0, `Category ${cat} must contain at least one tool`);
  }
});

test('ALL_TOOLS_CATALOG covers every existing PDF tool and every conversion without gaps', () => {
  const pdfToolIds = new Set(
    ALL_TOOLS_CATALOG.flatMap((e) => (e.target.type === 'pdf-tool' ? [e.target.toolId] : []))
  );
  const hasCompress = ALL_TOOLS_CATALOG.some((e) => e.target.type === 'compress');
  const conversionIds = new Set(
    ALL_TOOLS_CATALOG.flatMap((e) => (e.target.type === 'convert' ? [e.target.conversionId] : []))
  );

  for (const tool of PDF_TOOLS) {
    if (tool.id === 'compress') {
      assert.ok(hasCompress, 'Compress must be present in hub catalog');
    } else if (tool.id === 'convert') {
      assert.ok(conversionIds.size > 0, 'Conversions must be present in hub catalog');
    } else if (tool.id === 'image-to-pdf') {
      assert.ok(
        pdfToolIds.has(tool.id) || conversionIds.has('image-to-pdf'),
        'image-to-pdf must be present in hub catalog'
      );
    } else {
      assert.ok(pdfToolIds.has(tool.id), `Missing PDF tool in hub: ${tool.id}`);
    }
  }

  for (const conv of CONVERSION_LIST) {
    assert.ok(conversionIds.has(conv.id), `Missing conversion in hub: ${conv.id}`);
  }
});

test('filterVisibleCatalog preserves 41 offline tools, approved new utilities, and hybrid online-only filtering', () => {
  const offlineCatalog = filterVisibleCatalog(ALL_TOOLS_CATALOG, false);
  const onlineCatalog = filterVisibleCatalog(ALL_TOOLS_CATALOG, true);

  assert.equal(onlineCatalog.length, 41);
  assert.equal(offlineCatalog.length, 41);
  assert.equal(PDF_TOOLS.length, 24);
  assert.ok(offlineCatalog.every((entry) => entry.availability === 'offline'));
  assert.ok(!onlineCatalog.some((entry) => entry.id.startsWith('ai-')));
  assert.ok(offlineCatalog.some((entry) => entry.id === 'image-editor'));
  assert.ok(offlineCatalog.some((entry) => entry.id === 'pdf-redact-crop'));
  assert.equal(
    filterVisibleCatalog(
      [
        ...ALL_TOOLS_CATALOG,
        {
          id: 'hypothetical-online-tool',
          category: 'pdf',
          icon: 'Wrench',
          availability: 'online',
          target: { type: 'view', view: 'tools' },
          keywords: [],
          getCopy: () => ({ name: 'Online', desc: 'Online' }),
        },
      ],
      false
    ).length,
    41
  );
  assert.equal(typeof redactAndCropPdf, 'function');
});

test('filterHubTools searches English and Tamil labels plus aliases instantaneously', () => {
  const en = getTranslations('en');
  const ta = getTranslations('ta');

  assert.ok(filterHubTools(ALL_TOOLS_CATALOG, en, 'all', 'word').some((x) => x.id === 'pdf-to-docx'));
  assert.ok(filterHubTools(ALL_TOOLS_CATALOG, en, 'all', 'excel').some((x) => x.id === 'pdf-to-xlsx'));
  assert.ok(filterHubTools(ALL_TOOLS_CATALOG, en, 'all', 'powerpoint').some((x) => x.id === 'pdf-to-pptx'));
  assert.ok(filterHubTools(ALL_TOOLS_CATALOG, en, 'all', 'image converter').length >= 6);
  assert.ok(filterHubTools(ALL_TOOLS_CATALOG, en, 'all', 'pdf scanner').some((x) => x.id === 'scan-document'));
  assert.ok(filterHubTools(ALL_TOOLS_CATALOG, en, 'compress', '').length === 2);
  assert.ok(filterHubTools(ALL_TOOLS_CATALOG, ta, 'all', 'சுருக்கம்').length >= 2);
  assert.equal(filterHubTools(ALL_TOOLS_CATALOG, en, 'all', 'zzzz-nonexistent').length, 0);
});

test('toggleFavoriteTool and recordRecentTool behave immutably and enforce cap', () => {
  let prefs = DEFAULT_TOOLS_HUB_PREFS;
  prefs = toggleFavoriteTool(prefs, 'merge');
  assert.deepEqual(prefs.favorites, ['merge']);
  prefs = toggleFavoriteTool(prefs, 'pdf-compress');
  assert.deepEqual(prefs.favorites, ['pdf-compress', 'merge']);
  prefs = toggleFavoriteTool(prefs, 'merge');
  assert.deepEqual(prefs.favorites, ['pdf-compress']);

  for (let i = 0; i < MAX_RECENT_TOOLS + 3; i += 1) {
    prefs = recordRecentTool(prefs, `tool-${i}`);
  }
  assert.equal(prefs.recent.length, MAX_RECENT_TOOLS);
  assert.equal(prefs.recent[0], `tool-${MAX_RECENT_TOOLS + 2}`);

  prefs = recordRecentTool(prefs, 'tool-5');
  assert.equal(prefs.recent[0], 'tool-5');
  assert.equal(prefs.recent.filter((x) => x === 'tool-5').length, 1);
});
