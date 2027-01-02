import { getHubToolById } from '../data/toolsHubCatalog';

export const TOOLS_HUB_PREFS_KEY = 'cutify_tools_prefs_v1';
export const MAX_RECENT_TOOLS = 8;

export interface ToolsHubPrefs {
  favorites: string[];
  recent: string[];
}

export const DEFAULT_TOOLS_HUB_PREFS: ToolsHubPrefs = {
  favorites: [],
  recent: [],
};

const LEGACY_TOOL_ID_MAP: Record<string, string> = {
  'delete-pages': 'organize-pages',
  'rearrange-pages': 'organize-pages',
  'rotate-pages': 'organize-pages',
  'pdf-to-jpg': 'pdf-to-image',
  'pdf-to-png': 'pdf-to-image',
  'pdf-to-zip': 'pdf-to-image',
  'jpg-to-png': 'image-converter',
  'png-to-jpg': 'image-converter',
  'jpg-to-webp': 'image-converter',
  'png-to-webp': 'image-converter',
  'webp-to-jpg': 'image-converter',
  'webp-to-png': 'image-converter',
  'scan-photo': 'scan-document',
};

/**
 * Maps legacy or consolidated tool IDs to their active catalogue equivalent,
 * and drops deprecated/removed IDs so returning users' preferences stay clean.
 */
export function normalizeHubToolId(id: string): string | null {
  const mapped = LEGACY_TOOL_ID_MAP[id] ?? id;
  return getHubToolById(mapped) ? mapped : null;
}

function dedupeNormalized(ids: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of ids) {
    if (typeof raw !== 'string') continue;
    const normalized = normalizeHubToolId(raw);
    if (!normalized || seen.has(normalized)) continue;
    seen.add(normalized);
    out.push(normalized);
  }
  return out;
}

export function loadToolsHubPrefs(): ToolsHubPrefs {
  if (typeof window === 'undefined') return DEFAULT_TOOLS_HUB_PREFS;
  try {
    const raw = window.localStorage.getItem(TOOLS_HUB_PREFS_KEY);
    if (!raw) return DEFAULT_TOOLS_HUB_PREFS;
    const parsed = JSON.parse(raw) as Partial<ToolsHubPrefs>;
    return {
      favorites: Array.isArray(parsed.favorites) ? dedupeNormalized(parsed.favorites) : [],
      recent: Array.isArray(parsed.recent)
        ? dedupeNormalized(parsed.recent).slice(0, MAX_RECENT_TOOLS)
        : [],
    };
  } catch {
    return DEFAULT_TOOLS_HUB_PREFS;
  }
}

export function saveToolsHubPrefs(prefs: ToolsHubPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TOOLS_HUB_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore quota or private-browsing storage errors
  }
}

export function toggleFavoriteTool(prefs: ToolsHubPrefs, toolId: string): ToolsHubPrefs {
  const exists = prefs.favorites.includes(toolId);
  return {
    ...prefs,
    favorites: exists
      ? prefs.favorites.filter((id) => id !== toolId)
      : [toolId, ...prefs.favorites],
  };
}

export function recordRecentTool(
  prefs: ToolsHubPrefs,
  toolId: string,
  maxItems = MAX_RECENT_TOOLS
): ToolsHubPrefs {
  const next = [toolId, ...prefs.recent.filter((id) => id !== toolId)].slice(0, maxItems);
  return {
    ...prefs,
    recent: next,
  };
}
