import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CameraPermissionDeps,
  CameraPermissionPlugin,
  checkCameraPermissionStatus,
  ensureLaunchCameraPermission,
  ensureScannerCameraPermission,
  openAndroidAppSettings,
  shouldRequestCameraOnLaunch,
} from './cameraPermissions';
import { getTranslations, SUPPORTED_LOCALES } from '../i18n/translations';

function createMockDeps(options: {
  android?: boolean;
  localPrompted?: boolean;
  plugin?: CameraPermissionPlugin | null;
}): { deps: CameraPermissionDeps; getLocalPrompted: () => boolean } {
  let localPrompted = Boolean(options.localPrompted);
  return {
    deps: {
      isAndroidNative: () => Boolean(options.android),
      getPlugin: () => options.plugin ?? null,
      getLocalPrompted: () => localPrompted,
      setLocalPrompted: (v: boolean) => {
        localPrompted = v;
      },
    },
    getLocalPrompted: () => localPrompted,
  };
}

test('browser/web environment preserves getUserMedia camera flow without native prompts', async () => {
  const { deps } = createMockDeps({ android: false });
  const launch = await ensureLaunchCameraPermission(deps);
  assert.equal(launch.triggered, false);
  assert.equal(launch.status.platform, 'web');
  assert.equal(launch.status.state, 'granted');

  const scanner = await ensureScannerCameraPermission(deps);
  assert.equal(scanner.allowed, true);
  assert.equal(scanner.status.platform, 'web');

  assert.equal(await openAndroidAppSettings(deps), false);
});

test('Android first launch automatically requests CAMERA permission once', async () => {
  let requestCalls = 0;
  const plugin: CameraPermissionPlugin = {
    async checkCameraPermission() {
      return { state: 'prompt', prompted: false, permanentlyDenied: false };
    },
    async requestCameraPermission() {
      requestCalls += 1;
      return { state: 'granted', prompted: true, permanentlyDenied: false };
    },
    async openAppSettings() {
      return { opened: true };
    },
  };

  const { deps, getLocalPrompted } = createMockDeps({ android: true, plugin });
  const res = await ensureLaunchCameraPermission(deps);
  assert.equal(requestCalls, 1);
  assert.equal(res.triggered, true);
  assert.equal(res.status.state, 'granted');
  assert.equal(getLocalPrompted(), true);
});

test('Android subsequent launches skip repeat prompts when granted, denied once, or permanently denied', async () => {
  for (const scenario of [
    { state: 'granted' as const, prompted: true, permanentlyDenied: false, localPrompted: true },
    {
      state: 'prompt-with-rationale' as const,
      prompted: true,
      permanentlyDenied: false,
      localPrompted: true,
    },
    { state: 'denied' as const, prompted: true, permanentlyDenied: true, localPrompted: true },
    // Even if native reported 'prompt' before restart, localPrompted prevents launch loop
    { state: 'prompt' as const, prompted: false, permanentlyDenied: false, localPrompted: true },
  ]) {
    let requestCalls = 0;
    const plugin: CameraPermissionPlugin = {
      async checkCameraPermission() {
        return {
          state: scenario.state,
          prompted: scenario.prompted,
          permanentlyDenied: scenario.permanentlyDenied,
        };
      },
      async requestCameraPermission() {
        requestCalls += 1;
        return { state: scenario.state, prompted: true, permanentlyDenied: scenario.permanentlyDenied };
      },
      async openAppSettings() {
        return { opened: true };
      },
    };
    const { deps } = createMockDeps({
      android: true,
      localPrompted: scenario.localPrompted,
      plugin,
    });
    const res = await ensureLaunchCameraPermission(deps);
    assert.equal(requestCalls, 0, `Expected no repeat launch request for state=${scenario.state}`);
    assert.equal(res.triggered, false);
  }
});

test('shouldRequestCameraOnLaunch strictly gates first unprompted Android launch', () => {
  assert.equal(
    shouldRequestCameraOnLaunch({
      state: 'prompt',
      prompted: false,
      permanentlyDenied: false,
      platform: 'android',
    }),
    true
  );
  assert.equal(
    shouldRequestCameraOnLaunch({
      state: 'prompt',
      prompted: true,
      permanentlyDenied: false,
      platform: 'android',
    }),
    false
  );
  assert.equal(
    shouldRequestCameraOnLaunch({
      state: 'granted',
      prompted: false,
      permanentlyDenied: false,
      platform: 'android',
    }),
    false
  );
  assert.equal(
    shouldRequestCameraOnLaunch({
      state: 'denied',
      prompted: true,
      permanentlyDenied: true,
      platform: 'android',
    }),
    false
  );
  assert.equal(
    shouldRequestCameraOnLaunch({
      state: 'prompt',
      prompted: false,
      permanentlyDenied: false,
      platform: 'web',
    }),
    false
  );
});

test('Scanner camera guard requests permission on prompt-with-rationale and surfaces App Settings when permanently denied', async () => {
  let reqCount = 0;
  let openedSettings = false;
  let currentState: 'prompt-with-rationale' | 'denied' | 'granted' = 'prompt-with-rationale';

  const plugin: CameraPermissionPlugin = {
    async checkCameraPermission() {
      return {
        state: currentState,
        prompted: true,
        permanentlyDenied: currentState === 'denied',
      };
    },
    async requestCameraPermission() {
      reqCount += 1;
      // Simulate user permanently denying on second prompt
      currentState = 'denied';
      return { state: 'denied', prompted: true, permanentlyDenied: true };
    },
    async openAppSettings() {
      openedSettings = true;
      return { opened: true };
    },
  };

  const { deps } = createMockDeps({ android: true, localPrompted: true, plugin });

  // First tap of Open Camera after single prior denial prompts once
  const firstTap = await ensureScannerCameraPermission(deps);
  assert.equal(reqCount, 1);
  assert.equal(firstTap.allowed, false);
  assert.equal(firstTap.status.permanentlyDenied, true);

  // Subsequent tap while permanently denied does NOT loop dialog; exposes permanentlyDenied for App Settings CTA
  const secondTap = await ensureScannerCameraPermission(deps);
  assert.equal(reqCount, 1);
  assert.equal(secondTap.allowed, false);
  assert.equal(secondTap.status.permanentlyDenied, true);

  const opened = await openAndroidAppSettings(deps);
  assert.equal(opened, true);
  assert.equal(openedSettings, true);

  // When user later grants in Android App Settings, checkCameraPermissionStatus reflects granted
  currentState = 'granted';
  const refreshed = await checkCameraPermissionStatus(deps);
  assert.equal(refreshed.state, 'granted');
  assert.equal(refreshed.permanentlyDenied, false);
  const thirdTap = await ensureScannerCameraPermission(deps);
  assert.equal(thirdTap.allowed, true);
});

test('Android camera permission UI strings exist in all 11 supported locales', () => {
  assert.equal(SUPPORTED_LOCALES.length, 11);
  for (const { code } of SUPPORTED_LOCALES) {
    const tr = getTranslations(code);
    assert.ok(
      tr.scanner.cameraPermissionBlockedDesc.trim().length > 0,
      `${code} missing cameraPermissionBlockedDesc`
    );
    assert.ok(tr.scanner.openAppSettings.trim().length > 0, `${code} missing openAppSettings`);
  }
});
