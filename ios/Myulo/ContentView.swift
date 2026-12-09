import SwiftUI

struct ContentView: View {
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
        // Schwebender Teilen-Button (natives Share Sheet)
        .overlay(alignment: .bottomTrailing) {
            if store.hasLoadedOnce && !store.loadFailed {
                Button {
                    Haptics.selection()
                    showShareSheet = true
                } label: {
                    Image(systemName: "square.and.arrow.up")
                        .font(.system(size: 17, weight: .semibold))
                        .foregroundStyle(.white)
                        .frame(width: 48, height: 48)
                        .background(Color(red: 0.039, green: 0.361, blue: 0.388)) // Petrol #0A5C63
                        .clipShape(Circle())
                        .shadow(radius: 6, y: 3)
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
        // Push-Tap: URL aus der Benachrichtigung in der WebView öffnen
        .onReceive(NotificationCenter.default.publisher(for: .myuloOpenURL)) { note in
            if let url = note.object as? URL {
                store.load(url)
            }
        }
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

/// Dünne Brücke zum nativen iOS-Share-Sheet.
struct ShareSheet: UIViewControllerRepresentable {
    let items: [Any]

    func makeUIViewController(context: Context) -> UIActivityViewController {
        UIActivityViewController(activityItems: items, applicationActivities: nil)
    }

    func updateUIViewController(_ controller: UIActivityViewController, context: Context) {}
}
