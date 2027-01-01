package com.cutify.app;

import android.content.ContentResolver;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.provider.OpenableColumns;
import android.util.Base64;
import android.webkit.MimeTypeMap;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

/**
 * Capacitor 9 plugin that receives Android ACTION_VIEW intents for files
 * genuinely supported by Cutify (PDF, JPG/JPEG, PNG, WEBP) via ContentResolver.
 *
 * Requires NO broad storage permissions (uses temporary FLAG_GRANT_READ_URI_PERMISSION).
 */
@CapacitorPlugin(name = "OpenWith")
public class OpenWithPlugin extends Plugin {
    private static final int MAX_FILE_BYTES = 50 * 1024 * 1024; // 50 MB safety cap
    private static final int BUFFER_SIZE = 16 * 1024;

    private static final Set<String> SUPPORTED_MIMES = new HashSet<>(Arrays.asList(
        "application/pdf",
        "application/x-pdf",
        "image/jpeg",
        "image/jpg",
        "image/pjpeg",
        "image/png",
        "image/webp"
    ));

    private static final Set<String> SUPPORTED_EXTENSIONS = new HashSet<>(Arrays.asList(
        "pdf",
        "jpg",
        "jpeg",
        "png",
        "webp"
    ));

    private static JSObject pendingFile = null;
    private static String lastIntentSignature = null;
    private static long lastIntentTimestamp = 0L;
    private static final long DEDUPE_WINDOW_MS = 2000L;

    @PluginMethod
    public void getPendingFile(PluginCall call) {
        JSObject result = new JSObject();
        result.put("file", pendingFile != null ? pendingFile : JSObject.NULL);
        call.resolve(result);
    }

    @PluginMethod
    public void clearPendingFile(PluginCall call) {
        pendingFile = null;
        call.resolve();
    }

    /**
     * Call from MainActivity.onCreate (cold start) and MainActivity.onNewIntent (warm start).
     */
    public void handleIntent(Intent intent) {
        if (intent == null || !Intent.ACTION_VIEW.equals(intent.getAction())) {
            return;
        }
        Uri uri = intent.getData();
        if (uri == null) {
            return;
        }

        String scheme = uri.getScheme();
        if (!"content".equalsIgnoreCase(scheme) && !"file".equalsIgnoreCase(scheme)) {
            return;
        }

        String signature = uri.toString() + "|" + String.valueOf(intent.getType());
        long now = System.currentTimeMillis();
        if (signature.equals(lastIntentSignature) && (now - lastIntentTimestamp) < DEDUPE_WINDOW_MS) {
            return;
        }
        lastIntentSignature = signature;
        lastIntentTimestamp = now;

        // Read off the main thread so large PDFs/images never trigger ANRs
        new Thread(() -> {
            JSObject payload = readUriPayload(intent, uri);
            if (payload == null) {
                return;
            }
            if (hasListeners("fileOpened")) {
                pendingFile = null;
                notifyListeners("fileOpened", payload, true);
            } else {
                pendingFile = payload;
            }
        }).start();
    }

    private JSObject readUriPayload(Intent intent, Uri uri) {
        ContentResolver resolver = getContext().getContentResolver();
        String displayName = queryDisplayName(resolver, uri);
        String mimeType = resolveMimeType(resolver, intent, uri, displayName);

        if (!isSupported(mimeType, displayName)) {
            return null;
        }

        // Persist permission only if the sender explicitly offered persistable flags
        int takeFlags = intent.getFlags() & Intent.FLAG_GRANT_READ_URI_PERMISSION;
        if (takeFlags != 0 && "content".equalsIgnoreCase(uri.getScheme())) {
            try {
                resolver.takePersistableUriPermission(uri, takeFlags);
            } catch (SecurityException ignored) {
                // Sender granted temporary read access only; reading immediately below still works.
            }
        }

        try (InputStream in = resolver.openInputStream(uri)) {
            if (in == null) {
                return null;
            }
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buffer = new byte[BUFFER_SIZE];
            int total = 0;
            int read;
            while ((read = in.read(buffer)) != -1) {
                total += read;
                if (total > MAX_FILE_BYTES) {
                    return null;
                }
                out.write(buffer, 0, read);
            }
            if (total == 0) {
                return null;
            }

            JSObject payload = new JSObject();
            payload.put("uri", uri.toString());
            payload.put("name", displayName != null ? displayName : "");
            payload.put("mimeType", mimeType != null ? mimeType : "");
            payload.put("size", total);
            payload.put("intentId", UUID.randomUUID().toString());
            payload.put("dataBase64", Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP));
            return payload;
        } catch (IOException | SecurityException e) {
            return null;
        }
    }

    private String queryDisplayName(ContentResolver resolver, Uri uri) {
        if ("content".equalsIgnoreCase(uri.getScheme())) {
            try (Cursor cursor = resolver.query(
                uri,
                new String[]{OpenableColumns.DISPLAY_NAME},
                null,
                null,
                null
            )) {
                if (cursor != null && cursor.moveToFirst()) {
                    int idx = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                    if (idx >= 0) {
                        String name = cursor.getString(idx);
                        if (name != null && !name.trim().isEmpty()) {
                            return name.trim();
                        }
                    }
                }
            } catch (Exception ignored) {
                // Fall through to URI path segment
            }
        }
        String last = uri.getLastPathSegment();
        return last != null ? last : "";
    }

    private String resolveMimeType(ContentResolver resolver, Intent intent, Uri uri, String displayName) {
        String mime = null;
        try {
            mime = resolver.getType(uri);
        } catch (Exception ignored) {
            // Ignore provider errors
        }
        if (mime == null || mime.trim().isEmpty()) {
            mime = intent.getType();
        }
        if (mime == null || mime.trim().isEmpty() || "application/octet-stream".equalsIgnoreCase(mime) || "*/*".equals(mime)) {
            String ext = getExtension(displayName);
            if (!ext.isEmpty()) {
                String mapped = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
                if (mapped != null) {
                    mime = mapped;
                }
            }
        }
        return mime != null ? mime.split(";")[0].trim().toLowerCase(Locale.ROOT) : "";
    }

    private boolean isSupported(String mimeType, String displayName) {
        if (mimeType != null && SUPPORTED_MIMES.contains(mimeType)) {
            return true;
        }
        String ext = getExtension(displayName);
        return !ext.isEmpty() && SUPPORTED_EXTENSIONS.contains(ext);
    }

    private String getExtension(String name) {
        if (name == null) return "";
        String clean = name.trim().toLowerCase(Locale.ROOT);
        int dot = clean.lastIndexOf('.');
        return (dot >= 0 && dot < clean.length() - 1) ? clean.substring(dot + 1) : "";
    }
}
