import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ALL_TOOLS_CATALOG,
  HUB_CATEGORY_ORDER,
  filterHubTools,
  filterVisibleCatalog,
  splitCatalogByTier,
} from '../data/toolsHubCatalog';
import {
  DEFAULT_TOOLS_HUB_PREFS,
  MAX_RECENT_TOOLS,
  TOOLS_HUB_PREFS_KEY,
  loadToolsHubPrefs,
  normalizeHubToolId,
  recordRecentTool,
  toggleFavoriteTool,
} from './toolsHubPrefs';
import { PDF_TOOLS, redactAndCropPdf } from './pdfTools';
import { getTranslations } from '../i18n/translations';

test('ALL_TOOLS_CATALOG has unique IDs, 4 student categories, 17 essential + 6 advanced tools', () => {
  const ids = ALL_TOOLS_CATALOG.map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length, 'Tool IDs must be unique');
  assert.equal(ALL_TOOLS_CATALOG.length, 23);

  assert.deepEqual(HUB_CATEGORY_ORDER, [
    'pdf-essentials',
    'image-tools',
    'doc-conversion',
    'file-viewer',
  ]);

  const { essential, advanced } = splitCatalogByTier(ALL_TOOLS_CATALOG);
  assert.equal(essential.length, 17);
  assert.equal(advanced.length, 6);

  for (const cat of HUB_CATEGORY_ORDER) {
    const count = essential.filter((item) => item.category === cat).length;
    assert.ok(count > 0, `Category ${cat} must contain essential tools`);
  }

  // Verify exact expected counts per main category
  assert.equal(essential.filter((i) => i.category === 'pdf-essentials').length, 7);
  assert.equal(essential.filter((i) => i.category === 'image-tools').length, 5);
  assert.equal(essential.filter((i) => i.category === 'doc-conversion').length, 3);
  assert.equal(essential.filter((i) => i.category === 'file-viewer').length, 2);
});

test('ALL_TOOLS_CATALOG omits consolidated/deprecated tools and covers all 16 PDF_TOOLS', () => {
  const ids = new Set(ALL_TOOLS_CATALOG.map((item) => item.id));

  for (const removed of [
    'delete-pages',
    'rearrange-pages',
    'rotate-pages',
    'pdf-to-zip',
    'extract-images',
    'pdf-to-jpg',
    'pdf-to-png',
    'jpg-to-png',
    'png-to-jpg',
    'jpg-to-webp',
    'png-to-webp',
    'webp-to-jpg',
    'webp-to-png',
    'protect',
    'repair',
    'bookmarks',
    'compare',
    'metadata',
    'scan-photo',
    'settings',
  ]) {
    assert.equal(ids.has(removed), false, `Deprecated or consolidated ID should not be in hub: ${removed}`);
  }

  for (const kept of [
    'organize-pages',
    'image-converter',
    'pdf-to-image',
    'scan-document',
    'scan-book',
    'pdf-to-docx',
    'pdf-to-xlsx',
    'pdf-to-pptx',
    'pdf-redact-crop',
    'unlock',
    'watermark',
  ]) {
    assert.equal(ids.has(kept), true, `Expected active ID missing from hub: ${kept}`);
  }

  assert.equal(PDF_TOOLS.length, 16);
  const pdfToolTargets = new Set(
    ALL_TOOLS_CATALOG.flatMap((e) => (e.target.type === 'pdf-tool' ? [e.target.toolId] : []))
  );
  const hasCompress = ALL_TOOLS_CATALOG.some((e) => e.target.type === 'compress');
  const conversionTargets = new Set(
    ALL_TOOLS_CATALOG.flatMap((e) => (e.target.type === 'convert' ? [e.target.conversionId] : []))
  );

  for (const tool of PDF_TOOLS) {
    if (tool.id === 'compress') {
      assert.ok(hasCompress, 'Compress must be present in hub catalog');
    } else if (tool.id === 'convert') {
      assert.ok(conversionTargets.size > 0, 'Conversions must be present in hub catalog');
    } else if (tool.id === 'image-to-pdf') {
      assert.ok(
        pdfToolTargets.has(tool.id) || conversionTargets.has('image-to-pdf'),
        'image-to-pdf must be present in hub catalog'
      );
    } else {
      assert.ok(pdfToolTargets.has(tool.id), `Missing PDF tool in hub: ${tool.id}`);
    }
  }
});

test('filterVisibleCatalog preserves all 23 offline tools and filters online-only entries when offline', () => {
  const offlineCatalog = filterVisibleCatalog(ALL_TOOLS_CATALOG, false);
  const onlineCatalog = filterVisibleCatalog(ALL_TOOLS_CATALOG, true);

  assert.equal(onlineCatalog.length, 23);
  assert.equal(offlineCatalog.length, 23);
  assert.ok(offlineCatalog.every((entry) => entry.availability === 'offline'));
  assert.equal(
    filterVisibleCatalog(
      [
        ...ALL_TOOLS_CATALOG,
        {
          id: 'hypothetical-online-tool',
          category: 'pdf-essentials',
          tier: 'essential',
          icon: 'Wrench',
          availability: 'online',
          target: { type: 'view', view: 'tools' },
          keywords: [],
          getCopy: () => ({ name: 'Online', desc: 'Online' }),
        },
      ],
      false
    ).length,
    23
  );
  assert.equal(typeof redactAndCropPdf, 'function');
});

test('filterHubTools searches English and Tamil labels plus advanced tools cleanly', () => {
  const en = getTranslations('en');
  const ta = getTranslations('ta');

  assert.ok(filterHubTools(ALL_TOOLS_CATALOG, en, 'all', 'word').some((x) => x.id === 'pdf-to-docx'));
  assert.ok(filterHubTools(ALL_TOOLS_CATALOG, en, 'all', 'excel').some((x) => x.id === 'pdf-to-xlsx'));
  assert.ok(filterHubTools(ALL_TOOLS_CATALOG, en, 'all', 'powerpoint').some((x) => x.id === 'pdf-to-pptx'));
  assert.ok(filterHubTools(ALL_TOOLS_CATALOG, en, 'all', 'rotate').some((x) => x.id === 'organize-pages'));
  assert.ok(filterHubTools(ALL_TOOLS_CATALOG, en, 'all', 'webp').some((x) => x.id === 'image-converter'));
  assert.ok(filterHubTools(ALL_TOOLS_CATALOG, en, 'all', 'scanner').some((x) => x.id === 'scan-document'));
  assert.ok(filterHubTools(ALL_TOOLS_CATALOG, en, 'pdf-essentials', '').length === 10); // 7 essential + 3 advanced
  assert.ok(filterHubTools(ALL_TOOLS_CATALOG, ta, 'all', 'சுருக்கம்').length >= 2);
  assert.equal(filterHubTools(ALL_TOOLS_CATALOG, en, 'all', 'zzzz-nonexistent').length, 0);
});

test('normalizeHubToolId maps consolidated legacy IDs and drops removed tools', () => {
  assert.equal(normalizeHubToolId('delete-pages'), 'organize-pages');
  assert.equal(normalizeHubToolId('rearrange-pages'), 'organize-pages');
  assert.equal(normalizeHubToolId('rotate-pages'), 'organize-pages');
  assert.equal(normalizeHubToolId('pdf-to-jpg'), 'pdf-to-image');
  assert.equal(normalizeHubToolId('pdf-to-png'), 'pdf-to-image');
  assert.equal(normalizeHubToolId('pdf-to-zip'), 'pdf-to-image');
  assert.equal(normalizeHubToolId('jpg-to-png'), 'image-converter');
  assert.equal(normalizeHubToolId('webp-to-png'), 'image-converter');
  assert.equal(normalizeHubToolId('scan-photo'), 'scan-document');
  assert.equal(normalizeHubToolId('repair'), null);
  assert.equal(normalizeHubToolId('protect'), null);
  assert.equal(normalizeHubToolId('settings'), null);
  assert.equal(normalizeHubToolId('merge'), 'merge');
});

test('loadToolsHubPrefs migrates legacy localStorage preferences safely', () => {
  const store = new Map<string, string>();
  const origWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
    },
  };
  try {
    store.set(
      TOOLS_HUB_PREFS_KEY,
      JSON.stringify({
        favorites: ['delete-pages', 'rotate-pages', 'repair', 'merge'],
        recent: ['jpg-to-png', 'webp-to-jpg', 'bookmarks', 'scan-photo'],
      })
    );
    const loaded = loadToolsHubPrefs();
    assert.deepEqual(loaded.favorites, ['organize-pages', 'merge']);
    assert.deepEqual(loaded.recent, ['image-converter', 'scan-document']);
  } finally {
    (globalThis as { window?: unknown }).window = origWindow;
  }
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

test('Recent Tools menu labels are localized across all 11 languages', async () => {
  const { SUPPORTED_LOCALES } = await import('../i18n/translations');
  assert.equal(SUPPORTED_LOCALES.length, 11);
  const en = getTranslations('en');
  for (const loc of SUPPORTED_LOCALES) {
    const tr = getTranslations(loc.code);
    assert.ok(tr.toolsHub.recentMenuLabel.trim().length > 0, `Missing recentMenuLabel for ${loc.code}`);
    assert.ok(tr.toolsHub.viewAllRecent.trim().length > 0, `Missing viewAllRecent for ${loc.code}`);
    assert.ok(tr.toolsHub.showLessRecent.trim().length > 0, `Missing showLessRecent for ${loc.code}`);
    if (loc.code !== 'en') {
      assert.notEqual(
        tr.toolsHub.viewAllRecent,
        en.toolsHub.viewAllRecent,
        `Expected localized viewAllRecent for ${loc.code}`
      );
    }
  }
});
