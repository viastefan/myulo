import SwiftUI

/// Hauptnavigation der nativen App: Heute · Matches · Chat · App.
///
/// iOS 26: Die Tab-Bar rendert automatisch in Liquid Glass (Xcode-26-SDK)
/// und minimiert sich beim Scrollen. Auf iOS 17–25 bleibt es die normale
/// System-Tab-Bar — gleicher Aufbau, gleicher Inhalt.
/// Native Screens zuerst; die Web-Ansicht ist der vierte Tab und trägt
/// alle tiefen Flows, bis sie nativ nachgezogen sind.
struct MainTabView: View {
    @EnvironmentObject private var appState: AppState

    var body: some View {
        TabView(selection: $appState.selectedTab) {
            DashboardView()
                .tabItem {
                    Label("Heute", systemImage: "sun.max")
                }
                .tag(AppState.Tab.today)

            MatchesView()
                .tabItem {
                    Label("Matches", systemImage: "target")
                }
                .tag(AppState.Tab.matches)

            ChatEntryView()
                .tabItem {
                    Label("Chat", systemImage: "bubble.left.and.text.bubble.right")
                }
                .tag(AppState.Tab.chat)

            WebAppView()
                .tabItem {
                    Label("App", systemImage: "square.grid.2x2")
                }
                .tag(AppState.Tab.web)
        }
        .tint(.primary)
        .tabBarMinimizeOnScroll()
    }
}

private extension View {
    /// Tab-Bar minimiert sich beim Herunterscrollen (nur iOS 26,
    /// darunter ohne Wirkung).
    @ViewBuilder
    func tabBarMinimizeOnScroll() -> some View {
        if #available(iOS 26.0, *) {
            self.tabBarMinimizeBehavior(.onScrollDown)
        } else {
            self
        }
    }
}
