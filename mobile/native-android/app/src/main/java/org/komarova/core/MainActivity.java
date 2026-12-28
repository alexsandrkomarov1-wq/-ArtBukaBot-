package org.komarova.core;
import android.Manifest;
import android.app.AlertDialog;
import android.app.DownloadManager;
import android.content.Context;
import android.content.ContentValues;
import android.content.res.ColorStateList;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.BitmapFactory;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.os.Build;
import android.os.Environment;
import android.view.Gravity;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.GeolocationPermissions;
import android.webkit.MimeTypeMap;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.PermissionRequest;
import android.provider.MediaStore;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.JavascriptInterface;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.LinearLayout;
import android.widget.Toast;
import androidx.activity.ComponentActivity;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;
import androidx.core.view.WindowCompat;
import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewClientCompat;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.File;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;
import java.util.List;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONObject;
public final class MainActivity extends ComponentActivity {
    private static final String APP_ORIGIN = "https://localhost";
    private static final int GEO_REQUEST = 7214;
    private WebView webView;
    private View nativeHome;
    private ValueCallback<Uri[]> fileCallback;
    private GeolocationPermissions.Callback geoCallback;
    private String geoOrigin;
    private ActivityResultLauncher<Intent> filePicker;
    private ActivityResultLauncher<String> cameraPermissionRequest;
    private ActivityResultLauncher<String[]> webMediaPermissionRequest;
    private PermissionRequest pendingWebPermission;
    private String[] pendingWebResources;
    private ActivityResultLauncher<Uri> cameraPicker;
    private Uri testPhotoUri;
    @Override protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        filePicker = registerForActivityResult(new ActivityResultContracts.StartActivityForResult(), result -> {
            if (fileCallback == null) return;
            Uri[] selected = WebChromeClient.FileChooserParams.parseResult(result.getResultCode(), result.getData());
            fileCallback.onReceiveValue(selected);
            fileCallback = null;
        });
        cameraPicker = registerForActivityResult(new ActivityResultContracts.TakePicture(), saved -> {
            Uri photo = testPhotoUri;
            testPhotoUri = null;
            if (photo == null) return;
            if (saved) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    ContentValues ready = new ContentValues();
                    ready.put(MediaStore.Images.Media.IS_PENDING, 0);
                    getContentResolver().update(photo, ready, null, null);
                    Toast.makeText(this, "Тестовый снимок сохранён: Галерея → KOMAROVA_CORE/Test", Toast.LENGTH_LONG).show();
                } else {
                    Toast.makeText(this, "Тестовый снимок сохранён в папке приложения Pictures/Test", Toast.LENGTH_LONG).show();
                }
            } else {
                getContentResolver().delete(photo, null, null);
                Toast.makeText(this, "Съёмка отменена, временный файл удалён", Toast.LENGTH_SHORT).show();
            }
        });
        webMediaPermissionRequest = registerForActivityResult(new ActivityResultContracts.RequestMultiplePermissions(), results -> {
            PermissionRequest request = pendingWebPermission;
            String[] resources = pendingWebResources;
            pendingWebPermission = null;
            pendingWebResources = null;
            if (request == null || resources == null) return;
            boolean allowed = true;
            for (String resource : resources) {
                String permission = PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(resource) ? Manifest.permission.RECORD_AUDIO : Manifest.permission.CAMERA;
                if (ContextCompat.checkSelfPermission(this, permission) != PackageManager.PERMISSION_GRANTED) allowed = false;
            }
            if (allowed) request.grant(resources);
            else request.deny();
        });
        cameraPermissionRequest = registerForActivityResult(new ActivityResultContracts.RequestPermission(), granted -> {
            if (granted) launchTestCameraCapture();
            else Toast.makeText(this, "Разрешение камеры не выдано. Снимок не создавался.", Toast.LENGTH_LONG).show();
        });
        buildShell();
        if (savedInstanceState != null) {
            if (webView.restoreState(savedInstanceState) == null) loadRequestedRoute();
        } else loadRequestedRoute();
        // Discover Android APK updates from the permanent GitHub Releases channel.
        checkForAndroidRelease(null);
    }
    private void loadRequestedRoute() {
        String route = getIntent() == null ? "/" : getIntent().getStringExtra("kc_route");
        if (route == null || !route.startsWith("/") || route.contains("..") || route.startsWith("//")) route = "/";
        if ("/".equals(route)) showNativeHome(); else openRoute(route);
    }
    private void openRoute(String route) {
        if (route == null || !route.startsWith("/") || route.contains("..") || route.startsWith("//")) route = "/";
        if ("/".equals(route)) { showNativeHome(); return; }
        nativeHome.setVisibility(View.GONE);
        webView.setVisibility(View.VISIBLE);
        webView.loadUrl(APP_ORIGIN + route);
    }
    private void showNativeHome() {
        if (webView != null) { webView.stopLoading(); webView.setVisibility(View.GONE); }
        if (nativeHome != null) nativeHome.setVisibility(View.VISIBLE);
    }
    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        if (webView != null) loadRequestedRoute();
    }
    private void buildShell() {
        // Keep the app content below Android system bars and the camera cutout.
        WindowCompat.setDecorFitsSystemWindows(getWindow(), true);

        FrameLayout shell = new FrameLayout(this);
        shell.setBackgroundColor(Color.rgb(250, 248, 252));

        webView = new WebView(this);
        configureWebView();
        webView.addJavascriptInterface(new Object() {
            @JavascriptInterface public void closeApp() {
                runOnUiThread(() -> new AlertDialog.Builder(MainActivity.this)
                    .setTitle("Закрыть KOMAROVA_CORE?")
                    .setMessage("Приложение будет закрыто. Все сохранённые данные останутся на устройстве.")
                    .setNegativeButton("Остаться", null)
                    .setPositiveButton("Закрыть", (dialog, which) -> finish())
                    .show());
            }
        }, "KCCoreBridge");
        webView.addJavascriptInterface(new Object() {
            @JavascriptInterface public void chat(String payloadJson, String serverUrl, String apiKey, String callbackId) {
                runOnUiThread(() -> {
                    Uri caller = Uri.parse(webView == null ? "" : webView.getUrl());
                    if (!"https".equals(caller.getScheme()) || !"localhost".equals(caller.getHost()) || callbackId == null || callbackId.length() > 80) {
                        JSONObject denied = new JSONObject();
                        try { denied.put("ok", false).put("error", "PocketPal bridge разрешён только внутренним страницам KOMAROVA_CORE."); }
                        catch (Exception ignored) {}
                        deliverPocketPalCallback(callbackId == null ? "" : callbackId, denied);
                        return;
                    }
                    new Thread(() -> {
                        JSONObject result;
                        try { result = requestPocketPalChat(payloadJson, serverUrl, apiKey); }
                        catch (Exception error) {
                            result = new JSONObject();
                            try { result.put("ok", false).put("error", error.getMessage() == null ? "Не удалось подключиться к PocketPal" : error.getMessage()); }
                            catch (Exception ignored) {}
                        }
                        JSONObject callbackResult = result;
                        runOnUiThread(() -> deliverPocketPalCallback(callbackId, callbackResult));
                    }).start();
                });
            }
        }, "KCPocketPalBridge");
        webView.addJavascriptInterface(new Object() {
            @JavascriptInterface public void chat(String payloadJson, String serverUrl, String pin, String fingerprint, String callbackId) {
                Uri caller = Uri.parse(webView == null ? "" : webView.getUrl());
                if (!"https".equals(caller.getScheme()) || !"localhost".equals(caller.getHost()) || callbackId == null || callbackId.length() > 80) {
                    JSONObject denied = new JSONObject();
                    try { denied.put("ok", false).put("error", "Firn bridge разрешён только внутренним страницам KOMAROVA_CORE."); } catch (Exception ignored) {}
                    deliverFirnCallback(callbackId == null ? "" : callbackId, denied);
                    return;
                }
                new Thread(() -> {
                    JSONObject result;
                    try { result = FirnClient.INSTANCE.chat(MainActivity.this, payloadJson, serverUrl, pin, fingerprint); }
                    catch (Exception error) {
                        result = new JSONObject();
                        try { result.put("ok", false).put("error", error.getMessage() == null ? "Не удалось подключиться к Firn" : error.getMessage()); }
                        catch (Exception ignored) {}
                    }
                    JSONObject callbackResult = result;
                    runOnUiThread(() -> deliverFirnCallback(callbackId, callbackResult));
                }).start();
            }
        }, "KCFirnBridge");
        FrameLayout content = new FrameLayout(this);
        content.addView(webView, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        nativeHome = buildNativeHome();
        content.addView(nativeHome, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        webView.setVisibility(View.GONE);
        shell.addView(content, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));

        // Compact vertical navigation on the left, below the status bar/camera area.
        LinearLayout bar = new LinearLayout(this);
        bar.setOrientation(LinearLayout.VERTICAL);
        bar.setGravity(Gravity.CENTER_HORIZONTAL);
        int sidePadding = dp(4);
        bar.setPadding(sidePadding, sidePadding, sidePadding, sidePadding);
        bar.setElevation(dp(8));

        Button home = new Button(this);
        home.setText("ГЛАВНАЯ");
        styleToolbarButton(home);
        home.setOnClickListener(v -> showNativeHome());
        Button spaces = new Button(this);
        spaces.setText("РАЗДЕЛЫ");
        styleToolbarButton(spaces);
        spaces.setOnClickListener(v -> showSpacesMenu());
        Button back = new Button(this);
        back.setText("НАЗАД");
        styleToolbarButton(back);
        back.setOnClickListener(v -> onBackPressed());

        LinearLayout.LayoutParams navButtonParams = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        navButtonParams.bottomMargin = dp(5);
        bar.addView(home, new LinearLayout.LayoutParams(navButtonParams));
        bar.addView(spaces, new LinearLayout.LayoutParams(navButtonParams));
        bar.addView(back, new LinearLayout.LayoutParams(navButtonParams));

        FrameLayout.LayoutParams navParams = new FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.WRAP_CONTENT, FrameLayout.LayoutParams.WRAP_CONTENT, Gravity.TOP | Gravity.START);
        navParams.leftMargin = dp(6);
        navParams.topMargin = dp(8);
        shell.addView(bar, navParams);
        setContentView(shell);
    }

    private void deliverFirnCallback(String callbackId, JSONObject result) {
        String callback = "(function(){var id=" + JSONObject.quote(callbackId) + ";var data=" + result.toString()
            + ";if(window.KCNativeVoice&&window.KCNativeVoice.resolveFirnChat){window.KCNativeVoice.resolveFirnChat(id,data);}})();";
        if (webView != null) webView.evaluateJavascript(callback, null);
    }

    private void deliverPocketPalCallback(String callbackId, JSONObject result) {
        String callback = "(function(){var id=" + JSONObject.quote(callbackId) + ";var data=" + result.toString()
            + ";if(window.KCNativeVoice&&window.KCNativeVoice.resolvePocketPalChat){window.KCNativeVoice.resolvePocketPalChat(id,data);return;}"
            + "var frames=document.getElementsByTagName('iframe');for(var i=0;i<frames.length;i++){try{var child=frames[i].contentWindow;if(child&&child.KCNativeVoice&&child.KCNativeVoice.resolvePocketPalChat){child.KCNativeVoice.resolvePocketPalChat(id,data);return;}}catch(e){}}})();";
        if (webView != null) webView.evaluateJavascript(callback, null);
    }

    private JSONObject requestPocketPalChat(String payloadJson, String serverUrl, String apiKey) throws Exception {
        Uri uri = Uri.parse(serverUrl == null ? "" : serverUrl.trim());
        String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase(java.util.Locale.ROOT);
        if (!"http".equals(uri.getScheme()) || !(host.equals("127.0.0.1") || host.equals("localhost")) || uri.getPort() < 1024 || uri.getPort() > 65535) {
            throw new IllegalArgumentException("Укажите локальный Server URL PocketPal с портом, например http://127.0.0.1:8080.");
        }
        String base = serverUrl.trim().replaceAll("/+$", "");
        String key = apiKey == null ? "" : apiKey.trim();
        JSONObject models = new JSONObject(requestPocketPalHttp(base + "/v1/models", "GET", null, key));
        JSONArray data = models.optJSONArray("data");
        JSONObject first = data == null ? null : data.optJSONObject(0);
        String model = first == null ? "" : first.optString("id", "");
        if (model.isEmpty()) throw new IOException("PocketPal не сообщает загруженную модель. Загрузите модель и включите Local API server.");
        JSONObject request = new JSONObject(payloadJson);
        request.put("model", model);
        JSONObject response = new JSONObject(requestPocketPalHttp(base + "/v1/chat/completions", "POST", request.toString(), key));
        JSONArray choices = response.optJSONArray("choices");
        JSONObject message = choices == null ? null : choices.optJSONObject(0) == null ? null : choices.optJSONObject(0).optJSONObject("message");
        if (message == null) throw new IOException("PocketPal вернул ответ без message.");
        Object raw = message.opt("content");
        String answer = "";
        if (raw instanceof String) answer = ((String) raw).trim();
        else if (raw instanceof JSONArray) {
            JSONArray parts = (JSONArray) raw;
            StringBuilder combined = new StringBuilder();
            for (int i = 0; i < parts.length(); i++) combined.append(parts.optJSONObject(i) == null ? "" : parts.optJSONObject(i).optString("text", ""));
            answer = combined.toString().trim();
        }
        if (answer.isEmpty()) throw new IOException("PocketPal вернул пустой текст. Проверьте загруженную модель и лимит генерации.");
        return new JSONObject().put("ok", true).put("model", response.optString("model", model)).put("text", answer).put("mode", "pocketpal");
    }

    private String requestPocketPalHttp(String address, String method, String body, String apiKey) throws Exception {
        HttpURLConnection connection = (HttpURLConnection) new URL(address).openConnection();
        try {
            connection.setRequestMethod(method);
            connection.setConnectTimeout(6000);
            connection.setReadTimeout(180000);
            connection.setRequestProperty("Accept", "application/json");
            if (apiKey != null && !apiKey.isEmpty()) connection.setRequestProperty("Authorization", "Bearer " + apiKey);
            if (body != null) {
                connection.setDoOutput(true);
                connection.setRequestProperty("Content-Type", "application/json; charset=utf-8");
                try (java.io.OutputStream output = connection.getOutputStream()) {
                    output.write(body.getBytes(java.nio.charset.StandardCharsets.UTF_8));
                }
            }
            int code = connection.getResponseCode();
            InputStream stream = code >= 200 && code < 300 ? connection.getInputStream() : connection.getErrorStream();
            String response;
            if (stream == null) response = "";
            else try (InputStream input = stream; java.io.ByteArrayOutputStream output = new java.io.ByteArrayOutputStream()) {
                byte[] buffer = new byte[8192];
                int count;
                while ((count = input.read(buffer)) != -1) output.write(buffer, 0, count);
                response = output.toString("UTF-8");
            }
            if (code < 200 || code >= 300) throw new IOException("PocketPal HTTP " + code + ": " + response.substring(0, Math.min(400, response.length())));
            return response;
        } finally { connection.disconnect(); }
    }

    private int dp(float value) { return Math.round(value * getResources().getDisplayMetrics().density); }
    private void addHomeSection(LinearLayout parent, String title) {
        TextView label = new TextView(this);
        label.setText(title);
        label.setTextSize(11);
        label.setTextColor(Color.rgb(139, 113, 143));
        label.setPadding(0, dp(14), 0, dp(4));
        parent.addView(label, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT));
    }
    private Button homeButton(String title, String route) {
        Button button = new Button(this);
        button.setAllCaps(false);
        button.setText(title);
        button.setTextSize(13);
        button.setMinHeight(dp(68));
        button.setTextColor(Color.rgb(54, 45, 59));
        button.setBackgroundTintList(ColorStateList.valueOf(Color.rgb(245, 239, 247)));
        button.setOnClickListener(v -> openRoute(route));
        return button;
    }
    private void addHomeRow(LinearLayout parent, String firstTitle, String firstRoute, String secondTitle, String secondRoute) {
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setGravity(Gravity.CENTER_VERTICAL);
        Button first = homeButton(firstTitle, firstRoute);
        Button second = homeButton(secondTitle, secondRoute);
        LinearLayout.LayoutParams firstParams = new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1);
        firstParams.setMargins(0, 0, dp(5), 0);
        LinearLayout.LayoutParams secondParams = new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1);
        secondParams.setMargins(dp(5), 0, 0, 0);
        row.addView(first, firstParams);
        row.addView(second, secondParams);
        LinearLayout.LayoutParams rowParams = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        rowParams.setMargins(0, 0, 0, dp(8));
        parent.addView(row, rowParams);
    }
    private View buildAssistantEntry() {
        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.HORIZONTAL);
        card.setGravity(Gravity.CENTER_VERTICAL);
        card.setPadding(dp(12), dp(10), dp(12), dp(10));
        GradientDrawable background = new GradientDrawable();
        background.setColor(Color.rgb(244, 239, 248));
        background.setCornerRadius(dp(18));
        background.setStroke(dp(1), Color.rgb(216, 205, 226));
        card.setBackground(background);
        card.setClickable(true);
        card.setFocusable(true);
        card.setContentDescription("Открыть голосового помощника Ирочку с портретом");
        ImageView portrait = new ImageView(this);
        portrait.setContentDescription("Портрет Ирочки");
        portrait.setScaleType(ImageView.ScaleType.CENTER_CROP);
        GradientDrawable portraitBackground = new GradientDrawable();
        portraitBackground.setColor(Color.rgb(238, 229, 244));
        portraitBackground.setCornerRadius(dp(14));
        portrait.setBackground(portraitBackground);
        portrait.setClipToOutline(true);
        try (java.io.InputStream input = getAssets().open("assets/images/ira-board-portrait.webp")) {
            android.graphics.Bitmap bitmap = BitmapFactory.decodeStream(input);
            if (bitmap == null) throw new IOException("Портрет Ирочки не удалось декодировать");
            portrait.setImageBitmap(bitmap);
        } catch (IOException error) {
            portrait.setContentDescription("Портрет Ирочки недоступен в пакете приложения");
        }
        card.addView(portrait, new LinearLayout.LayoutParams(dp(82), dp(82)));
        LinearLayout text = new LinearLayout(this);
        text.setOrientation(LinearLayout.VERTICAL);
        text.setPadding(dp(12), 0, 0, 0);
        TextView name = new TextView(this);
        name.setText("Ирочка");
        name.setTextSize(19);
        name.setTypeface(android.graphics.Typeface.SERIF, android.graphics.Typeface.BOLD);
        name.setTextColor(Color.rgb(68, 54, 83));
        text.addView(name);
        TextView action = new TextView(this);
        action.setText("Открыть голосового помощника · микрофон и разговор");
        action.setTextSize(12);
        action.setTextColor(Color.rgb(91, 82, 99));
        action.setPadding(0, dp(4), 0, 0);
        text.addView(action);
        card.addView(text, new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1));
        card.setOnClickListener(v -> startActivity(new Intent(this, NativeAssistantActivity.class)));
        return card;
    }

    private void requestTestCamera() {
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
            launchTestCameraCapture();
        } else {
            cameraPermissionRequest.launch(Manifest.permission.CAMERA);
        }
    }

    private void launchTestCameraCapture() {
        try {
            Uri output;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentValues values = new ContentValues();
                values.put(MediaStore.Images.Media.DISPLAY_NAME, "KOMAROVA_CORE_TEST_" + System.currentTimeMillis() + ".jpg");
                values.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
                values.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/KOMAROVA_CORE/Test");
                values.put(MediaStore.Images.Media.IS_PENDING, 1);
                output = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values);
                if (output == null) throw new IOException("Android не создал место для тестового снимка.");
            } else {
                File directory = new File(getExternalFilesDir(Environment.DIRECTORY_PICTURES), "Test");
                if (!directory.exists() && !directory.mkdirs()) throw new IOException("Не удалось создать папку Pictures/Test.");
                File photo = new File(directory, "KOMAROVA_CORE_TEST_" + System.currentTimeMillis() + ".jpg");
                output = FileProvider.getUriForFile(this, getPackageName() + ".files", photo);
            }
            testPhotoUri = output;
            cameraPicker.launch(output);
        } catch (Exception error) {
            if (testPhotoUri != null) getContentResolver().delete(testPhotoUri, null, null);
            testPhotoUri = null;
            Toast.makeText(this, "Не удалось открыть камеру: " + (error.getMessage() == null ? "ошибка Android" : error.getMessage()), Toast.LENGTH_LONG).show();
        }
    }

    private View buildNativeHome() {
        ScrollView scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        scroll.setBackgroundColor(Color.rgb(250, 247, 242));
        LinearLayout content = new LinearLayout(this);
        content.setOrientation(LinearLayout.VERTICAL);
        content.setPadding(dp(18), dp(18), dp(18), dp(24));
        TextView eyebrow = new TextView(this);
        eyebrow.setText("KOMAROVA_CORE · МОЙ МИР");
        eyebrow.setTextSize(11);
        eyebrow.setTextColor(Color.rgb(151, 123, 151));
        content.addView(eyebrow);
        TextView title = new TextView(this);
        title.setText("Мой мир");
        title.setTextSize(29);
        title.setTextColor(Color.rgb(47, 39, 51));
        title.setTypeface(android.graphics.Typeface.SERIF);
        title.setPadding(0, dp(5), 0, dp(5));
        content.addView(title);
        TextView intro = new TextView(this);
        intro.setText("Семейная память, личные записи, творчество и путешествия собраны в одном приложении.");
        intro.setTextSize(14);
        intro.setTextColor(Color.rgb(91, 82, 94));
        intro.setPadding(0, 0, 0, dp(12));
        content.addView(intro);
        addHomeSection(content, "ГОЛОСОВОЙ ПОМОЩНИК");
        content.addView(buildAssistantEntry(), new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT));
        addHomeSection(content, "КАМЕРА И ПРОВЕРКА");
        Button cameraTest = homeButton("Сделать тестовый снимок", null);
        cameraTest.setOnClickListener(v -> requestTestCamera());
        content.addView(cameraTest, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT));
        TextView cameraHint = new TextView(this);
        cameraHint.setText("Снимок сохраняется в Галерею в альбом KOMAROVA_CORE/Test. Камера запускается только после нажатия этой кнопки.");
        cameraHint.setTextSize(12);
        cameraHint.setTextColor(Color.rgb(110, 101, 113));
        cameraHint.setPadding(0, dp(4), 0, dp(10));
        content.addView(cameraHint);
        addHomeSection(content, "СЕМЬЯ И ПАМЯТЬ");
        addHomeRow(content, "Семейный фотоальбом", "/media/", "Семейная история", "/family-board/");
        addHomeRow(content, "Календарь событий", "/events/", "Документы", "/documents/");
        Button localArchive = homeButton("Открыть локальный архив устройства", null);
        localArchive.setOnClickListener(v -> startActivity(new Intent(this, NativeArchiveActivity.class)));
        content.addView(localArchive, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT));
        Button localTools = homeButton("Заметки · Календарь · Задачи", null);
        localTools.setOnClickListener(v -> startActivity(new Intent(this, NativeToolsActivity.class)));
        content.addView(localTools, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT));
        addHomeSection(content, "ЗДОРОВЬЕ И ЛИЧНЫЕ ИНСТРУМЕНТЫ");
        addHomeRow(content, "Здоровье и питание", "/health/", "Движение и йога", "/movement/");
        addHomeRow(content, "Гороскоп", "/horoscope/", "Сны и Таро", "/dreams/");
        addHomeSection(content, "ТВОРЧЕСТВО И МЕДИАТЕКА");
        addHomeRow(content, "IRA ART SPACE", "/ira-art/", "Художественная галерея", "/art-gallery/");
        addHomeRow(content, "Книги и аудиокниги", "/books/", "Музыка", "/music/");
        addHomeRow(content, "Фото, видео и плеер", "/media-player/", "Рабочее пространство", "/workspace/");
        addHomeSection(content, "ОБНОВЛЕНИЯ ПРИЛОЖЕНИЯ");
        Button updateButton = homeButton("Проверить обновление Android APK", null);
        updateButton.setOnClickListener(v -> checkForAndroidRelease(updateButton));
        content.addView(updateButton, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT));
        TextView updateHint = new TextView(this);
        updateHint.setText("Если доступна новая версия, скачайте её и подтвердите установку.");
        updateHint.setTextSize(12);
        updateHint.setTextColor(Color.rgb(110, 101, 113));
        content.addView(updateHint);
        Button exitButton = homeButton("⏻  Закрыть приложение", null);
        exitButton.setOnClickListener(v -> new AlertDialog.Builder(this)
            .setTitle("Закрыть KOMAROVA_CORE?")
            .setMessage("Сохранённые данные останутся на устройстве.")
            .setNegativeButton("Остаться", null)
            .setPositiveButton("Закрыть", (dialog, which) -> finish())
            .show());
        content.addView(exitButton, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT));
        addHomeSection(content, "ПУТЕШЕСТВИЯ И СИСТЕМА");
        addHomeRow(content, "Путешествия", "/travel/", "Карты и прогулки", "/cartography/");
        addHomeRow(content, "Настройки", "/settings/", "Состояние системы", "/status/");
        scroll.addView(content, new ScrollView.LayoutParams(ScrollView.LayoutParams.MATCH_PARENT, ScrollView.LayoutParams.WRAP_CONTENT));
        return scroll;
    }


    private void checkForAndroidRelease(Button button) {
        if (button != null) button.setEnabled(false);
        if (button != null) Toast.makeText(this, "Проверяем GitHub Releases…", Toast.LENGTH_SHORT).show();
        new Thread(() -> {
            String error = null;
            String selectedTag = null;
            String selectedUrl = null;
            String selectedVersionName = null;
            int selectedCode = -1;
            try {
                HttpURLConnection connection = (HttpURLConnection) new URL(
                    "https://api.github.com/repos/alexsandrkomarov1-wq/-ArtBukaBot-/releases?per_page=100"
                ).openConnection();
                connection.setRequestMethod("GET");
                connection.setConnectTimeout(12000);
                connection.setReadTimeout(12000);
                connection.setRequestProperty("Accept", "application/vnd.github+json");
                connection.setRequestProperty("X-GitHub-Api-Version", "2022-11-28");
                try {
                    int responseCode = connection.getResponseCode();
                    if (responseCode < 200 || responseCode >= 300) throw new IllegalStateException("GitHub HTTP " + responseCode);
                    StringBuilder body = new StringBuilder();
                    try (java.io.BufferedReader reader = new java.io.BufferedReader(
                        new java.io.InputStreamReader(connection.getInputStream(), java.nio.charset.StandardCharsets.UTF_8))) {
                        String line;
                        while ((line = reader.readLine()) != null) body.append(line);
                    }
                    JSONArray releases = new JSONArray(body.toString());
                    Pattern tagPattern = Pattern.compile("-code([0-9]+)-run[0-9]+$");
                    Pattern platformTagPattern = Pattern.compile("^platform-run([0-9]+)$");
                    for (int i = 0; i < releases.length(); i++) {
                        JSONObject release = releases.getJSONObject(i);
                        if (release.optBoolean("draft") || release.optBoolean("prerelease")) continue;
                        String tag = release.optString("tag_name", "");
                        Matcher matcher = tagPattern.matcher(tag);
                        Matcher platformMatcher = platformTagPattern.matcher(tag);
                        int code;
                        try {
                            if (tag.startsWith("android-v") && matcher.find()) code = Integer.parseInt(matcher.group(1));
                            else if (platformMatcher.matches()) code = 100000 + Integer.parseInt(platformMatcher.group(1));
                            else continue;
                        } catch (NumberFormatException ignored) { continue; }
                        if (code <= selectedCode) continue;
                        JSONArray assets = release.optJSONArray("assets");
                        if (assets == null) continue;
                        for (int j = 0; j < assets.length(); j++) {
                            JSONObject asset = assets.getJSONObject(j);
                            if (!"Ira-Komarova-Android-Release.apk".equals(asset.optString("name"))) continue;
                            String url = asset.optString("browser_download_url", "");
                            if (url.startsWith("https://github.com/") || url.startsWith("https://objects.githubusercontent.com/")) {
                                selectedCode = code;
                                selectedTag = tag;
                                selectedUrl = url;
                                String versionName = "";
                                if (tag.startsWith("android-v") && tag.contains("-code")) {
                                    versionName = tag.substring("android-v".length(), tag.indexOf("-code"));
                                }
                                if (versionName.isEmpty()) {
                                    Matcher titleVersion = Pattern.compile("(?i)\\bv?([0-9]+\\.[0-9]+\\.[0-9]+)\\b").matcher(release.optString("name", ""));
                                    if (titleVersion.find()) versionName = titleVersion.group(1);
                                }
                                selectedVersionName = versionName;
                            }
                            break;
                        }
                    }
                } finally {
                    connection.disconnect();
                }
            } catch (Exception ex) {
                error = ex.getMessage() == null ? "ошибка сети" : ex.getMessage();
            }
            final String resultError = error;
            final String releaseTag = selectedTag;
            final String releaseUrl = selectedUrl;
            final String releaseVersionName = selectedVersionName;
            final int releaseCode = selectedCode;
            runOnUiThread(() -> {
                if (button != null) button.setEnabled(true);
                if (resultError != null) {
                    if (button != null) Toast.makeText(this, "Не удалось проверить GitHub Releases: " + resultError, Toast.LENGTH_LONG).show();
                    return;
                }
                if (releaseUrl == null || releaseCode < 0) {
                    if (button != null) Toast.makeText(this, "Опубликованного Android APK в GitHub Releases пока нет.", Toast.LENGTH_LONG).show();
                    return;
                }
                int installedCode = 0;
                String installedVersionName = "не определена";
                try {
                    android.content.pm.PackageInfo installedInfo = getPackageManager().getPackageInfo(getPackageName(), 0);
                    installedCode = installedInfo.versionCode;
                    if (installedInfo.versionName != null) installedVersionName = installedInfo.versionName;
                } catch (Exception ignored) { }
                if (releaseCode <= installedCode) {
                    if (button != null) Toast.makeText(this, "Установлена актуальная версия. " + releaseTag, Toast.LENGTH_LONG).show();
                    return;
                }
                new AlertDialog.Builder(this)
                    .setTitle("Доступно обновление KOMAROVA_CORE")
                    .setMessage(releaseTag + "\nТекущая версия: " + installedVersionName + " (code " + installedCode + ")\nНовая версия: " + (releaseVersionName == null || releaseVersionName.isEmpty() ? "не указана" : releaseVersionName) + " (code " + releaseCode + ")"
                        + "\n\nПодписанный APK загружается из постоянного GitHub Releases. Android проверяет, что сертификат совпадает с установленной версией. Установка выполняется поверх текущего приложения; не удаляйте его и не очищайте данные. После загрузки подтвердите установку вручную.")
                    .setNegativeButton("Позже", (dialog, which) -> dialog.dismiss())
                    .setPositiveButton("Обновить", (dialog, which) -> downloadAndroidRelease(releaseUrl, releaseTag))
                    .show();
            });
        }).start();
    }

    private void downloadAndroidRelease(String url, String tag) {
        try {
            if (url == null || !(url.startsWith("https://github.com/") || url.startsWith("https://objects.githubusercontent.com/"))) {
                throw new IllegalArgumentException("Недопустимый адрес APK");
            }
            DownloadManager.Request request = new DownloadManager.Request(Uri.parse(url));
            request.setTitle("KOMAROVA_CORE " + tag);
            request.setDescription("Загрузка подписанного APK из GitHub Releases");
            request.setMimeType("application/vnd.android.package-archive");
            request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
            request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, "KOMAROVA_CORE-" + tag + ".apk");
            DownloadManager manager = (DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE);
            if (manager == null) throw new IllegalStateException("DownloadManager недоступен");
            manager.enqueue(request);
            Toast.makeText(this, "Загрузка APK началась. После завершения откройте уведомление и подтвердите установку.", Toast.LENGTH_LONG).show();
        } catch (Exception ex) {
            Toast.makeText(this, "Не удалось загрузить обновление: " + (ex.getMessage() == null ? "ошибка" : ex.getMessage()), Toast.LENGTH_LONG).show();
        }
    }

    private void styleToolbarButton(Button button) {
        button.setAllCaps(false);
        button.setTextSize(10);
        button.setMinHeight(dp(42));
        button.setMinWidth(0);
        button.setPadding(dp(7), 0, dp(7), 0);
        button.setSingleLine(true);
    }

    private static final class NavEntry {
        final String title;
        final String route;
        final boolean archive;
        final List<NavEntry> children;
        NavEntry(String title, String route, boolean archive, List<NavEntry> children) {
            this.title = title; this.route = route; this.archive = archive; this.children = children;
        }
    }
    private static NavEntry link(String title, String route) { return new NavEntry(title, route, false, Collections.emptyList()); }
    private static NavEntry archiveLink() { return new NavEntry("Локальный семейный архив", null, true, Collections.emptyList()); }
    private static NavEntry section(String title, NavEntry... children) { return new NavEntry(title, null, false, Arrays.asList(children)); }
    private static NavEntry space(String title, NavEntry... sections) { return section(title, sections); }

    private List<NavEntry> createSpacesMenu() {
        return Arrays.asList(
            space("Семья",
                section("Семейная память", link("Семейный фотоальбом", "/media/"), link("Семейная история", "/family-board/"), link("Поколения", "/generations/"), archiveLink()),
                section("Семейные инструменты", link("Семейная карта", "/family-board/#fb-map-panel"), link("Семейный календарь", "/events/"))),
            space("Календарь", section("События и даты", link("Календарь событий", "/events/"), link("Семейные даты", "/family-board/"))),
            space("Документы", section("Библиотека документов", link("Документы", "/documents/"))),
            space("Задачи и заметки", section("Личные инструменты", link("Задачи", "/tasks/"), link("Заметки и истории", "/journalism/"), link("Проекты", "/projects/"))),
            space("Здоровье и питание",
                section("Самочувствие и движение", link("Показатели здоровья", "/health/"), link("Питание и рацион", "/health/#nutrition"), link("Анализы", "/health/#lab-results"), link("Лекарства", "/health/#medication-plan"), link("Сон и восстановление", "/health/#sleep-log"), link("Йога и движение", "/movement/"), link("Водный баланс", "/movement/#tools-title"))),
            space("Личный предсказатель", section("Прогнозы и дневники", link("Гороскоп", "/horoscope/"), link("Таро и небесная карта", "/sky-atlas/"), link("Сны", "/dreams/"), link("Обсерватория", "/observatory/"))),
            space("Творчество", section("Холсты и галереи", link("IRA ART SPACE", "/ira-art/"), link("Мои художественные работы", "/art-gallery/"), link("Картина по номерам", "/ira-art/#pbn-title"))),
            space("Медиатека", section("Фото, видео и файлы", link("Семейный альбом", "/media/"), link("Универсальный медиаплеер", "/media-player/"))),
            space("Плеер и книги", section("Музыка и аудио", link("Музыка", "/music/"), link("Электронные книги и аудиокниги", "/books/"), link("Аудиогиды", "/walks-module/"))),
            space("Путешествия", section("Города и маршруты", link("Путешествия и города", "/travel/"), link("Картография", "/cartography/"), link("Аудиопрогулки", "/walks-module/"), link("Музеи и искусство", "/museums/"))),
            space("Облако и хранилища", section("Подключения", link("Семейный архив и облачные источники", "/media/#archive-storage"), link("Состояние подключений", "/server-control/"))),
            space("Настройки", section("Параметры и доступ", link("Настройки", "/settings/"), link("Личный кабинет", "/account/"), link("Конфиденциальность", "/legal/#privacy"))),
            link("Статус системы", "/status/")
        );
    }

    private void showSpacesMenu() { showMenuLevel("Разделы", createSpacesMenu(), true); }
    private void showMenuLevel(String title, List<NavEntry> entries, boolean root) {
        String[] labels = new String[entries.size()];
        for (int i = 0; i < entries.size(); i++) labels[i] = entries.get(i).title;
        AlertDialog.Builder builder = new AlertDialog.Builder(this).setTitle(title).setItems(labels, (dialog, which) -> {
            NavEntry selected = entries.get(which);
            if (selected.archive) {
                startActivity(new Intent(this, NativeArchiveActivity.class));
            } else if (selected.route != null) {
                openRoute(selected.route);
            } else if (!selected.children.isEmpty()) {
                showMenuLevel(selected.title, selected.children, false);
            }
        }).setPositiveButton("Закрыть", (dialog, which) -> dialog.dismiss());
        if (!root) builder.setNegativeButton("Назад", (dialog, which) -> showSpacesMenu());
        builder.setNeutralButton("Главная", (dialog, which) -> showNativeHome());
        builder.show();
    }

    private void configureWebView() {
        WebView.setWebContentsDebuggingEnabled(false);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setMediaPlaybackRequiresUserGesture(true);
        settings.setSupportMultipleWindows(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSafeBrowsingEnabled(true);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setGeolocationEnabled(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, false);
        WebViewAssetLoader loader = new WebViewAssetLoader.Builder().setDomain("localhost").addPathHandler("/", new SiteAssetsHandler()).build();
        webView.setWebViewClient(new WebViewClientCompat() {
            @Override public android.webkit.WebResourceResponse shouldInterceptRequest(WebView view, android.webkit.WebResourceRequest request) {
                android.webkit.WebResourceResponse response = loader.shouldInterceptRequest(request.getUrl());
                return response != null ? response : super.shouldInterceptRequest(view, request);
            }
            @Override public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                view.evaluateJavascript("(function(){document.documentElement.classList.add('kc-android-app');if(document.body)document.body.classList.add('kc-android-app');var id='kc-native-navigation-style';if(!document.getElementById(id)){var s=document.createElement('style');s.id=id;s.textContent='[data-kc-menu-toggle],[data-kc-menu-drawer],[data-kc-menu-backdrop]{display:none!important}';document.head.appendChild(s);}})();", null);
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, android.webkit.WebResourceRequest request) {
                Uri uri = request.getUrl();
                String scheme = uri.getScheme() == null ? "" : uri.getScheme().toLowerCase();
                if ("https".equals(scheme) && "localhost".equals(uri.getHost())) return false;
                if ("http".equals(scheme) && "127.0.0.1".equals(uri.getHost()) && uri.getPort() == 43871) return false;
                if ("http".equals(scheme) || "https".equals(scheme)) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); }
                    catch (Exception ex) { Toast.makeText(MainActivity.this, "Не удалось открыть внешнюю ссылку", Toast.LENGTH_SHORT).show(); }
                    return true;
                }
                if ("mailto".equals(scheme) || "tel".equals(scheme) || "sms".equals(scheme) || "tg".equals(scheme) || "vk".equals(scheme)) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); }
                    catch (Exception ex) { Toast.makeText(MainActivity.this, "Нет установленного приложения для этого действия", Toast.LENGTH_SHORT).show(); }
                    return true;
                }
                if ("intent".equals(scheme)) {
                    try {
                        Intent external = Intent.parseUri(uri.toString(), Intent.URI_INTENT_SCHEME);
                        if (external.resolveActivity(getPackageManager()) != null) startActivity(external);
                        else {
                            String fallback = external.getStringExtra("browser_fallback_url");
                            if (fallback != null) view.loadUrl(fallback);
                        }
                    } catch (Exception ex) { Toast.makeText(MainActivity.this, "Не удалось открыть внешнюю ссылку", Toast.LENGTH_SHORT).show(); }
                    return true;
                }
                return true;
            }
        });
        webView.setWebChromeClient(new WebChromeClient() {
            @Override public void onPermissionRequest(PermissionRequest request) {
                runOnUiThread(() -> {
                    if (!APP_ORIGIN.equals(request.getOrigin().toString())) { request.deny(); return; }
                    List<String> allowedResources = new java.util.ArrayList<>();
                    List<String> missingPermissions = new java.util.ArrayList<>();
                    for (String resource : request.getResources()) {
                        String permission;
                        if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(resource)) permission = Manifest.permission.RECORD_AUDIO;
                        else if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(resource)) permission = Manifest.permission.CAMERA;
                        else { request.deny(); return; }
                        allowedResources.add(resource);
                        if (ContextCompat.checkSelfPermission(MainActivity.this, permission) != PackageManager.PERMISSION_GRANTED && !missingPermissions.contains(permission)) missingPermissions.add(permission);
                    }
                    if (allowedResources.isEmpty()) { request.deny(); return; }
                    if (missingPermissions.isEmpty()) {
                        request.grant(allowedResources.toArray(new String[0]));
                        return;
                    }
                    if (pendingWebPermission != null) pendingWebPermission.deny();
                    pendingWebPermission = request;
                    pendingWebResources = allowedResources.toArray(new String[0]);
                    webMediaPermissionRequest.launch(missingPermissions.toArray(new String[0]));
                });
            }
            @Override public void onPermissionRequestCanceled(PermissionRequest request) {
                if (pendingWebPermission == request) { pendingWebPermission = null; pendingWebResources = null; }
            }
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                try { filePicker.launch(params.createIntent()); }
                catch (Exception ex) { fileCallback = null; callback.onReceiveValue(null); return false; }
                return true;
            }
            @Override public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback callback) {
                boolean fine = ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED;
                boolean coarse = ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
                if (fine || coarse) callback.invoke(origin, true, false);
                else {
                    geoOrigin = origin;
                    geoCallback = callback;
                    ActivityCompat.requestPermissions(MainActivity.this, new String[]{Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION}, GEO_REQUEST);
                }
            }
        });
        webView.setDownloadListener((url, userAgent, contentDisposition, mimeType, contentLength) -> {
            try {
                String name = android.webkit.URLUtil.guessFileName(url, contentDisposition, mimeType);
                DownloadManager.Request request = new DownloadManager.Request(Uri.parse(url));
                request.setTitle(name);
                request.setMimeType(mimeType);
                String cookie = CookieManager.getInstance().getCookie(url);
                if (cookie != null) request.addRequestHeader("Cookie", cookie);
                request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
                request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, name);
                DownloadManager manager = (DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE);
                if (manager == null) throw new IllegalStateException("DownloadManager unavailable");
                manager.enqueue(request);
                Toast.makeText(this, "Загрузка добавлена в очередь", Toast.LENGTH_SHORT).show();
            } catch (Exception ex) { Toast.makeText(this, "Не удалось начать загрузку", Toast.LENGTH_LONG).show(); }
        });
    }
    private final class SiteAssetsHandler implements WebViewAssetLoader.PathHandler {
        @Override public android.webkit.WebResourceResponse handle(String rawPath) {
            try {
                String path = Uri.decode(rawPath).replace((char) 92, '/');
                while (path.startsWith("/")) path = path.substring(1);
                if (path.isEmpty() || path.endsWith("/")) path += "index.html";
                if (path.contains("../") || path.equals("..")) return error(403, "Forbidden");
                InputStream stream = getAssets().open(path);
                int dot = path.lastIndexOf('.');
                String extension = dot >= 0 ? path.substring(dot + 1).toLowerCase() : "";
                String mime = MimeTypeMap.getSingleton().getMimeTypeFromExtension(extension);
                if (mime == null) {
                    if ("svg".equals(extension)) mime = "image/svg+xml";
                    else if ("webmanifest".equals(extension)) mime = "application/manifest+json";
                    else if ("js".equals(extension)) mime = "text/javascript";
                    else if ("css".equals(extension)) mime = "text/css";
                    else if ("html".equals(extension)) mime = "text/html";
                    else if ("json".equals(extension)) mime = "application/json";
                    else mime = "application/octet-stream";
                }
                String encoding = (mime.startsWith("text/") || mime.contains("javascript") || mime.contains("json") || "image/svg+xml".equals(mime)) ? "UTF-8" : null;
                return new android.webkit.WebResourceResponse(mime, encoding, 200, "OK", Collections.emptyMap(), stream);
            } catch (IOException ex) { return error(404, "Not Found"); }
            catch (Exception ex) { return error(400, "Bad Request"); }
        }
        private android.webkit.WebResourceResponse error(int code, String message) {
            Map<String, String> headers = new HashMap<>();
            headers.put("Cache-Control", "no-store");
            return new android.webkit.WebResourceResponse("text/plain", "UTF-8", code, message, headers, new ByteArrayInputStream(message.getBytes(java.nio.charset.StandardCharsets.UTF_8)));
        }
    }
    @Override public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == GEO_REQUEST && geoCallback != null) {
            boolean granted = false;
            for (int result : grantResults) if (result == PackageManager.PERMISSION_GRANTED) granted = true;
            geoCallback.invoke(geoOrigin, granted, false);
            geoCallback = null;
            geoOrigin = null;
        }
    }
    @Override protected void onSaveInstanceState(Bundle outState) {
        if (webView != null) webView.saveState(outState);
        super.onSaveInstanceState(outState);
    }
    @Override public void onBackPressed() {
        if (nativeHome != null && nativeHome.getVisibility() == View.VISIBLE) { super.onBackPressed(); return; }
        if (webView != null && webView.canGoBack()) webView.goBack();
        else showNativeHome();
    }
    @Override protected void onDestroy() {
        if (fileCallback != null) fileCallback.onReceiveValue(null);
        if (pendingWebPermission != null) pendingWebPermission.deny();
        pendingWebPermission = null;
        pendingWebResources = null;
        if (webView != null) {
            webView.stopLoading();
            webView.setWebChromeClient(null);
            webView.setWebViewClient(null);
            webView.destroy();
        }
        super.onDestroy();
    }
}
