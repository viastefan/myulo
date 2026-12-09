import SwiftUI

/// Wurzel der App: Beim allerersten Start der minimale Welcome-Screen,
/// danach direkt die native Shell mit Glas-Tab-Bar.
/// (Der frühere reine WebView-Aufbau lebt als Tab „App" in WebAppView.)
struct ContentView: View {
    @StateObject private var appState = AppState()
    @AppStorage("myulo.hasSeenWelcome") private var hasSeenWelcome = false

    var body: some View {
        Group {
            if hasSeenWelcome {
                MainTabView()
            } else {
                WelcomeView {
                    hasSeenWelcome = true
                }
            }
        }
        .environmentObject(appState)
        .task {
            // Push-Berechtigung erst nach kurzem Anlauf abfragen (bessere Annahmequote)
            try? await Task.sleep(nanoseconds: 2_000_000_000)
            await PushManager.shared.requestAuthorizationAndRegister()
        }
    }
}

extension Notification.Name {
    static let myuloOpenURL = Notification.Name("de.myulo.openURL")
}
