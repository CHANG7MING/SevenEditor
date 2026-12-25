import React, { forwardRef, useCallback, useImperativeHandle, useRef } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'
import { WebView } from 'react-native-webview'
import type { WebViewMessageEvent } from 'react-native-webview'

export interface SevenEditorContent {
  markdown: string
  html: string
  json: unknown
  characters: number
  blocks: number
  readOnly: boolean
}

export interface SevenEditorChange {
  markdown: string
  characters: number
  blocks: number
  readOnly: boolean
}

export interface SevenEditorWebViewHandle {
  setMarkdown: (markdown: string) => void
  setHTML: (html: string) => void
  setJSON: (json: unknown) => void
  setReadOnly: (readOnly: boolean) => void
  setTheme: (theme: 'light' | 'dark') => void
  focus: () => void
  getContent: () => void
}

export interface SevenEditorWebViewProps {
  /** Base URL of the bridge page, e.g. https://example.com/webview/ */
  url: string
  locale?: 'en' | 'zh-CN'
  theme?: 'light' | 'dark'
  readOnly?: boolean
  style?: StyleProp<ViewStyle>
  onReady?: () => void
  onChange?: (change: SevenEditorChange) => void
  onContent?: (content: SevenEditorContent) => void
  onError?: (message: string) => void
}

/**
 * react-native-webview host for SevenEditor's `/webview/` bridge page.
 * Install `react-native-webview` in your app and load the bridge page over
 * HTTPS (or localhost during development).
 */
export const SevenEditorWebView = forwardRef<
  SevenEditorWebViewHandle,
  SevenEditorWebViewProps
>(function SevenEditorWebView(
  {
    url,
    locale = 'en',
    theme = 'light',
    readOnly = false,
    style,
    onReady,
    onChange,
    onContent,
    onError,
  },
  ref,
) {
  const webRef = useRef<WebView>(null)
  const requestId = useRef(0)

  const send = useCallback((action: string, payload: unknown = null) => {
    const script =
      `window.SevenEditorBridge && window.SevenEditorBridge.command(` +
      `${JSON.stringify(action)}, ${JSON.stringify(payload ?? null)}); true;`
    webRef.current?.injectJavaScript(script)
  }, [])

  useImperativeHandle(
    ref,
    () => ({
      setMarkdown: (markdown) => send('setMarkdown', markdown),
      setHTML: (html) => send('setHTML', html),
      setJSON: (json) => send('setJSON', json),
      setReadOnly: (value) => send('setReadOnly', value),
      setTheme: (value) => send('setTheme', value),
      focus: () => send('focus'),
      getContent: () => {
        requestId.current += 1
        const id = `content-${requestId.current}`
        const script =
          `window.ReactNativeWebView && window.ReactNativeWebView.postMessage(` +
          `JSON.stringify({ type: 'seven-editor:response', id: ${JSON.stringify(id)}, action: 'getContent', ok: true, payload: window.SevenEditorBridge.command('getContent') })); true;`
        webRef.current?.injectJavaScript(script)
      },
    }),
    [send],
  )

  const handleMessage = (event: WebViewMessageEvent) => {
    let message: any
    try {
      message = JSON.parse(event.nativeEvent.data)
    } catch {
      return
    }
    if (message?.type === 'seven-editor:ready') {
      onReady?.()
      return
    }
    if (message?.type === 'seven-editor:change') {
      onChange?.(message.payload as SevenEditorChange)
      return
    }
    if (message?.type === 'seven-editor:response' && message.action === 'getContent') {
      if (message.ok) onContent?.(message.payload as SevenEditorContent)
      else onError?.(String(message.error ?? 'getContent failed'))
    }
  }

  const query = `locale=${encodeURIComponent(locale)}&theme=${encodeURIComponent(theme)}&readonly=${readOnly ? '1' : '0'}`
  const sourceUri = `${url}${url.includes('?') ? '&' : '?'}${query}`

  return (
    <WebView
      ref={webRef}
      source={{ uri: sourceUri }}
      originWhitelist={['*']}
      javaScriptEnabled
      domStorageEnabled
      style={style}
      onMessage={handleMessage}
      onError={(event) => onError?.(event.nativeEvent.description)}
    />
  )
})
