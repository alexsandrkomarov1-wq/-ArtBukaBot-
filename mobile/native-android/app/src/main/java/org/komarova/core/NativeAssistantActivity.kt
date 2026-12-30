package org.komarova.core

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.content.pm.PermissionInfo
import android.net.Uri
import android.os.Bundle
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.webkit.JavascriptInterface
import android.webkit.MimeTypeMap
import android.webkit.PermissionRequest
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.webkit.WebViewAssetLoader
import androidx.webkit.WebViewClientCompat
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.util.Collections
import java.util.Locale

class NativeAssistantActivity : ComponentActivity() {
    private val termuxPackage = "com.termux"
    private val termuxPermission = "com.termux.permission.RUN_COMMAND"
    private val termuxService = "com.termux.app.RunCommandService"
    private val termuxAction = "com.termux.RUN_COMMAND"
    private val termuxBash = "/data/data/com.termux/files/usr/bin/bash"
    private val termuxHome = "/data/data/com.termux/files/home"
    private val runtimeWorker = java.util.concurrent.Executors.newSingleThreadExecutor()
    @Volatile private var modelStartedByCore = false
    @Volatile private var activeLocalServer: String? = null
    private val runtimePrefs by lazy { getSharedPreferences("core_local_runtime", MODE_PRIVATE) }
    private var startAfterTermuxPermission = false

    private val requestTermuxPermission = registerForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
        if (granted && startAfterTermuxPermission) {
            startAfterTermuxPermission = false
            runtimeWorker.execute { startOwnedLocalRuntime() }
        } else if (!granted) {
            startAfterTermuxPermission = false
            notifyModelCallback("onModelError", "Разрешение Run commands in Termux environment не выдано. Локальный сервер не запускался.")
        }
    }
    private var pendingWebPermission: PermissionRequest? = null
    private var waitingForNativeMic = false
    @Volatile private var recognitionStopRequested = false
    private var assistantWebView: WebView? = null
    private var speechRecognizer: SpeechRecognizer? = null
    private var textToSpeech: TextToSpeech? = null
    private var ttsReady = false
    private var pendingSpeech: String? = null

    private val requestMediaPermissions = registerForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { results ->
        val webRequest = pendingWebPermission
        pendingWebPermission = null
        if (webRequest != null) {
            val audioGranted = !webRequest.resources.contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE) ||
                results[Manifest.permission.RECORD_AUDIO] == true ||
                ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED
            val videoGranted = !webRequest.resources.contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE) ||
                results[Manifest.permission.CAMERA] == true ||
                ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED
            if (audioGranted && videoGranted) webRequest.grant(webRequest.resources.filter {
                it == PermissionRequest.RESOURCE_AUDIO_CAPTURE || it == PermissionRequest.RESOURCE_VIDEO_CAPTURE
            }.toTypedArray()) else webRequest.deny()
        }
    }

    private val requestAudioPermission = registerForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
        if (waitingForNativeMic) {
            waitingForNativeMic = false
            if (granted) startNativeRecognition() else notifyJsError("Разрешение на микрофон не выдано")
        }
    }

    inner class NativeVoiceBridge {
        @JavascriptInterface
        fun chat(payloadJson: String, serverUrl: String, apiKey: String, callbackId: String) {
            Thread {
                val result = runCatching {
                    requestPocketPalChat(payloadJson, serverUrl, apiKey)
                }.getOrElse { error ->
                    JSONObject().put("ok", false).put("error", error.message ?: "Не удалось подключиться к PocketPal")
                }
                val callback = "window.KCNativeVoice&&window.KCNativeVoice.resolvePocketPalChat&&window.KCNativeVoice.resolvePocketPalChat(${JSONObject.quote(callbackId)},$result)"
                assistantWebView?.post { assistantWebView?.evaluateJavascript(callback, null) }
            }.start()
        }

        @JavascriptInterface
        fun analyzeImage(payloadJson: String, serverUrl: String, callbackId: String) {
            if (callbackId.isBlank() || callbackId.length > 80 || payloadJson.length > 12_000_000) return
            runtimeWorker.execute {
                val result = runCatching {
                    val baseUri = Uri.parse(serverUrl.trim().trimEnd('/'))
                    val host = baseUri.host?.lowercase(Locale.ROOT)
                    if (baseUri.scheme != "http" || host !in setOf("127.0.0.1", "localhost") || baseUri.port !in 1024..65535) {
                        throw SecurityException("Зрение Ирочки разрешено подключать только к локальному серверу 127.0.0.1/localhost.")
                    }
                    val base = serverUrl.trim().trimEnd('/')
                    ensureVisionRuntime(base)
                    val request = JSONObject(payloadJson)
                    if (request.optString("model").isBlank()) {
                        val models = JSONObject(requestPocketPalHttp("${base}/v1/models", "GET", null, ""))
                        val entries = models.optJSONArray("data") ?: models.optJSONArray("models")
                        val first = entries?.optJSONObject(0)
                        val model = first?.let { it.optString("id", it.optString("name", "")) }.orEmpty()
                        if (model.isBlank()) throw IOException("Локальный сервер зрения не сообщил ID модели в /v1/models.")
                        request.put("model", model)
                    }
                    val response = JSONObject(requestPocketPalHttp("${base}/v1/chat/completions", "POST", request.toString(), ""))
                    val message = response.optJSONArray("choices")?.optJSONObject(0)?.optJSONObject("message")
                        ?: throw IOException("Визуальная модель вернула ответ без message.")
                    val raw = message.opt("content")
                    val answer = when (raw) {
                        is String -> raw
                        is org.json.JSONArray -> buildString {
                            for (index in 0 until raw.length()) append(raw.optJSONObject(index)?.optString("text").orEmpty())
                        }
                        else -> ""
                    }.trim()
                    if (answer.isBlank()) throw IOException("Визуальная модель вернула пустой результат.")
                    JSONObject().put("ok", true).put("model", response.optString("model", "local-vision")).put("text", answer).put("mode", "local-vision")
                }.getOrElse { error ->
                    JSONObject().put("ok", false).put("error", error.message ?: "Не удалось выполнить локальный визуальный анализ.")
                }
                val callback = "window.KCIraVision&&window.KCIraVision.resolveNativeAnalysis(${JSONObject.quote(callbackId)},$result)"
                assistantWebView?.post { assistantWebView?.evaluateJavascript(callback, null) }
            }
        }

        @JavascriptInterface
        fun refreshModelStatus() {
            runtimeWorker.execute {
                val active = discoverLocalModel()
                if (active == null && modelStartedByCore) {
                    modelStartedByCore = false
                    runtimePrefs.edit().putBoolean("termux_owned", false).apply()
                }
                if (active == null) notifyModelCallback("onModelStopped", "Локальный ИИ выключен.")
                else if (modelStartedByCore) notifyModelCallback("onModelStarted", "Собственный локальный ИИ уже работает: ${active.second}.")
                else notifyModelCallback("onExternalModel", "Обнаружена внешняя локальная модель: ${active.second}. Её процесс управляется другим приложением.")
            }
        }

        @JavascriptInterface
        fun toggleModel() {
            runtimeWorker.execute {
                var active = discoverLocalModel()
                if (modelStartedByCore && active == null) {
                    modelStartedByCore = false
                    runtimePrefs.edit().putBoolean("termux_owned", false).apply()
                }
                if (active != null && !modelStartedByCore) {
                    notifyModelCallback("onExternalModel", "Найдена уже работающая локальная модель: ${active.second}. Подключаю чат, но не останавливаю чужой процесс.")
                    return@execute
                }
                if (modelStartedByCore) {
                    val result = runCatching {
                        runTermuxCommand("stop")
                        repeat(15) {
                            Thread.sleep(1000L)
                            if (discoverLocalModel() == null) return@runCatching true
                        }
                        false
                    }
                    if (result.isSuccess && result.getOrNull() == true) {
                        modelStartedByCore = false
                        runtimePrefs.edit().putBoolean("termux_owned", false).apply()
                        notifyModelCallback("onModelStopped", "Собственный локальный сервер KOMAROVA_CORE остановлен.")
                    } else {
                        notifyModelCallback("onModelError", "Termux не подтвердил остановку собственного сервера. Чужие процессы не затрагивались.")
                    }
                    return@execute
                }
                if (active != null) {
                    notifyModelCallback("onExternalModel", "Обнаружена внешняя локальная модель: ${active.second}. Её процесс принадлежит другому приложению.")
                    return@execute
                }
                runOnUiThread { requestTermuxAccessAndStart() }
            }
        }

        @JavascriptInterface
        fun startListening() {
            runOnUiThread {
                if (ContextCompat.checkSelfPermission(this@NativeAssistantActivity, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                    startNativeRecognition()
                } else {
                    waitingForNativeMic = true
                    requestAudioPermission.launch(Manifest.permission.RECORD_AUDIO)
                }
            }
        }

        @JavascriptInterface
        fun speak(text: String) {
            runOnUiThread {
                val message = text.take(1800)
                if (ttsReady) speakNative(message)
                else {
                    pendingSpeech = message
                    assistantWebView?.post {
                        assistantWebView?.evaluateJavascript("window.KCNativeVoice&&window.KCNativeVoice.onTtsQueued&&window.KCNativeVoice.onTtsQueued()", null)
                    }
                }
            }
        }

        @JavascriptInterface
        fun stopListening() {
            runOnUiThread {
                stopNativeRecognition()
                evaluateVoiceCallback("onListeningStopped", "")
            }
        }

        @JavascriptInterface
        fun stopSpeaking() {
            runOnUiThread {
                pendingSpeech = null
                textToSpeech?.stop()
            }
        }
    }

    inner class NativeFirnBridge {
        @JavascriptInterface
        fun chatAuto(payloadJson: String, callbackId: String) {
            if (callbackId.isBlank() || callbackId.length > 80) return
            Thread {
                val result = runCatching {
                    FirnClient.chatPaired(this@NativeAssistantActivity, payloadJson)
                }.getOrElse { error ->
                    JSONObject().put("ok", false).put("error", error.message ?: "Не удалось подключиться к сохранённому Firn")
                }
                val script = "window.KCNativeVoice&&window.KCNativeVoice.resolveFirnChat&&window.KCNativeVoice.resolveFirnChat(${JSONObject.quote(callbackId)},$result)"
                assistantWebView?.post { assistantWebView?.evaluateJavascript(script, null) }
            }.start()
        }

        @JavascriptInterface
        fun chat(payloadJson: String, serverUrl: String, pin: String, fingerprint: String, callbackId: String) {
            if (callbackId.isBlank() || callbackId.length > 80) return
            Thread {
                val result = runCatching {
                    FirnClient.chat(this@NativeAssistantActivity, payloadJson, serverUrl, pin, fingerprint)
                }.getOrElse { error ->
                    JSONObject().put("ok", false).put("error", error.message ?: "Не удалось подключиться к Firn")
                }
                val script = "window.KCNativeVoice&&window.KCNativeVoice.resolveFirnChat&&window.KCNativeVoice.resolveFirnChat(${JSONObject.quote(callbackId)},$result)"
                assistantWebView?.post { assistantWebView?.evaluateJavascript(script, null) }
            }.start()
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        modelStartedByCore = runtimePrefs.getBoolean("termux_owned", false)
        textToSpeech = TextToSpeech(this) { status ->
            ttsReady = status == TextToSpeech.SUCCESS
            if (ttsReady) {
                val language = textToSpeech?.setLanguage(Locale("ru", "RU"))
                if (language == TextToSpeech.LANG_MISSING_DATA || language == TextToSpeech.LANG_NOT_SUPPORTED) {
                    ttsReady = false
                    notifyJsError("На устройстве не установлен русский голос TTS")
                }
                textToSpeech?.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
                    override fun onStart(utteranceId: String?) {
                        if (utteranceId == "ira-assistant") evaluateVoiceCallback("onSpeechStart", "")
                    }
                    override fun onDone(utteranceId: String?) {
                        if (utteranceId == "ira-assistant") evaluateVoiceCallback("onSpeechDone", "")
                    }
                    override fun onError(utteranceId: String?) {
                        evaluateVoiceCallback("onError", "Не удалось воспроизвести голосовой ответ")
                    }
                })
                if (ttsReady) {
                    evaluateVoiceCallback("onTtsReady", "")
                    pendingSpeech?.let { message ->
                        pendingSpeech = null
                        speakNative(message)
                    }
                }
            } else {
                notifyJsError("Не удалось запустить системный синтез речи Android")
            }
        }

        val webView = WebView(this)
        webView.settings.javaScriptEnabled = true
        webView.settings.domStorageEnabled = true
        webView.settings.databaseEnabled = true
        webView.settings.allowFileAccess = false
        webView.settings.allowContentAccess = false
        webView.settings.mixedContentMode = android.webkit.WebSettings.MIXED_CONTENT_NEVER_ALLOW
        webView.settings.mediaPlaybackRequiresUserGesture = true
        webView.settings.safeBrowsingEnabled = true
        webView.addJavascriptInterface(NativeVoiceBridge(), "KCNativeVoiceBridge")
        webView.addJavascriptInterface(NativeFirnBridge(), "KCFirnBridge")

        val loader = WebViewAssetLoader.Builder()
            .setDomain("localhost")
            .addPathHandler("/", SiteAssetsHandler())
            .build()

        webView.webViewClient = object : WebViewClientCompat() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
                val response = loader.shouldInterceptRequest(request.url)
                return response ?: super.shouldInterceptRequest(view, request)
            }

            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                val uri = request.url
                if (uri.scheme == "https" && uri.host == "localhost") return false
                runCatching { startActivity(Intent(Intent.ACTION_VIEW, uri)) }
                return true
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onPermissionRequest(request: PermissionRequest) {
                runOnUiThread {
                    val trustedOrigin = request.origin.scheme == "https" && request.origin.host == "localhost"
                    val wantsAudio = request.resources.contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE)
                    val wantsVideo = request.resources.contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE)
                    val supportedOnly = request.resources.all {
                        it == PermissionRequest.RESOURCE_AUDIO_CAPTURE || it == PermissionRequest.RESOURCE_VIDEO_CAPTURE
                    }
                    if (!trustedOrigin || !supportedOnly || (!wantsAudio && !wantsVideo)) {
                        request.deny()
                        return@runOnUiThread
                    }
                    val missing = buildList {
                        if (wantsAudio && ContextCompat.checkSelfPermission(this@NativeAssistantActivity, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) add(Manifest.permission.RECORD_AUDIO)
                        if (wantsVideo && ContextCompat.checkSelfPermission(this@NativeAssistantActivity, Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) add(Manifest.permission.CAMERA)
                    }
                    if (missing.isEmpty()) {
                        request.grant(request.resources)
                    } else {
                        pendingWebPermission = request
                        requestMediaPermissions.launch(missing.toTypedArray())
                    }
                }
            }
        }

        assistantWebView = webView
        setContentView(webView)
        webView.loadUrl("https://localhost/assistant/?native=1")
    }

    private fun requestTermuxAccessAndStart() {
        if (runCatching { packageManager.getPackageInfo(termuxPackage, 0) }.isFailure) {
            notifyModelCallback("onModelError", "Termux не найден. Установите и один раз откройте Termux; остальные функции Ирочки останутся доступны.")
            return
        }
        val permissionInfo = runCatching { packageManager.getPermissionInfo(termuxPermission, 0) }.getOrNull()
        if (permissionInfo == null || permissionInfo.packageName != termuxPackage) {
            notifyModelCallback("onModelError", "Установленная сборка Termux не объявляет RUN_COMMAND. Android не может выдать это разрешение для запуска команд.")
            return
        }
        if ((permissionInfo.protectionLevel and PermissionInfo.PROTECTION_DANGEROUS) == 0) {
            notifyModelCallback("onModelError", "Termux объявил RUN_COMMAND, но Android не классифицирует его как пользовательское runtime-разрешение. Запуск остановлен.")
            return
        }
        if (ContextCompat.checkSelfPermission(this, termuxPermission) == PackageManager.PERMISSION_GRANTED) {
            runtimeWorker.execute { startOwnedLocalRuntime() }
            return
        }
        startAfterTermuxPermission = true
        notifyModelCallback("onStatusMessage", "Запрашиваю разрешение Samsung «Run commands in Termux environment» для запуска собственного локального ИИ.")
        requestTermuxPermission.launch(termuxPermission)
    }

    private fun startOwnedLocalRuntime() {
        var commandStarted = false
        try {
            val existing = discoverLocalModel()
            if (existing != null) {
                notifyModelCallback("onExternalModel", "Локальная модель уже работает: ${existing.second}. Не запускаю и не останавливаю чужой процесс.")
                return
            }
            if (ContextCompat.checkSelfPermission(this, termuxPermission) != PackageManager.PERMISSION_GRANTED) {
                throw SecurityException("Нет разрешения Android Run commands in Termux environment.")
            }
            runTermuxCommand("start")
            commandStarted = true
            modelStartedByCore = true
            runtimePrefs.edit().putBoolean("termux_owned", true).apply()
            var model: Pair<String, String>? = null
            for (attempt in 0 until 90) {
                Thread.sleep(1000L)
                model = discoverLocalModel()
                if (model != null) break
            }
            val ready = model ?: throw IOException("Termux не поднял локальный сервер за 90 секунд. Проверьте allow-external-apps=true и журнал ~/.komarova-core-runtime/llama-server.log.")
            notifyModelCallback("onModelStarted", "Собственный локальный ИИ запущен через Termux: ${ready.second}.")
        } catch (error: Exception) {
            if (!commandStarted) {
                modelStartedByCore = false
                runtimePrefs.edit().putBoolean("termux_owned", false).apply()
            }
            notifyModelCallback("onModelError", error.message ?: "Не удалось запустить локальный ИИ через Termux.")
        }
    }

    private fun discoverLocalModel(): Pair<String, String>? {
        val ports = listOf(8080, 11434, 1234, 12345, 8000, 8081, 8082)
        val candidates = (listOfNotNull(activeLocalServer) + ports.map { "http://127.0.0.1:$it" }).distinct()
        for (base in candidates) {
            val models = runCatching {
                val connection = URL("$base/v1/models").openConnection() as HttpURLConnection
                try {
                    connection.connectTimeout = 700
                    connection.readTimeout = 1200
                    connection.setRequestProperty("Accept", "application/json")
                    if (connection.responseCode !in 200..299) return@runCatching null
                    val json = JSONObject(connection.inputStream.bufferedReader(Charsets.UTF_8).use { it.readText() })
                    val entries = json.optJSONArray("data") ?: json.optJSONArray("models")
                    val first = entries?.optJSONObject(0)
                    val id = first?.let { it.optString("id", it.optString("name", "")) }.orEmpty().trim()
                    if (id.isBlank()) null else id
                } finally {
                    connection.disconnect()
                }
            }.getOrNull()
            if (!models.isNullOrBlank()) {
                activeLocalServer = base
                return base to models
            }
        }
        return null
    }

    private fun runTermuxCommand(action: String) {
        if (ContextCompat.checkSelfPermission(this, termuxPermission) != PackageManager.PERMISSION_GRANTED) {
            throw SecurityException("Нет разрешения Android на запуск команд Termux.")
        }
        val script = assets.open("termux/komarova-core-llama-control.sh").bufferedReader(Charsets.UTF_8).use { it.readText() }
        val intent = Intent(termuxAction).apply {
            setClassName(termuxPackage, termuxService)
            putExtra("com.termux.RUN_COMMAND_PATH", termuxBash)
            putExtra("com.termux.RUN_COMMAND_ARGUMENTS", arrayOf("-s", "--", action))
            putExtra("com.termux.RUN_COMMAND_STDIN", script)
            putExtra("com.termux.RUN_COMMAND_WORKDIR", termuxHome)
            putExtra("com.termux.RUN_COMMAND_RUNNER", "app-shell")
            putExtra("com.termux.RUN_COMMAND_BACKGROUND", true)
            putExtra("com.termux.RUN_COMMAND_COMMAND_LABEL", if (action == "start") "KOMAROVA_CORE: запуск локального ИИ" else "KOMAROVA_CORE: остановка собственного ИИ")
            putExtra("com.termux.RUN_COMMAND_COMMAND_DESCRIPTION", "Управление собственным llama-server KOMAROVA_CORE. Сервер слушает только 127.0.0.1:8080; процессы других приложений не останавливаются.")
            putExtra("com.termux.RUN_COMMAND_COMMAND_HELP", "Требуется allow-external-apps=true в ~/.termux/termux.properties и разрешение Run commands in Termux environment.")
        }
        if (startService(intent) == null) throw IOException("Android не смог передать команду сервису com.termux.app.RunCommandService.")
    }

    private fun ensureVisionRuntime(base: String) {
        fun ready(): Boolean = runCatching {
            val models = JSONObject(requestPocketPalHttp("$"+"{base}/v1/models", "GET", null, ""))
            val entries = models.optJSONArray("data") ?: models.optJSONArray("models")
            entries != null && entries.length() > 0
        }.getOrDefault(false)
        if (ready()) return
        if (base !in setOf("http://127.0.0.1:8081", "http://localhost:8081")) {
            throw IOException("Визуальный сервер не отвечает на $base. Автозапуск Ирочки настроен на 127.0.0.1:8081.")
        }
        runTermuxVisionCommand("start")
        repeat(30) {
            Thread.sleep(1000L)
            if (ready()) return
        }
        throw IOException("Ирочка не нашла готовую локальную vision-модель. Нужны GGUF-модель с поддержкой изображений и файл mmproj*.gguf в одной папке. Текстовая Qwen 2.5 Instruct не подходит; загрузка не выполнялась.")
    }

    private fun runTermuxVisionCommand(action: String) {
        if (ContextCompat.checkSelfPermission(this, termuxPermission) != PackageManager.PERMISSION_GRANTED) {
            throw SecurityException("Для автоматического запуска локального зрения нужно разрешение Termux «Run commands in Termux environment».")
        }
        val script = assets.open("termux/komarova-core-vision-control.sh").bufferedReader(Charsets.UTF_8).use { it.readText() }
        val intent = Intent(termuxAction).apply {
            setClassName(termuxPackage, termuxService)
            putExtra("com.termux.RUN_COMMAND_PATH", termuxBash)
            putExtra("com.termux.RUN_COMMAND_ARGUMENTS", arrayOf("-s", "--", action))
            putExtra("com.termux.RUN_COMMAND_STDIN", script)
            putExtra("com.termux.RUN_COMMAND_WORKDIR", termuxHome)
            putExtra("com.termux.RUN_COMMAND_RUNNER", "app-shell")
            putExtra("com.termux.RUN_COMMAND_BACKGROUND", true)
            putExtra("com.termux.RUN_COMMAND_COMMAND_LABEL", "KOMAROVA_CORE: запуск локального зрения")
            putExtra("com.termux.RUN_COMMAND_COMMAND_DESCRIPTION", "Запускает отдельную локальную мультимодальную модель на 127.0.0.1:8081. Не скачивает модели и не останавливает чужие процессы.")
            putExtra("com.termux.RUN_COMMAND_COMMAND_HELP", "Поместите совместимую GGUF vision-модель и mmproj*.gguf в одну папку ~/models. Требуется allow-external-apps=true и разрешение RUN_COMMAND.")
        }
        if (startService(intent) == null) throw IOException("Android не смог передать команду запуска локального зрения в Termux.")
    }

    private fun notifyModelCallback(function: String, message: String) {
        val quoted = JSONObject.quote(message)
        assistantWebView?.post {
            assistantWebView?.evaluateJavascript("window.KCNativeVoice&&window.KCNativeVoice.$function&&window.KCNativeVoice.$function($quoted)", null)
        }
    }

    private inner class SiteAssetsHandler : WebViewAssetLoader.PathHandler {
        override fun handle(rawPath: String): WebResourceResponse {
            return try {
                var path = Uri.decode(rawPath).replace('\\', '/')
                while (path.startsWith("/")) path = path.substring(1)
                if (path.isEmpty() || path.endsWith("/")) path += "index.html"
                if (path.contains("../") || path == "..") return errorResponse(403, "Forbidden")
                val stream = assets.open(path)
                val extension = path.substringAfterLast('.', "").lowercase(Locale.ROOT)
                var mime = MimeTypeMap.getSingleton().getMimeTypeFromExtension(extension)
                if (mime == null) mime = when (extension) {
                    "svg" -> "image/svg+xml"
                    "webmanifest" -> "application/manifest+json"
                    "js" -> "text/javascript"
                    "css" -> "text/css"
                    "html" -> "text/html"
                    "json" -> "application/json"
                    else -> "application/octet-stream"
                }
                val encoding = if (mime.startsWith("text/") || mime.contains("javascript") || mime.contains("json") || mime == "image/svg+xml") "UTF-8" else null
                WebResourceResponse(mime, encoding, 200, "OK", Collections.emptyMap(), stream)
            } catch (_: IOException) {
                errorResponse(404, "Not Found")
            }
        }
    }

    private fun errorResponse(status: Int, reason: String) =
        WebResourceResponse("text/plain", "UTF-8", status, reason, Collections.emptyMap(), null)

    private fun requestPocketPalChat(payloadJson: String, serverUrl: String, apiKey: String): JSONObject {
        val baseUri = Uri.parse(serverUrl.trim().trimEnd('/'))
        val host = baseUri.host?.lowercase(Locale.ROOT)
        if (baseUri.scheme != "http" || host !in setOf("127.0.0.1", "localhost") || baseUri.port !in 1024..65535) {
            throw IllegalArgumentException("PocketPal должен быть запущен на этом устройстве. Укажите его локальный Server URL с портом, например http://127.0.0.1:1234.")
        }
        val base = serverUrl.trim().trimEnd('/')
        val auth = apiKey.trim()
        val modelsJson = requestPocketPalHttp("$base/v1/models", "GET", null, auth)
        val modelData = JSONObject(modelsJson).optJSONArray("data")
        val model = modelData?.optJSONObject(0)?.optString("id").orEmpty()
        if (model.isBlank()) throw IOException("PocketPal не сообщает загруженную модель. Загрузите модель и включите Local API server.")
        val request = JSONObject(payloadJson).put("model", model)
        val responseJson = requestPocketPalHttp("$base/v1/chat/completions", "POST", request.toString(), auth)
        val response = JSONObject(responseJson)
        val choices = response.optJSONArray("choices")
        val message = choices?.optJSONObject(0)?.optJSONObject("message")
            ?: throw IOException("PocketPal вернул ответ без message.")
        val raw = message.opt("content")
        val answer = when (raw) {
            is String -> raw
            is org.json.JSONArray -> buildString {
                for (index in 0 until raw.length()) {
                    val part = raw.optJSONObject(index)
                    append(part?.optString("text").orEmpty())
                }
            }
            else -> ""
        }.trim()
        if (answer.isBlank()) throw IOException("PocketPal вернул пустой текст. Проверьте модель и лимит генерации.")
        return JSONObject().put("ok", true).put("model", response.optString("model", model)).put("text", answer).put("mode", "pocketpal")
    }

    private fun requestPocketPalHttp(url: String, method: String, body: String?, apiKey: String): String {
        val connection = java.net.URL(url).openConnection() as java.net.HttpURLConnection
        try {
            connection.requestMethod = method
            connection.connectTimeout = 6000
            connection.readTimeout = 180000
            connection.setRequestProperty("Accept", "application/json")
            if (apiKey.isNotBlank()) connection.setRequestProperty("Authorization", "Bearer $apiKey")
            if (body != null) {
                connection.doOutput = true
                connection.setRequestProperty("Content-Type", "application/json; charset=utf-8")
                connection.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
            }
            val code = connection.responseCode
            val stream = if (code in 200..299) connection.inputStream else connection.errorStream
            val text = stream?.bufferedReader(Charsets.UTF_8)?.use { it.readText() }.orEmpty()
            if (code !in 200..299) throw IOException("PocketPal HTTP $code: ${text.take(400)}")
            return text
        } finally {
            connection.disconnect()
        }
    }

    private fun stopNativeRecognition() {
        recognitionStopRequested = true
        runCatching { speechRecognizer?.cancel() }
        runCatching { speechRecognizer?.destroy() }
        speechRecognizer = null
    }

    private fun startNativeRecognition() {
        // Clear the previous recognizer first: stopNativeRecognition sets the stop flag; the release regression test covers this order.
        stopNativeRecognition()
        recognitionStopRequested = false
        if (!SpeechRecognizer.isRecognitionAvailable(this)) {
            notifyJsError("Системное распознавание речи недоступно. Проверьте голосовые службы Android.")
            return
        }
        runCatching {
            speechRecognizer = SpeechRecognizer.createSpeechRecognizer(this).also { recognizer ->
                recognizer.setRecognitionListener(object : RecognitionListener {
                    override fun onReadyForSpeech(params: Bundle?) { notifyJsListening() }
                    override fun onBeginningOfSpeech() { notifyJsListening() }
                    override fun onRmsChanged(rmsdB: Float) {}
                    override fun onBufferReceived(buffer: ByteArray?) {}
                    override fun onEndOfSpeech() {}
                    override fun onError(error: Int) {
                        val message = when (error) {
                            SpeechRecognizer.ERROR_AUDIO -> "Не удалось получить звук с микрофона."
                            SpeechRecognizer.ERROR_CLIENT -> "Служба распознавания остановила запрос. Нажмите микрофон и повторите."
                            SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS -> "Android не передал разрешение микрофона службе распознавания."
                            SpeechRecognizer.ERROR_NETWORK, SpeechRecognizer.ERROR_NETWORK_TIMEOUT,
                            SpeechRecognizer.ERROR_SERVER, SpeechRecognizer.ERROR_SERVER_DISCONNECTED ->
                                "Служба распознавания речи недоступна. Проверьте системную службу Google/Samsung и языковой пакет русского языка."
                            SpeechRecognizer.ERROR_NO_MATCH, SpeechRecognizer.ERROR_SPEECH_TIMEOUT ->
                                "Речь не распознана. Говорите после сигнала и попробуйте ещё раз."
                            SpeechRecognizer.ERROR_RECOGNIZER_BUSY -> "Служба распознавания уже занята. Повторите через секунду."
                            SpeechRecognizer.ERROR_TOO_MANY_REQUESTS -> "Слишком много запросов к распознаванию. Подождите немного."
                            else -> "Ошибка распознавания речи: $error"
                        }
                        if (!recognitionStopRequested) notifyJsError(message)
                    }
                    override fun onResults(results: Bundle?) {
                        if (recognitionStopRequested) return
                        val transcript = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull().orEmpty()
                        if (transcript.isBlank()) notifyJsError("Речь не распознана") else notifyJsResult(transcript)
                    }
                    override fun onPartialResults(partialResults: Bundle?) {}
                    override fun onEvent(eventType: Int, params: Bundle?) {}
                })
                val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                    putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                    putExtra(RecognizerIntent.EXTRA_LANGUAGE, "ru-RU")
                    putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, "ru-RU")
                    putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1)
                }
                recognizer.startListening(intent)
            }
        }.onFailure { notifyJsError(it.message ?: "Не удалось запустить распознавание речи") }
    }

    private fun speakNative(message: String) {
        val result = textToSpeech?.speak(message, TextToSpeech.QUEUE_FLUSH, null, "ira-assistant")
        if (result == TextToSpeech.ERROR) {
            evaluateVoiceCallback("onError", "Android не смог запустить системный голос")
        }
    }

    private fun evaluateVoiceCallback(function: String, value: String) {
        val quoted = JSONObject.quote(value)
        assistantWebView?.post { assistantWebView?.evaluateJavascript("window.KCNativeVoice&&window.KCNativeVoice.$function($quoted)", null) }
    }
    private fun notifyJsResult(value: String) = evaluateVoiceCallback("onResult", value)
    private fun notifyJsError(value: String) = evaluateVoiceCallback("onError", value)
    private fun notifyJsListening() {
        assistantWebView?.post { assistantWebView?.evaluateJavascript("window.KCNativeVoice&&window.KCNativeVoice.onListening&&window.KCNativeVoice.onListening()", null) }
    }

    override fun onDestroy() {
        pendingWebPermission?.deny()
        pendingWebPermission = null
        pendingSpeech = null
        stopNativeRecognition()
        textToSpeech?.stop()
        textToSpeech?.shutdown()
        textToSpeech = null
        assistantWebView?.let { view -> view.stopLoading(); view.removeJavascriptInterface("KCNativeVoiceBridge"); view.destroy() }
        assistantWebView = null
        runtimeWorker.shutdown()
        super.onDestroy()
    }
}
