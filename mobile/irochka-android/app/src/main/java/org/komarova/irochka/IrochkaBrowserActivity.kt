package org.komarova.irochka

import android.app.Activity
import android.graphics.Color
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.view.inputmethod.EditorInfo
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import androidx.activity.ComponentActivity
import org.json.JSONObject
import org.json.JSONTokener
import java.net.URLEncoder

class IrochkaBrowserActivity : ComponentActivity() {
    private lateinit var browser: WebView
    private lateinit var address: EditText
    private lateinit var status: TextView
    private var currentUrl = "https://www.google.com/"

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        currentUrl = safeHttps(intent.getStringExtra(EXTRA_URL)) ?: "https://www.google.com/"
        buildBrowser()
        loadAddress(currentUrl)
    }

    private fun buildBrowser() {
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(Color.rgb(250, 247, 242))
            setPadding(10, 10, 10, 8)
        }
        val addressRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        address = EditText(this).apply {
            singleLine = true
            hint = "Адрес сайта или поисковый запрос"
            imeOptions = EditorInfo.IME_ACTION_GO
            setText(currentUrl)
            textSize = 14f
            setPadding(12, 8, 12, 8)
        }
        val go = Button(this).apply {
            text = "Открыть"
            setOnClickListener { loadAddress(address.text.toString()) }
        }
        addressRow.addView(address, LinearLayout.LayoutParams(0, 52, 1f))
        addressRow.addView(go, LinearLayout.LayoutParams(-2, 52))
        address.setOnEditorActionListener { _, actionId, _ ->
            if (actionId == EditorInfo.IME_ACTION_GO || actionId == EditorInfo.IME_ACTION_DONE) {
                loadAddress(address.text.toString())
                true
            } else false
        }

        val actions = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        val back = Button(this).apply {
            text = "‹"
            contentDescription = "Назад"
            setOnClickListener { if (browser.canGoBack()) browser.goBack() }
        }
        val forward = Button(this).apply {
            text = "›"
            contentDescription = "Вперёд"
            setOnClickListener { if (browser.canGoForward()) browser.goForward() }
        }
        val ask = Button(this).apply {
            text = "Спросить Ирочку о странице"
            setOnClickListener { returnPageToAssistant() }
        }
        actions.addView(back, LinearLayout.LayoutParams(52, 48))
        actions.addView(forward, LinearLayout.LayoutParams(52, 48))
        actions.addView(ask, LinearLayout.LayoutParams(0, 48, 1f))
        status = TextView(this).apply {
            text = "Встроенный браузер · страницы не передаются Ирочке автоматически"
            textSize = 11f
            setTextColor(Color.rgb(105, 94, 112))
            setPadding(4, 5, 4, 7)
        }

        browser = WebView(this)
        browser.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            safeBrowsingEnabled = true
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            allowFileAccess = false
            allowContentAccess = false
            javaScriptCanOpenWindowsAutomatically = false
            setSupportMultipleWindows(false)
            mediaPlaybackRequiresUserGesture = true
        }
        browser.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                val uri = request.url
                if (uri.scheme != "https" || uri.host.isNullOrBlank() || !uri.userInfo.isNullOrBlank()) {
                    status.text = "Разрешены только безопасные HTTPS-страницы."
                    return true
                }
                return false
            }
            override fun onPageStarted(view: WebView, url: String?, favicon: android.graphics.Bitmap?) {
                status.text = "Загружаю страницу…"
                url?.let { address.setText(it) }
            }
            override fun onPageFinished(view: WebView, url: String?) {
                currentUrl = url ?: currentUrl
                address.setText(currentUrl)
                status.text = view.title?.take(100)?.ifBlank { "Страница открыта" } ?: "Страница открыта"
            }
            override fun onReceivedError(view: WebView, request: WebResourceRequest, error: android.webkit.WebResourceError) {
                if (request.isForMainFrame) status.text = "Не удалось открыть страницу: ${error.description}"
            }
        }

        root.addView(addressRow)
        root.addView(actions)
        root.addView(status)
        root.addView(browser, LinearLayout.LayoutParams(-1, 0, 1f))
        setContentView(root)
    }

    private fun loadAddress(raw: String) {
        val value = raw.trim()
        if (value.isBlank()) return
        val target = if (value.startsWith("https://", true)) value
            else if (value.contains('.') && !value.contains(' ')) "https://$value"
            else "https://www.google.com/search?q=" + URLEncoder.encode(value, "UTF-8")
        val safe = safeHttps(target)
        if (safe == null) {
            status.text = "Открываются только безопасные HTTPS-адреса."
            return
        }
        currentUrl = safe
        address.setText(safe)
        browser.loadUrl(safe)
    }

    private fun returnPageToAssistant() {
        status.text = "Подготавливаю текст страницы…"
        val script = "(function(){return JSON.stringify({title:document.title||'',url:location.href,text:(document.body&&document.body.innerText||'').slice(0,10000)});})()"
        browser.evaluateJavascript(script) { raw ->
            try {
                val decoded = JSONTokener(raw ?: "null").nextValue() as? String
                    ?: throw IllegalStateException("Страница не вернула текст.")
                val page = JSONObject(decoded)
                val text = page.optString("text").trim()
                if (text.isBlank()) throw IllegalStateException("На странице нет доступного для чтения текста.")
                val result = intent.apply {
                    putExtra(EXTRA_TITLE, page.optString("title").take(180))
                    putExtra(EXTRA_URL, safeHttps(page.optString("url")) ?: currentUrl)
                    putExtra(EXTRA_TEXT, text.take(10000))
                }
                setResult(Activity.RESULT_OK, result)
                finish()
            } catch (error: Exception) {
                status.text = error.message ?: "Не удалось передать страницу."
            }
        }
    }

    override fun onBackPressed() {
        if (::browser.isInitialized && browser.canGoBack()) browser.goBack() else super.onBackPressed()
    }

    override fun onDestroy() {
        if (::browser.isInitialized) {
            browser.stopLoading()
            browser.destroy()
        }
        super.onDestroy()
    }

    private fun safeHttps(raw: String?): String? {
        val uri = runCatching { android.net.Uri.parse(raw?.trim().orEmpty()) }.getOrNull() ?: return null
        if (uri.scheme != "https" || uri.host.isNullOrBlank() || !uri.userInfo.isNullOrBlank()) return null
        return uri.toString()
    }

    companion object {
        const val EXTRA_URL = "irochka.browser.url"
        const val EXTRA_TITLE = "irochka.browser.title"
        const val EXTRA_TEXT = "irochka.browser.text"
    }
}
