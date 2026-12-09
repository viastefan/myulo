import Foundation
import WebKit

/// Geteilter Zustand zwischen SwiftUI-Hülle und WKWebView.
@MainActor
final class WebViewStore: ObservableObject {
    @Published var currentURL: URL?
    @Published var isLoading = true
    @Published var hasLoadedOnce = false
    @Published var loadFailed = false

    /// Datei, die nach einem Download per Share-Sheet angeboten wird.
    @Published var downloadedFileURL: URL?

    weak var webView: WKWebView?

    func reload() {
        loadFailed = false
        if let webView {
            if webView.url != nil {
                webView.reload()
            } else {
                webView.load(URLRequest(url: AppConfig.homeURL))
            }
        }
    }

    func load(_ url: URL) {
        loadFailed = false
        webView?.load(URLRequest(url: url))
    }
}
