# SevenEditor WebView adapters

The standalone bridge page is built with the demo and is available at `/webview/`.
It is a small editor surface with no marketing site around it, intended for
WKWebView, Android WebView and `react-native-webview`.

This is the **WebView adapter** route. It is not a native ProseMirror view. A
truly native editor would need a separate native implementation of the schema
and command layer.

## Loading the page

```text
https://chang7ming.github.io/SevenEditor/webview/?locale=zh-CN&theme=dark&readonly=0
```

Query parameters:

| Parameter | Values | Description |
| --- | --- | --- |
| `locale` | `en`, `zh-CN` | Editor UI language |
| `theme` | `light`, `dark` | Initial theme |
| `readonly` | `0`, `1` | Initial read-only state |

The page announces itself with:

```json
{ "type": "seven-editor:ready", "payload": { "version": "0.1.0", "locale": "en", "theme": "light", "readOnly": false } }
```

## Native → editor

The simplest route is the synchronous global API (the command returns a value
for `getContent`):

```js
window.SevenEditorBridge.command('setMarkdown', '# Hello from native')
window.SevenEditorBridge.command('setTheme', 'dark')
window.SevenEditorBridge.command('setReadOnly', true)
window.SevenEditorBridge.command('focus')
const content = window.SevenEditorBridge.command('getContent')
```

There is also a message listener for wrappers that cannot inject JS directly:

```js
window.postMessage({
  type: 'seven-editor:command',
  id: 'request-1',
  action: 'getContent',
  payload: null,
}, '*')
```

Available actions: `setMarkdown`, `setHTML`, `setJSON`, `setContent`,
`getMarkdown`, `getHTML`, `getJSON`, `getContent`, `setReadOnly`, `setTheme`,
`focus`.

`setContent` accepts `{ format: 'markdown' | 'html' | 'json', value }`.

## Editor → native

The page posts JSON strings to the first available channel:

- `window.webkit.messageHandlers.SevenEditor.postMessage(text)` (WKWebView)
- `window.AndroidBridge.postMessage(text)` (Android WebView)
- `window.ReactNativeWebView.postMessage(text)` (`react-native-webview`)

Message types:

- `seven-editor:ready` — initial state
- `seven-editor:change` — throttled (180 ms) markdown, character and block counts
- `seven-editor:response` — response to a `seven-editor:command` message

## Reference hosts

- [Swift / WKWebView](./ios/SevenEditorWebView.swift)
- [Kotlin / Android WebView](./android/SevenEditorWebView.kt)
- [React Native / react-native-webview](./react-native/SevenEditorWebView.tsx)

The native classes are reference implementations and are not part of the npm
package. They have no third-party dependencies.
