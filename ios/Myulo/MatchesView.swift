import SwiftUI

/// Matches-Screen: native Karten mit nativem Score-Ring.
/// Daten aus `GET /api/claude/matches` (persönlicher Token, nur lesend).
/// Echte Matches stehen in `matches`, Beispiele getrennt in `examples` —
/// die UI zeigt Beispiele nur mit „Beispiel"-Pille und nie vermischt
/// als echte Treffer.
struct MatchesView: View {
    @EnvironmentObject private var appState: AppState
    @StateObject private var model = MatchesModel()
    @State private var showSettings = false

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 14) {
                    if model.isLoading {
                        ProgressView()
                            .padding(.top, 40)
                    } else if model.matches.isEmpty {
                        emptyState
                    } else {
                        ForEach(model.matches) { match in
                            MatchCard(match: match)
                        }
                    }
                    if !model.examples.isEmpty {
                        Text("Beispiele")
                            .font(.headline)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .padding(.top, 10)
                        ForEach(model.examples) { match in
                            MatchCard(match: match)
                        }
                    }
                }
                .padding(Theme.screenPadding)
            }
            .background(Theme.background)
            .navigationTitle("Matches")
            .navigationBarTitleDisplayMode(.large)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        showSettings = true
                    } label: {
                        Image(systemName: "gearshape")
                    }
                    .accessibilityLabel("Einstellungen")
                }
            }
            .sheet(isPresented: $showSettings) {
                SettingsView()
                    .environmentObject(appState)
            }
            .task { await model.load(hasToken: appState.hasToken) }
            .refreshable { await model.load(hasToken: appState.hasToken) }
        }
    }

    private var emptyState: some View {
        VStack(spacing: 10) {
            Image(systemName: "sparkle.magnifyingglass")
                .font(.system(size: 34))
                .foregroundStyle(.secondary)
            Text(model.errorMessage ?? "Gerade keine neuen Matches.")
                .font(.headline)
                .multilineTextAlignment(.center)
            Text("Neue Projekte aller Plattformen landen hier, sobald sie zu deinem Profil passen.")
                .font(.subheadline)
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center)
        }
        .padding(.top, 48)
        .padding(.horizontal, 12)
    }
}

/// Große Match-Karte: Score-Ring links, Inhalt rechts, Plattform +
/// Status als ruhige Meta-Zeile. Tippen führt in die App-Ansicht
/// (Bewerbung & Details laufen dort — ehrlicher Web-Fallback im
/// gleichen Look, innerhalb der Glas-Navigation).
struct MatchCard: View {
    let match: MatchItem
    @EnvironmentObject private var appState: AppState

    var body: some View {
        Button {
            Haptics.selection()
            appState.openWeb(path: "/app/matches")
        } label: {
            HStack(spacing: 16) {
                ScoreRing(score: match.score, size: 64)
                VStack(alignment: .leading, spacing: 4) {
                    HStack(spacing: 8) {
                        Text(match.title)
                            .font(.body.weight(.semibold))
                            .foregroundStyle(.primary)
                            .lineLimit(2)
                            .multilineTextAlignment(.leading)
                        if match.demo {
                            DemoBadge()
                        }
                    }
                    Text(match.company)
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                        .lineLimit(1)
                    Text(match.meta)
                        .font(.caption)
                        .foregroundStyle(.secondary)
                        .lineLimit(2)
                    HStack(spacing: 6) {
                        Text(match.platform)
                            .font(.caption2.weight(.semibold))
                        Text("·")
                            .foregroundStyle(.secondary)
                        Text(match.status)
                            .font(.caption2)
                            .foregroundStyle(.secondary)
                    }
                    .padding(.top, 2)
                }
                Spacer(minLength: 0)
            }
            .padding(16)
            .glassCard()
        }
        .buttonStyle(.plain)
    }
}

@MainActor
final class MatchesModel: ObservableObject {
    @Published var matches: [MatchItem] = []
    @Published var examples: [MatchItem] = SampleData.matches
    @Published var isLoading = false
    @Published var errorMessage: String?

    func load(hasToken: Bool) async {
        guard hasToken, let token = KeychainStore.loadToken() else {
            matches = []
            examples = SampleData.matches
            return
        }
        isLoading = true
        defer { isLoading = false }
        do {
            let response = try await APIClient.shared.fetchMatches(token: token)
            matches = response.matches
            examples = response.examples
            errorMessage = nil
        } catch APIError.invalidToken {
            matches = []
            examples = SampleData.matches
            errorMessage = "Der hinterlegte Token wird nicht akzeptiert — bitte in den Einstellungen prüfen."
        } catch {
            matches = []
            examples = SampleData.matches
            errorMessage = "Matches konnten gerade nicht geladen werden."
        }
    }
}
