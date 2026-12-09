import SwiftUI

/// Die Web-Ansicht als Tab der nativen Shell: die komplette Myulo-Web-App
/// in der WKWebView — hier laufen die tiefen Flows (Profil-Editor,
/// Plattformen, Client-Chat, Bewerbungs-Details), bis sie nativ nachziehen.
/// Sie teilt ihre Sitzung mit den nativen Screens (gleicher Cookie-Store).
struct WebAppView: View {
    @EnvironmentObject private var appState: AppState
    @StateObject private var store = WebViewStore()
    @State private var showShareSheet = false

    var body: some View {
        ZStack {
            WebView(store: store)
                .ignoresSafeArea(.container, edges: [.bottom])

            // Nativer Splash, bis die Web-App das erste Mal geladen hat
            if !store.hasLoadedOnce && !store.loadFailed {
                SplashView()
                    .transition(.opacity)
            }

            // Offline-/Fehler-Hinweis statt weißem Screen
            if store.loadFailed {
                OfflineView { store.reload() }
                    .transition(.opacity)
            }
        }
        .animation(.easeInOut(duration: 0.25), value: store.hasLoadedOnce)
        .animation(.easeInOut(duration: 0.25), value: store.loadFailed)
        // Schwebender Teilen-Button (natives Share Sheet) — neutral in
        // Glas, kein Petrol mehr (Farbregel: Blau nur die Glyphe).
        .overlay(alignment: .bottomTrailing) {
            if store.hasLoadedOnce && !store.loadFailed {
                Button {
                    Haptics.selection()
                    showShareSheet = true
                } label: {
                    Image(systemName: "square.and.arrow.up")
                        .font(.system(size: 17, weight: .semibold))
                        .foregroundStyle(.primary)
                        .frame(width: 48, height: 48)
                        .glassShareButton()
                }
                .padding(.trailing, 16)
                .padding(.bottom, 24)
            }
        }
        .sheet(isPresented: $showShareSheet) {
            if let url = store.currentURL ?? store.webView?.url {
                ShareSheet(items: [url])
            }
        }
        // Nach einem Download die Datei direkt anbieten
        .sheet(isPresented: Binding(
            get: { store.downloadedFileURL != nil },
            set: { if !$0 { store.downloadedFileURL = nil } }
        )) {
            if let fileURL = store.downloadedFileURL {
                ShareSheet(items: [fileURL])
            }
        }
        // Deep-Link aus den nativen Screens (z. B. „Chat öffnen")
        .onChange(of: appState.pendingWebPath) { _, path in
            guard let path else { return }
            appState.pendingWebPath = nil
            store.load(AppConfig.homeURL.appendingPathComponent(path))
        }
        // Push-Tap: URL aus der Benachrichtigung hier öffnen
        .onReceive(NotificationCenter.default.publisher(for: .myuloOpenURL)) { note in
            if let url = note.object as? URL {
                appState.selectedTab = .web
                store.load(url)
            }
        }
    }
}

private extension View {
    /// Runder Glas-Button für den Teilen-Button (iOS 26: echtes Glas,
    /// darunter: Panel-Fläche mit Haarlinie + Schatten).
    @ViewBuilder
    func glassShareButton() -> some View {
        if #available(iOS 26.0, *) {
            self
                .background(Theme.panelElevated.opacity(0.6))
                .glassEffect(.regular.interactive(), in: Circle())
        } else {
            self
                .background(Theme.panelElevated, in: Circle())
                .overlay(Circle().strokeBorder(Theme.hairline, lineWidth: 1))
                .shadow(radius: 6, y: 3)
        }
    }
}

/// Dünne Brücke zum nativen iOS-Share-Sheet.
struct ShareSheet: UIViewControllerRepresentable {
    let items: [Any]

    func makeUIViewController(context: Context) -> UIActivityViewController {
        UIActivityViewController(activityItems: items, applicationActivities: nil)
    }

    func updateUIViewController(_ controller: UIActivityViewController, context: Context) {}
}
