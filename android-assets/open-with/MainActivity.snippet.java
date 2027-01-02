package com.cutify.app;

import android.content.Intent;
import android.os.Bundle;

import com.getcapacitor.BridgeActivity;
import com.getcapacitor.PluginHandle;

/**
 * Reference MainActivity integration for Capacitor 9 Open With & Camera Permission support.
 * Copy the registerPlugin, onCreate, and onNewIntent logic into your native
 * android/app/src/main/java/<your-package>/MainActivity.java.
 */
public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(OpenWithPlugin.class);
        registerPlugin(CameraPermissionPlugin.class);
        super.onCreate(savedInstanceState);
        forwardIntentToPlugin(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        forwardIntentToPlugin(intent);
    }

    private void forwardIntentToPlugin(Intent intent) {
        if (getBridge() == null) {
            return;
        }
        PluginHandle handle = getBridge().getPlugin("OpenWith");
        if (handle != null && handle.getInstance() instanceof OpenWithPlugin) {
            ((OpenWithPlugin) handle.getInstance()).handleIntent(intent);
        }
    }
}
