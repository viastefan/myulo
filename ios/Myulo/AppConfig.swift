import Foundation

/// Zentrale Konfiguration der App-Hülle.
enum AppConfig {
    /// Startseite der Live-Web-App (Vercel-Deployment).
    /// Nach dem Domain-Umzug einfach auf https://myulo.de ändern.
    static let homeURL = URL(string: "https://myulo-r48e.vercel.app")!

    /// Hosts, die INNERHALB der WebView bleiben dürfen.
    /// Alles andere (Plattformen, externe Seiten) öffnet im System-Browser.
    static let internalHosts: Set<String> = [
        "myulo-r48e.vercel.app",
        "myulo.de",
        "www.myulo.de",
    ]

    /// Eigener User-Agent-Zusatz, damit die Web-App die native Hülle erkennen kann.
    static let userAgentSuffix = " MyuloApp/1.0 (iOS)"
}
