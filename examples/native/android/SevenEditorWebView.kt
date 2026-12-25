package com.example.seveneditor

import android.annotation.SuppressLint
import android.content.Context
import android.os.Handler
import android.os.Looper
import android.webkit.JavascriptInterface
import android.webkit.WebView
import org.json.JSONArray
import org.json.JSONObject
import org.json.JSONTokener

/** A small Android WebView host for SevenEditor's `/webview/` bridge page. */
@SuppressLint("SetJavaScriptEnabled")
class SevenEditorWebView(context: Context, url: String) : WebView(context) {
    var onMessage: ((JSONObject) -> Unit)? = null
    private val mainHandler = Handler(Looper.getMainLooper())

    private inner class Bridge {
        @JavascriptInterface
        fun postMessage(message: String) {
            val json = runCatching { JSONObject(message) }.getOrNull() ?: return
            mainHandler.post { onMessage?.invoke(json) }
        }
    }

    init {
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        addJavascriptInterface(Bridge(), "AndroidBridge")
        loadUrl(url)
    }

    private fun json(value: Any?): String = when (value) {
        null -> "null"
        is JSONObject, is JSONArray -> value.toString()
        is String -> JSONObject.quote(value)
        is Boolean, is Number -> value.toString()
        else -> JSONObject.quote(value.toString())
    }

    fun command(action: String, payload: Any? = null) {
        val script = "window.SevenEditorBridge && window.SevenEditorBridge.command(" +
            "${JSONObject.quote(action)}, ${json(payload)})"
        evaluateJavascript(script, null)
    }

    fun getContent(completion: (String) -> Unit) {
        evaluateJavascript(
            "JSON.stringify(window.SevenEditorBridge && window.SevenEditorBridge.command('getContent'))"
        ) { raw ->
            val value = runCatching {
                JSONTokener(raw ?: "").nextValue() as? String
            }.getOrNull()
            if (value != null) completion(value)
        }
    }
}
