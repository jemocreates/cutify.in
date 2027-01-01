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

export function loadToolsHubPrefs(): ToolsHubPrefs {
  if (typeof window === 'undefined') return DEFAULT_TOOLS_HUB_PREFS;
  try {
    const raw = window.localStorage.getItem(TOOLS_HUB_PREFS_KEY);
    if (!raw) return DEFAULT_TOOLS_HUB_PREFS;
    const parsed = JSON.parse(raw) as Partial<ToolsHubPrefs>;
    return {
      favorites: Array.isArray(parsed.favorites)
        ? parsed.favorites.filter((id): id is string => typeof id === 'string')
        : [],
      recent: Array.isArray(parsed.recent)
        ? parsed.recent.filter((id): id is string => typeof id === 'string').slice(0, MAX_RECENT_TOOLS)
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
