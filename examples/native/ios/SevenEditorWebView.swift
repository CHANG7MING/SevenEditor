import UIKit
import WebKit

/// A small WKWebView host for SevenEditor's `/webview/` bridge page.
final class SevenEditorWebView: UIView, WKScriptMessageHandler {
    let webView: WKWebView
    var onMessage: (([String: Any]) -> Void)?

    init(url: URL) {
        let configuration = WKWebViewConfiguration()
        webView = WKWebView(frame: .zero, configuration: configuration)
        super.init(frame: .zero)
        configuration.userContentController.add(self, name: "SevenEditor")
        webView.translatesAutoresizingMaskIntoConstraints = false
        addSubview(webView)
        NSLayoutConstraint.activate([
            webView.leadingAnchor.constraint(equalTo: leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: trailingAnchor),
            webView.topAnchor.constraint(equalTo: topAnchor),
            webView.bottomAnchor.constraint(equalTo: bottomAnchor),
        ])
        webView.load(URLRequest(url: url))
    }

    required init?(coder: NSCoder) {
        fatalError("init(coder:) has not been implemented")
    }

    func userContentController(
        _ userContentController: WKUserContentController,
        didReceive message: WKScriptMessage
    ) {
        guard message.name == "SevenEditor",
              let text = message.body as? String,
              let data = text.data(using: .utf8),
              let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any]
        else { return }
        onMessage?(json)
    }

    private func json(_ value: Any?) -> String {
        guard let value = value else { return "null" }
        guard let data = try? JSONSerialization.data(withJSONObject: value, options: [.fragmentsAllowed]),
              let text = String(data: data, encoding: .utf8)
        else { return "null" }
        return text
    }

    /// Run a bridge action. Values passed to `getContent` are returned as JSON
    /// through the evaluated JavaScript result.
    func command(_ action: String, payload: Any? = nil) {
        let script = "window.SevenEditorBridge && window.SevenEditorBridge.command(\(json(action)), \(json(payload)))"
        webView.evaluateJavaScript(script)
    }

    func getContent(_ completion: @escaping (String) -> Void) {
        webView.evaluateJavaScript(
            "JSON.stringify(window.SevenEditorBridge && window.SevenEditorBridge.command('getContent'))"
        ) { result, _ in
            completion(result as? String ?? "")
        }
    }
}
