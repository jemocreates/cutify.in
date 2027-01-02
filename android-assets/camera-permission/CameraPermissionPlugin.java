package com.cutify.app;

import android.Manifest;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;

import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

/**
 * Capacitor 9 plugin for Android runtime CAMERA permission management.
 *
 * Behavior across Android 6.0+ (API 23-35+):
 * - First launch: state is "prompt" and prompted=false, allowing a single automatic prompt.
 * - Granted: state is "granted"; never re-prompts on launch.
 * - Temporarily denied: shouldShowRequestPermissionRationale=true -> state is "prompt-with-rationale",
 *   prompted=true; launch skips repeat prompts while tapping Open Camera can re-request once.
 * - Permanently denied ("Don't ask again" or two denials on Android 11+):
 *   prompted=true and !shouldShowRequestPermissionRationale -> state is "denied",
 *   permanentlyDenied=true; openAppSettings() navigates directly to Android App Info.
 */
@CapacitorPlugin(
    name = "CameraPermission",
    permissions = {
        @Permission(
            alias = CameraPermissionPlugin.CAMERA_ALIAS,
            strings = { Manifest.permission.CAMERA }
        )
    }
)
public class CameraPermissionPlugin extends Plugin {
    static final String CAMERA_ALIAS = "camera";
    private static final String PREFS_NAME = "cutify_camera_permissions";
    private static final String KEY_PROMPTED = "camera_permission_prompted";

    @PluginMethod
    public void checkCameraPermission(PluginCall call) {
        call.resolve(buildStatusPayload());
    }

    @PluginMethod
    public void requestCameraPermission(PluginCall call) {
        if (isCameraGranted()) {
            call.resolve(buildStatusPayload());
            return;
        }

        boolean wasPrompted = isPrompted();
        boolean rationale = shouldShowRationale();

        // Already permanently denied on Android: do not hang or loop; report immediately.
        if (wasPrompted && !rationale && Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            JSObject status = buildStatusPayload();
            call.resolve(status);
            return;
        }

        markPrompted();
        requestPermissionForAlias(CAMERA_ALIAS, call, "cameraPermsCallback");
    }

    @PermissionCallback
    private void cameraPermsCallback(PluginCall call) {
        call.resolve(buildStatusPayload());
    }

    @PluginMethod
    public void openAppSettings(PluginCall call) {
        try {
            Context context = getContext();
            Intent intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
            intent.setData(Uri.fromParts("package", context.getPackageName(), null));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            context.startActivity(intent);
            JSObject res = new JSObject();
            res.put("opened", true);
            call.resolve(res);
        } catch (Exception e) {
            call.reject("Unable to open Android App Settings", e);
        }
    }

    private boolean isCameraGranted() {
        if (getPermissionState(CAMERA_ALIAS) == PermissionState.GRANTED) {
            return true;
        }
        return ContextCompat.checkSelfPermission(getContext(), Manifest.permission.CAMERA)
            == PackageManager.PERMISSION_GRANTED;
    }

    private boolean isPrompted() {
        SharedPreferences prefs = getContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        return prefs.getBoolean(KEY_PROMPTED, false);
    }

    private void markPrompted() {
        SharedPreferences prefs = getContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        prefs.edit().putBoolean(KEY_PROMPTED, true).apply();
    }

    private boolean shouldShowRationale() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) {
            return false;
        }
        Activity activity = getActivity();
        if (activity == null) {
            return false;
        }
        return ActivityCompat.shouldShowRequestPermissionRationale(activity, Manifest.permission.CAMERA);
    }

    private JSObject buildStatusPayload() {
        boolean granted = isCameraGranted();
        boolean prompted = isPrompted();
        boolean rationale = shouldShowRationale();
        PermissionState capState = getPermissionState(CAMERA_ALIAS);

        String state;
        boolean permanentlyDenied = false;

        if (granted || Build.VERSION.SDK_INT < Build.VERSION_CODES.M) {
            state = granted ? "granted" : "denied";
            permanentlyDenied = !granted;
        } else if (rationale || capState == PermissionState.PROMPT_WITH_RATIONALE) {
            state = "prompt-with-rationale";
        } else if (!prompted && capState == PermissionState.PROMPT) {
            state = "prompt";
        } else {
            state = "denied";
            permanentlyDenied = true;
        }

        JSObject payload = new JSObject();
        payload.put("state", state);
        payload.put("prompted", prompted);
        payload.put("permanentlyDenied", permanentlyDenied);
        return payload;
    }
}
