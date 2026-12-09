import Foundation
import UIKit
import UserNotifications

/// Push-Grundgerüst (App-Store-Mehrwert):
/// Berechtigung abfragen, Gerät registrieren, Token an die Myulo-API übergeben.
///
/// ⚠️ PLATZHALTER: Der API-Endpunkt /api/push/register existiert auf der
/// Web-Seite noch nicht. Sobald er gebaut ist, muss hier nichts geändert
/// werden — die App sendet den Token bereits dorthin (Fehlschläge werden
/// still ignoriert und beim nächsten App-Start erneut versucht).
final class PushManager {
    static let shared = PushManager()
    private init() {}

    private static let tokenKey = "de.myulo.apnsToken"
    private static let endpoint = URL(string: "https://myulo-r48e.vercel.app/api/push/register")!

    /// Aktuell gespeicherter APNs-Token (Hex), falls vorhanden.
    var storedToken: String? {
        UserDefaults.standard.string(forKey: Self.tokenKey)
    }

    /// Berechtigung anfragen (nur, wenn noch nicht entschieden) und registrieren.
    @MainActor
    func requestAuthorizationAndRegister() async {
        let center = UNUserNotificationCenter.current()
        let settings = await center.notificationSettings()
        switch settings.authorizationStatus {
        case .notDetermined:
            _ = try? await center.requestAuthorization(options: [.alert, .badge, .sound])
        case .denied:
            return
        default:
            break
        }
        UIApplication.shared.registerForRemoteNotifications()
    }

    /// Vom AppDelegate aufgerufen, sobald Apple einen Token liefert.
    func handle(deviceToken: Data) {
        let token = deviceToken.map { String(format: "%02x", $0) }.joined()
        UserDefaults.standard.set(token, forKey: Self.tokenKey)
        upload(token: token)
    }

    /// Token an die Myulo-API schicken (Platzhalter-Endpunkt, siehe oben).
    private func upload(token: String) {
        var request = URLRequest(url: Self.endpoint)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.httpBody = try? JSONSerialization.data(withJSONObject: [
            "token": token,
            "platform": "ios",
            "bundleId": Bundle.main.bundleIdentifier ?? "de.myulo.app",
        ])
        URLSession.shared.dataTask(with: request) { _, _, _ in
            // Absichtlich still: Endpoint ist Platzhalter, Versand ist best effort.
        }.resume()
    }
}
