package org.komarova.core

import android.content.Context
import android.util.Base64
import org.json.JSONArray
import org.json.JSONObject
import java.net.URL
import java.security.KeyPairGenerator
import java.security.KeyStore
import java.security.MessageDigest
import java.security.PrivateKey
import java.security.Signature
import java.security.spec.ECGenParameterSpec
import java.util.Locale
import javax.net.ssl.HttpsURLConnection
import javax.net.ssl.SSLContext
import javax.net.ssl.TrustManager
import javax.net.ssl.X509TrustManager
import java.security.cert.X509Certificate

/**
 * Native Firn client for Ira. The server certificate is pinned to the fingerprint
 * shown in Firn's pairing QR; no trust-all TLS mode is used.
 */
object FirnClient {
    private const val PREFS = "ira_firn_connection"
    private const val KEY_ALIAS = "komarova_ira_firn_ed25519_v1"
    private const val CONNECT_TIMEOUT_MS = 8_000
    private const val READ_TIMEOUT_MS = 180_000

    /** Reuse the already paired endpoint and Keystore identity for Auto mode. */
    fun chatPaired(context: Context, payloadJson: String): JSONObject {
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val endpoint = prefs.getString("endpoint", null)
            ?: throw IllegalStateException("Firn ещё не сопряжён с Ирочкой. Выполните одноразовое сопряжение в режиме Firn.")
        val fingerprint = prefs.getString("fingerprint", null)
            ?: throw IllegalStateException("В сохранённом сопряжении Firn отсутствует отпечаток сертификата. Повторите сопряжение по QR.")
        return chat(context, payloadJson, endpoint, "", fingerprint)
    }

    fun chat(context: Context, payloadJson: String, serverUrl: String, pin: String, fingerprint: String): JSONObject {
        val base = validateEndpoint(serverUrl)
        val normalizedFingerprint = normalizeFingerprint(fingerprint)
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val paired = prefs.getString("endpoint", null) == base &&
            prefs.getString("fingerprint", null) == normalizedFingerprint

        val keyPair = ensureKeyPair()
        val publicKey = Base64.encodeToString(keyPair.public.encoded.takeLast(32).toByteArray(), Base64.NO_WRAP)
        if (!paired) {
            if (!pin.matches(Regex("\\d{6}"))) {
                throw IllegalArgumentException("Для первого подключения введите шестизначный PIN из Firn → SRV → Pair a new device.")
            }
            val pairBody = JSONObject()
                .put("clientPublicKey", publicKey)
                .put("pin", pin)
                .put("displayName", "Ирочка · KOMAROVA_CORE")
            val pairResponse = request(base, normalizedFingerprint, "/v1/pair", "POST", pairBody.toString(), null)
            val confirmed = normalizeFingerprint(pairResponse.optString("serverCertFingerprint"))
            if (pairResponse.optString("status") != "paired" || confirmed != normalizedFingerprint) {
                throw SecurityException("Firn не подтвердил отпечаток сертификата из QR-кода. Сопряжение отменено.")
            }
            prefs.edit().putString("endpoint", base).putString("fingerprint", normalizedFingerprint).apply()
        }

        val modelsResponse = request(base, normalizedFingerprint, "/v1/models", "GET", null, keyPair.private to publicKey)
        val models = modelsResponse.optJSONArray("data") ?: JSONArray()
        val model = models.optJSONObject(0)?.optString("id").orEmpty()
        if (model.isBlank()) throw IllegalStateException("Firn доступен, но модель не загружена. Откройте Firn → MDL и нажмите Load.")

        val payload = JSONObject(payloadJson)
        payload.put("model", model)
        payload.put("stream", false)
        val response = request(base, normalizedFingerprint, "/v1/chat/completions", "POST", payload.toString(), keyPair.private to publicKey)
        val choices = response.optJSONArray("choices")
        val message = choices?.optJSONObject(0)?.optJSONObject("message")
            ?: throw IllegalStateException("Firn вернул ответ без message.")
        val answer = message.optString("content").trim()
        if (answer.isBlank()) throw IllegalStateException("Firn вернул пустой ответ.")
        return JSONObject().put("ok", true).put("model", response.optString("model", model))
            .put("text", answer).put("mode", "firn")
    }

    private fun ensureKeyPair(): java.security.KeyPair {
        if (android.os.Build.VERSION.SDK_INT < 33) throw UnsupportedOperationException("Сопряжение Firn через Android Keystore Ed25519 требует Android 13 или новее.")
        val store = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        if (store.containsAlias(KEY_ALIAS)) {
            val certificate = store.getCertificate(KEY_ALIAS)
            val privateKey = store.getKey(KEY_ALIAS, null) as PrivateKey
            return java.security.KeyPair(certificate.publicKey, privateKey)
        }
        val generator = KeyPairGenerator.getInstance("EC", "AndroidKeyStore")
        generator.initialize(
            android.security.keystore.KeyGenParameterSpec.Builder(
                KEY_ALIAS,
                android.security.keystore.KeyProperties.PURPOSE_SIGN or android.security.keystore.KeyProperties.PURPOSE_VERIFY
            ).setAlgorithmParameterSpec(ECGenParameterSpec("Ed25519"))
                .setDigests(android.security.keystore.KeyProperties.DIGEST_NONE)
                .build()
        )
        return generator.generateKeyPair()
    }

    private fun validateEndpoint(value: String): String {
        val uri = android.net.Uri.parse(value.trim().trimEnd('/'))
        val host = uri.host?.lowercase(Locale.ROOT).orEmpty()
        if (uri.scheme != "https" || host.isBlank() || uri.port != 8443 || uri.path.orEmpty().isNotEmpty() ||
            uri.query != null || uri.fragment != null || uri.userInfo != null) {
            throw IllegalArgumentException("Укажите адрес Firn из QR-кода, например https://192.168.1.42:8443.")
        }
        return "https://$host:8443"
    }

    private fun normalizeFingerprint(value: String): String {
        val normalized = value.replace(":", "").replace(" ", "").uppercase(Locale.ROOT)
        if (!normalized.matches(Regex("[0-9A-F]{64}"))) {
            throw IllegalArgumentException("Отпечаток сертификата должен быть SHA-256 из QR-кода Firn.")
        }
        return normalized.chunked(2).joinToString(":")
    }

    private fun pinnedConnection(base: String, fingerprint: String, path: String): HttpsURLConnection {
        val expected = fingerprint.replace(":", "")
        val trustManager = object : X509TrustManager {
            override fun getAcceptedIssuers(): Array<X509Certificate> = emptyArray()
            override fun checkClientTrusted(chain: Array<out X509Certificate>?, authType: String?) {
                throw SecurityException("Клиентская TLS-аутентификация не поддерживается.")
            }
            override fun checkServerTrusted(chain: Array<out X509Certificate>?, authType: String?) {
                val cert = chain?.firstOrNull() ?: throw SecurityException("Firn не предоставил TLS-сертификат.")
                cert.checkValidity()
                val actual = MessageDigest.getInstance("SHA-256").digest(cert.encoded)
                    .joinToString("") { "%02X".format(it) }
                if (actual != expected) throw SecurityException("TLS-сертификат Firn изменился. Проверьте новый QR-код и выполните сопряжение заново.")
            }
        }
        val ssl = SSLContext.getInstance("TLS").apply { init(null, arrayOf<TrustManager>(trustManager), java.security.SecureRandom()) }
        return (URL(base + path).openConnection() as HttpsURLConnection).apply {
            sslSocketFactory = ssl.socketFactory
            hostnameVerifier = HttpsURLConnection.getDefaultHostnameVerifier()
            connectTimeout = CONNECT_TIMEOUT_MS
            readTimeout = READ_TIMEOUT_MS
            setRequestProperty("Accept", "application/json")
        }
    }

    private fun request(
        base: String,
        fingerprint: String,
        path: String,
        method: String,
        body: String?,
        credentials: Pair<PrivateKey, String>?
    ): JSONObject {
        val connection = pinnedConnection(base, fingerprint, path)
        try {
            connection.requestMethod = method
            credentials?.let { (privateKey, publicKey) ->
                val timestamp = (System.currentTimeMillis() / 1000L).toString()
                val signature = Signature.getInstance("Ed25519").run {
                    initSign(privateKey)
                    update("Firn-Ed25519:$timestamp".toByteArray(Charsets.UTF_8))
                    Base64.encodeToString(sign(), Base64.NO_WRAP)
                }
                connection.setRequestProperty("Authorization", "Firn-Ed25519 $publicKey $signature $timestamp")
            }
            if (body != null) {
                connection.doOutput = true
                connection.setRequestProperty("Content-Type", "application/json; charset=utf-8")
                connection.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
            }
            val code = connection.responseCode
            val stream = if (code in 200..299) connection.inputStream else connection.errorStream
            val text = stream?.bufferedReader(Charsets.UTF_8)?.use { it.readText() }.orEmpty()
            if (code !in 200..299) {
                val detail = runCatching { JSONObject(text).optString("error", text) }.getOrDefault(text)
                throw IllegalStateException("Firn HTTP $code: ${detail.take(350)}")
            }
            return JSONObject(text)
        } finally {
            connection.disconnect()
        }
    }
}
