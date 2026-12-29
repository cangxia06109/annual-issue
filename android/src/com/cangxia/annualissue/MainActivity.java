package com.cangxia.annualissue;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ClipData;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.DialogInterface;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.JsResult;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

public class MainActivity extends Activity {

    private static final String HOST = "appassets.local";
    private static final String START_URL = "https://" + HOST + "/index.html";
    private static final int REQ_FILE = 4201;

    private WebView web;
    private ValueCallback<Uri[]> filePathCallback;
    private final Map<String, SaveJob> saves = new HashMap<String, SaveJob>();

    private static class SaveJob {
        OutputStream out;
        Uri uri;
        boolean pending;
        String dirLabel;
    }

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        getWindow().addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
        getWindow().setStatusBarColor(Color.parseColor("#EBE3D3"));
        if (Build.VERSION.SDK_INT >= 23) {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
        }
        if (Build.VERSION.SDK_INT >= 26) {
            getWindow().setNavigationBarColor(Color.parseColor("#EBE3D3"));
            getWindow().getDecorView().setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        }

        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#EBE3D3"));

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);

        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.addJavascriptInterface(new FileBridge(), "AndroidFile");

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (uri != null && HOST.equals(uri.getHost())) {
                    String p = uri.getPath();
                    if (p == null || "/".equals(p) || "/index.html".equals(p)) {
                        try {
                            InputStream is = getAssets().open("index.html");
                            Map<String, String> headers = new HashMap<String, String>();
                            headers.put("Cache-Control", "no-store");
                            return new WebResourceResponse("text/html", "utf-8", 200, "OK", headers, is);
                        } catch (IOException ignored) {
                            // 落到下面的 404
                        }
                    }
                    return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found",
                            new HashMap<String, String>(), new ByteArrayInputStream(new byte[0]));
                }
                return null;
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                return uri == null || !HOST.equals(uri.getHost());
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (filePathCallback != null) {
                    filePathCallback.onReceiveValue(null);
                    filePathCallback = null;
                }
                filePathCallback = callback;
                try {
                    Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
                    intent.addCategory(Intent.CATEGORY_OPENABLE);
                    intent.setType("image/*");
                    intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                    startActivityForResult(Intent.createChooser(intent, "选择图片"), REQ_FILE);
                    return true;
                } catch (Exception e) {
                    filePathCallback = null;
                    return false;
                }
            }

            @Override
            public boolean onJsAlert(WebView view, String url, String message, final JsResult result) {
                new AlertDialog.Builder(MainActivity.this)
                        .setMessage(message)
                        .setPositiveButton("好", new DialogInterface.OnClickListener() {
                            public void onClick(DialogInterface d, int w) { result.confirm(); }
                        })
                        .setOnCancelListener(new DialogInterface.OnCancelListener() {
                            public void onCancel(DialogInterface d) { result.confirm(); }
                        })
                        .show();
                return true;
            }

            @Override
            public boolean onJsConfirm(WebView view, String url, String message, final JsResult result) {
                new AlertDialog.Builder(MainActivity.this)
                        .setMessage(message)
                        .setPositiveButton("确定", new DialogInterface.OnClickListener() {
                            public void onClick(DialogInterface d, int w) { result.confirm(); }
                        })
                        .setNegativeButton("取消", new DialogInterface.OnClickListener() {
                            public void onClick(DialogInterface d, int w) { result.cancel(); }
                        })
                        .setOnCancelListener(new DialogInterface.OnCancelListener() {
                            public void onCancel(DialogInterface d) { result.cancel(); }
                        })
                        .show();
                return true;
            }
        });

        setContentView(web);
        web.loadUrl(START_URL);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == REQ_FILE) {
            Uri[] results = null;
            if (resultCode == Activity.RESULT_OK && data != null) {
                ClipData clip = data.getClipData();
                if (clip != null && clip.getItemCount() > 0) {
                    results = new Uri[clip.getItemCount()];
                    for (int i = 0; i < results.length; i++) results[i] = clip.getItemAt(i).getUri();
                } else if (data.getData() != null) {
                    results = new Uri[] { data.getData() };
                }
            }
            if (filePathCallback != null) {
                filePathCallback.onReceiveValue(results);
                filePathCallback = null;
            }
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    private static String safeName(String raw) {
        String s = raw == null ? "" : raw.replace('\\', '_').replace('/', '_').replace('\0', '_');
        s = s.replaceAll("[\\x00-\\x1f:*?\"<>|]", "_").trim();
        if (s.isEmpty()) s = "年度特刊-" + System.currentTimeMillis();
        if (s.length() > 80) s = s.substring(s.length() - 80);
        return s;
    }

    private String beginFile(String name, String mime) {
        try {
            name = safeName(name);
            if (mime == null || mime.isEmpty()) mime = "application/octet-stream";
            SaveJob job = new SaveJob();
            if (Build.VERSION.SDK_INT >= 29) {
                ContentResolver cr = getContentResolver();
                ContentValues v = new ContentValues();
                v.put(MediaStore.Downloads.DISPLAY_NAME, name);
                v.put(MediaStore.Downloads.MIME_TYPE, mime);
                v.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/年度特刊");
                v.put(MediaStore.Downloads.IS_PENDING, 1);
                Uri uri = cr.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                if (uri == null) return "";
                job.uri = uri;
                job.pending = true;
                job.out = cr.openOutputStream(uri);
                job.dirLabel = "下载/年度特刊";
            } else {
                File base = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                if (base == null) base = getFilesDir();
                File dir = new File(base, "年度特刊");
                if (!dir.exists() && !dir.mkdirs()) return "";
                job.out = new FileOutputStream(new File(dir, name));
                job.dirLabel = "应用专属目录 Download/年度特刊";
            }
            if (job.out == null) return "";
            String token = UUID.randomUUID().toString();
            synchronized (saves) { saves.put(token, job); }
            return token;
        } catch (Exception e) {
            return "";
        }
    }

    private boolean writeChunk(String token, String b64) {
        SaveJob job;
        synchronized (saves) { job = saves.get(token); }
        if (job == null || job.out == null) return false;
        try {
            byte[] data = Base64.decode(b64, Base64.DEFAULT);
            job.out.write(data);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private String endFile(String token) {
        SaveJob job;
        synchronized (saves) { job = saves.remove(token); }
        if (job == null) return "";
        try {
            if (job.out != null) {
                job.out.flush();
                job.out.close();
            }
            if (job.pending && job.uri != null && Build.VERSION.SDK_INT >= 29) {
                ContentValues v = new ContentValues();
                v.put(MediaStore.Downloads.IS_PENDING, 0);
                getContentResolver().update(job.uri, v, null, null);
            }
            return job.dirLabel == null ? "" : job.dirLabel;
        } catch (Exception e) {
            return "";
        }
    }

    private void cancelFile(String token) {
        SaveJob job;
        synchronized (saves) { job = saves.remove(token); }
        if (job == null) return;
        try { if (job.out != null) job.out.close(); } catch (Exception ignored) { }
        try {
            if (job.pending && job.uri != null && Build.VERSION.SDK_INT >= 29) {
                getContentResolver().delete(job.uri, null, null);
            }
        } catch (Exception ignored) { }
    }

    /** 供页面 JS 调用：window.AndroidFile.*；分块传 base64，防止大文件一次性过桥 */
    private class FileBridge {
        @JavascriptInterface
        public String beginFile(String name, String mime) {
            return MainActivity.this.beginFile(name, mime);
        }

        @JavascriptInterface
        public boolean writeBase64(String token, String b64) {
            return MainActivity.this.writeChunk(token, b64);
        }

        @JavascriptInterface
        public String endFile(String token) {
            return MainActivity.this.endFile(token);
        }

        @JavascriptInterface
        public void cancelFile(String token) {
            MainActivity.this.cancelFile(token);
        }
    }

    @Override
    public void onBackPressed() {
        if (web != null && web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            web.loadUrl("about:blank");
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}
