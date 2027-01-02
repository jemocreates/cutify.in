import { Capacitor, registerPlugin } from '@capacitor/core';
import type { PermissionState } from '@capacitor/core';

export type CameraPermissionState = PermissionState;

export interface CameraPermissionStatus {
  state: CameraPermissionState;
  prompted: boolean;
  permanentlyDenied: boolean;
  platform: 'android' | 'web';
}

export interface CameraPermissionPlugin {
  checkCameraPermission(): Promise<{
    state: CameraPermissionState;
    prompted?: boolean;
    permanentlyDenied?: boolean;
  }>;
  requestCameraPermission(): Promise<{
    state: CameraPermissionState;
    prompted?: boolean;
    permanentlyDenied?: boolean;
  }>;
  openAppSettings(): Promise<{ opened?: boolean }>;
}

export const CAMERA_PROMPTED_STORAGE_KEY = 'cutify.android.cameraPermissionPrompted.v1';

let cachedPlugin: CameraPermissionPlugin | null = null;

function getNativeCameraPermissionPlugin(): CameraPermissionPlugin | null {
  try {
    if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') {
      return null;
    }
    if (!Capacitor.isPluginAvailable('CameraPermission')) {
      return null;
    }
    if (!cachedPlugin) {
      cachedPlugin = registerPlugin<CameraPermissionPlugin>('CameraPermission');
    }
    return cachedPlugin;
  } catch {
    return null;
  }
}

export interface CameraPermissionDeps {
  isAndroidNative: () => boolean;
  getPlugin: () => CameraPermissionPlugin | null;
  getLocalPrompted: () => boolean;
  setLocalPrompted: (prompted: boolean) => void;
}

const defaultDeps: CameraPermissionDeps = {
  isAndroidNative: () => {
    try {
      return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
    } catch {
      return false;
    }
  },
  getPlugin: getNativeCameraPermissionPlugin,
  getLocalPrompted: () => {
    try {
      return typeof window !== 'undefined' &&
        window.localStorage?.getItem(CAMERA_PROMPTED_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  },
  setLocalPrompted: (prompted: boolean) => {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return;
      if (prompted) {
        window.localStorage.setItem(CAMERA_PROMPTED_STORAGE_KEY, '1');
      } else {
        window.localStorage.removeItem(CAMERA_PROMPTED_STORAGE_KEY);
      }
    } catch {
      // Ignore storage failures
    }
  },
};

function normalizeNativeStatus(
  raw: {
    state?: CameraPermissionState;
    prompted?: boolean;
    permanentlyDenied?: boolean;
  } | null | undefined,
  localPrompted: boolean
): CameraPermissionStatus {
  const state: CameraPermissionState = raw?.state ?? 'prompt';
  const prompted = Boolean(raw?.prompted || localPrompted);
  const permanentlyDenied =
    state !== 'granted' && (Boolean(raw?.permanentlyDenied) || state === 'denied');
  return {
    state,
    prompted,
    permanentlyDenied,
    platform: 'android',
  };
}

export async function checkCameraPermissionStatus(
  deps: CameraPermissionDeps = defaultDeps
): Promise<CameraPermissionStatus> {
  if (!deps.isAndroidNative()) {
    return {
      state: 'granted',
      prompted: false,
      permanentlyDenied: false,
      platform: 'web',
    };
  }

  const localPrompted = deps.getLocalPrompted();
  const plugin = deps.getPlugin();
  if (!plugin) {
    // Fallback when running inside a native shell without CameraPermissionPlugin registered:
    // defer safely to WebChromeClient + getUserMedia without blocking.
    return {
      state: 'prompt',
      prompted: localPrompted,
      permanentlyDenied: false,
      platform: 'android',
    };
  }

  try {
    const raw = await plugin.checkCameraPermission();
    const status = normalizeNativeStatus(raw, localPrompted);
    if (status.prompted && !localPrompted) {
      deps.setLocalPrompted(true);
    }
    return status;
  } catch {
    return {
      state: 'prompt',
      prompted: localPrompted,
      permanentlyDenied: false,
      platform: 'android',
    };
  }
}

export async function requestCameraPermissionNative(
  deps: CameraPermissionDeps = defaultDeps
): Promise<CameraPermissionStatus> {
  if (!deps.isAndroidNative()) {
    return {
      state: 'granted',
      prompted: false,
      permanentlyDenied: false,
      platform: 'web',
    };
  }

  const plugin = deps.getPlugin();
  deps.setLocalPrompted(true);
  if (!plugin) {
    return {
      state: 'prompt',
      prompted: true,
      permanentlyDenied: false,
      platform: 'android',
    };
  }

  try {
    const raw = await plugin.requestCameraPermission();
    return normalizeNativeStatus(raw, true);
  } catch {
    return {
      state: 'denied',
      prompted: true,
      permanentlyDenied: false,
      platform: 'android',
    };
  }
}

/**
 * Determines whether the app should automatically trigger the native Android CAMERA
 * permission dialog during app startup. Only prompts on the very first launch when
 * permission is in the unprompted "prompt" state.
 */
export function shouldRequestCameraOnLaunch(status: CameraPermissionStatus): boolean {
  if (status.platform !== 'android') return false;
  if (status.state !== 'prompt') return false;
  if (status.prompted || status.permanentlyDenied) return false;
  return true;
}

/**
 * Launch-time CAMERA permission check for Android:
 * - First launch: requests native CAMERA permission once.
 * - Already granted, previously denied, or permanently denied: never re-prompts at launch.
 * - Always resolves cleanly so app startup is never blocked on denial.
 */
export async function ensureLaunchCameraPermission(
  deps: CameraPermissionDeps = defaultDeps
): Promise<{ triggered: boolean; status: CameraPermissionStatus }> {
  const status = await checkCameraPermissionStatus(deps);
  if (!shouldRequestCameraOnLaunch(status)) {
    return { triggered: false, status };
  }
  const plugin = deps.getPlugin();
  if (!plugin) {
    return { triggered: false, status };
  }
  const updated = await requestCameraPermissionNative(deps);
  return { triggered: true, status: updated };
}

/**
 * Camera-feature permission guard invoked before starting the live camera viewfinder.
 * - On browsers/PWA: returns allowed=true so navigator.mediaDevices.getUserMedia handles prompt natively.
 * - On Android native: checks permission first; if not granted and not permanently denied,
 *   requests permission before accessing the camera; if permanently denied, returns allowed=false
 *   with permanentlyDenied=true so the UI offers Open App Settings.
 */
export async function ensureScannerCameraPermission(
  deps: CameraPermissionDeps = defaultDeps
): Promise<{ allowed: boolean; status: CameraPermissionStatus }> {
  if (!deps.isAndroidNative()) {
    return {
      allowed: true,
      status: {
        state: 'granted',
        prompted: false,
        permanentlyDenied: false,
        platform: 'web',
      },
    };
  }

  const plugin = deps.getPlugin();
  if (!plugin) {
    // Allow getUserMedia + WebChromeClient fallback when native plugin is not bundled
    return {
      allowed: true,
      status: {
        state: 'prompt',
        prompted: deps.getLocalPrompted(),
        permanentlyDenied: false,
        platform: 'android',
      },
    };
  }

  const current = await checkCameraPermissionStatus(deps);
  if (current.state === 'granted') {
    return { allowed: true, status: current };
  }
  if (current.permanentlyDenied || current.state === 'denied') {
    return { allowed: false, status: current };
  }

  const requested = await requestCameraPermissionNative(deps);
  return {
    allowed: requested.state === 'granted',
    status: requested,
  };
}

/**
 * Opens Android App Info -> Permissions screen when Camera permission is permanently denied.
 */
export async function openAndroidAppSettings(
  deps: CameraPermissionDeps = defaultDeps
): Promise<boolean> {
  if (!deps.isAndroidNative()) return false;
  const plugin = deps.getPlugin();
  if (!plugin) return false;
  try {
    const res = await plugin.openAppSettings();
    return Boolean(res?.opened ?? true);
  } catch {
    return false;
  }
}
