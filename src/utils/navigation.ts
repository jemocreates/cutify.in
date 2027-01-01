import { AppView, ScannerKind, PdfToolId } from '../types';
import { CompressFocusMode } from '../data/toolsHubCatalog';
import { ConversionId } from './convertEngine';

export interface ActiveToolLaunch {
  key: number;
  toolId: PdfToolId;
  compressMode?: CompressFocusMode;
  conversionId?: ConversionId;
}

export interface CutifyHistoryState {
  view: AppView;
  toolLaunch?: {
    toolId: PdfToolId;
    compressMode?: CompressFocusMode;
    conversionId?: ConversionId;
  } | null;
  scannerKind?: ScannerKind;
  docId?: string | null;
  idx: number;
}

export interface BackNavigationDeps {
  getActiveView: () => AppView;
  getActiveTool: () => ActiveToolLaunch | null;
  getHistoryIndex: () => number;
  goBack: () => void;
  closeToolToHub: () => void;
  goToHome: () => void;
  exitApp: () => void | Promise<void>;
}

export type HardwareBackAction = 'back' | 'close-tool' | 'go-home' | 'exit';

/**
 * Handles Android hardware back button actions based on the current in-app
 * view, active tool, and navigation history stack.
 *
 * Rules:
 * 1. Only exit when the user is already on the Home screen, not in a tool, and no previous in-app history exists.
 * 2. If in-app history exists (index > 0), navigate back through history.
 * 3. If at root index (0) but inside an active tool, return to the Tools Hub.
 * 4. If at root index (0) but on a non-home screen, navigate to Home.
 */
export function handleHardwareBackAction(deps: BackNavigationDeps): HardwareBackAction {
  const currentView = deps.getActiveView();
  const currentTool = deps.getActiveTool();
  const rawIdx = deps.getHistoryIndex();
  const currentIdx = Number.isFinite(rawIdx) ? rawIdx : 0;

  // 1. Only exit if on Home screen at root with no prior history
  if (currentView === 'home' && currentTool === null && currentIdx <= 0) {
    deps.exitApp();
    return 'exit';
  }

  // 2. Navigate back through actual in-app history stack if available
  if (currentIdx > 0) {
    deps.goBack();
    return 'back';
  }

  // 3. Fallback when at index 0 (e.g. page refresh) but inside a tool
  if (currentTool !== null) {
    deps.closeToolToHub();
    return 'close-tool';
  }

  // 4. Fallback when at index 0 on a non-home view: return to Home
  deps.goToHome();
  return 'go-home';
}

/** True when a browser Back/Forward event must be paused for an unsaved spreadsheet. */
export function shouldDeferDirtyPopState(activeView: AppView, isDirty: boolean): boolean {
  return activeView === 'viewer' && isDirty;
}

export interface PopStateDocDeps<TDoc extends { id: string }, TBlob> {
  docId: string | null;
  findInMemory: (id: string) => TDoc | undefined;
  fetchDoc: (id: string) => Promise<TDoc | undefined>;
  fetchBlob: (id: string) => Promise<TBlob | undefined>;
  isStillCurrent: () => boolean;
  onResolve: (doc: TDoc | null, blob: TBlob | null) => void;
}

/**
 * Restores both document metadata and binary blob when traversing browser/Android Back/Forward history.
 * Guards against out-of-order async resolutions during rapid navigation.
 */
export async function resolveViewerDocForPopState<TDoc extends { id: string }, TBlob>(
  deps: PopStateDocDeps<TDoc, TBlob>
): Promise<boolean> {
  if (!deps.docId) {
    if (deps.isStillCurrent()) {
      deps.onResolve(null, null);
    }
    return true;
  }

  const [doc, blob] = await Promise.all([
    Promise.resolve(deps.findInMemory(deps.docId)).then((cached) => cached ?? deps.fetchDoc(deps.docId!)),
    deps.fetchBlob(deps.docId),
  ]);

  if (!deps.isStillCurrent()) {
    return false;
  }

  // A viewer history entry is valid only when both metadata and bytes exist.
  // Never expose a stale/orphaned blob or metadata from a different document.
  if (!doc || !blob) {
    deps.onResolve(null, null);
    return false;
  }

  deps.onResolve(doc, blob);
  return true;
}

