package org.komarova.core

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Bundle
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.webkit.JavascriptInterface
import android.webkit.PermissionRequest
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import org.json.JSONObject
import java.util.Locale

class NativeAssistantActivity : ComponentActivity() {
    private var pendingWebPermission: PermissionRequest? = null
    private var waitingForNativeMic = false
    private var assistantWebView: WebView? = null
    private var speechRecognizer: SpeechRecognizer? = null
    private var textToSpeech: TextToSpeech? = null
    private var ttsReady = false

    private val requestAudioPermission = registerForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
        val webRequest = pendingWebPermission
        pendingWebPermission = null
        if (webRequest != null) {
            if (granted) webRequest.grant(arrayOf(PermissionRequest.RESOURCE_AUDIO_CAPTURE)) else webRequest.deny()
        } else if (waitingForNativeMic) {
            waitingForNativeMic = false
            if (granted) startNativeRecognition() else notifyJsError("Разрешение на микрофон не выдано")
        }
    }

    inner class NativeVoiceBridge {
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
                if (ttsReady) textToSpeech?.speak(text.take(1800), TextToSpeech.QUEUE_FLUSH, null, "ira-assistant")
                else notifyJsError("Системный русский голос ещё не готов")
            }
        }

        @JavascriptInterface
        fun stopSpeaking() { runOnUiThread { textToSpeech?.stop() } }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        textToSpeech = TextToSpeech(this) { status ->
            ttsReady = status == TextToSpeech.SUCCESS
            if (ttsReady) {
                val language = textToSpeech?.setLanguage(Locale("ru", "RU"))
                if (language == TextToSpeech.LANG_MISSING_DATA || language == TextToSpeech.LANG_NOT_SUPPORTED) {
                    ttsReady = false
                    notifyJsError("На устройстве не установлен русский голос TTS")
                }
                textToSpeech?.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
                    override fun onStart(utteranceId: String?) {}
                    override fun onDone(utteranceId: String?) {
                        if (utteranceId == "ira-assistant") evaluateVoiceCallback("onSpeechDone", "")
                    }
                    override fun onError(utteranceId: String?) {
                        evaluateVoiceCallback("onError", "Не удалось воспроизвести голосовой ответ")
                    }
                })
            }
        }

        val webView = WebView(this)
        webView.settings.javaScriptEnabled = true
        webView.settings.domStorageEnabled = true
        webView.settings.mediaPlaybackRequiresUserGesture = true
        webView.settings.allowFileAccess = false
        webView.settings.allowContentAccess = false
        webView.addJavascriptInterface(NativeVoiceBridge(), "KCNativeVoiceBridge")
        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                if (request.url.host == "alexsandrkomarov1-wq.github.io") return false
                runCatching { startActivity(Intent(Intent.ACTION_VIEW, request.url)) }
                return true
            }
        }
        webView.webChromeClient = object : WebChromeClient() {
            override fun onPermissionRequest(request: PermissionRequest) {
                runOnUiThread {
                    val trustedOrigin = request.origin.host == "alexsandrkomarov1-wq.github.io"
                    val wantsAudio = request.resources.contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE)
                    if (!trustedOrigin || !wantsAudio) request.deny()
                    else if (ContextCompat.checkSelfPermission(this@NativeAssistantActivity, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                        request.grant(arrayOf(PermissionRequest.RESOURCE_AUDIO_CAPTURE))
                    } else {
                        pendingWebPermission = request
                        requestAudioPermission.launch(Manifest.permission.RECORD_AUDIO)
                    }
                }
            }
        }
        assistantWebView = webView
        setContentView(webView)
        webView.loadUrl("https://alexsandrkomarova1-wq.github.io/-ArtBukaBot-/assistant/?native=1")
    }

    private fun startNativeRecognition() {
        if (!SpeechRecognizer.isRecognitionAvailable(this)) {
            notifyJsError("Системное распознавание речи недоступно. Проверьте голосовые службы Android.")
            return
        }
        runCatching {
            speechRecognizer?.destroy()
            speechRecognizer = SpeechRecognizer.createSpeechRecognizer(this).also { recognizer ->
                recognizer.setRecognitionListener(object : RecognitionListener {
                    override fun onReadyForSpeech(params: Bundle?) { notifyJsListening() }
                    override fun onBeginningOfSpeech() { notifyJsListening() }
                    override fun onRmsChanged(rmsdB: Float) {}
                    override fun onBufferReceived(buffer: ByteArray?) {}
                    override fun onEndOfSpeech() {}
                    override fun onError(error: Int) { notifyJsError("Ошибка распознавания речи: $error") }
                    override fun onResults(results: Bundle?) {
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
        speechRecognizer?.cancel()
        speechRecognizer?.destroy()
        speechRecognizer = null
        textToSpeech?.stop()
        textToSpeech?.shutdown()
        textToSpeech = null
        assistantWebView?.let { view -> view.stopLoading(); view.removeJavascriptInterface("KCNativeVoiceBridge"); view.destroy() }
        assistantWebView = null
        super.onDestroy()
    }
}
