import Foundation
import SwiftUI

/// Gemeinsamer Zustand der nativen Shell: Nutzer, Token-Status,
/// Tab-Auswahl und ein optionaler Web-Zielpfad (Deep-Link aus den
/// nativen Screens in die Web-Ansicht, z. B. „Chat öffnen").
@MainActor
final class AppState: ObservableObject {
    enum Tab: Hashable {
        case today
        case matches
        case chat
        case web
    }

    @Published var selectedTab: Tab = .today
    @Published var me: MeProfile?
    @Published var meLoaded = false
    @Published var hasToken: Bool = KeychainStore.loadToken() != nil

    /// Pfad (relativ zur App-Basis), den die Web-Ansicht als Nächstes
    /// öffnen soll — wird von WebAppView konsumiert und geleert.
    @Published var pendingWebPath: String?

    /// Springt in die Web-Ansicht und öffnet dort den gegebenen Pfad
    /// (z. B. "/app" für den Chat, "/app/profil" für den Profil-Editor).
    func openWeb(path: String) {
        pendingWebPath = path
        selectedTab = .web
    }

    /// Lädt das eigene Profil über das geteilte Session-Cookie.
    /// Schlägt der Abruf fehl (nicht angemeldet), bleibt `me` leer —
    /// die Screens zeigen dann ehrlich den Anmelde-Zustand.
    func refreshMe() async {
        do {
            me = try await APIClient.shared.fetchMe()
        } catch {
            me = nil
        }
        meLoaded = true
    }

    func tokenSaved() {
        hasToken = KeychainStore.loadToken() != nil
    }
}
