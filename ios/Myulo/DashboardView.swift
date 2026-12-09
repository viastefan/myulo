import SwiftUI

/// Heute-Dashboard: oben, was heute ansteht — darunter modulare Kacheln,
/// je Rolle besetzt (Freelancer: Top-Matches, Bewerbungen, Antworten;
/// Client: eigene Aufträge, Antworten, neuer Auftrag).
///
/// Daten ehrlich getrennt: Profil aus `/api/me` (Session-Cookie),
/// Matches/Bewerbungen aus den Token-Endpunkten. Ohne Token zeigen die
/// Module Beispiel-Inhalte mit „Beispiel"-Pille plus Verbindungs-Hinweis.
struct DashboardView: View {
    @EnvironmentObject private var appState: AppState
    @StateObject private var model = DashboardModel()
    @State private var showSettings = false

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    header
                    if appState.meLoaded && appState.me == nil {
                        signInCard
                    } else if appState.me?.isClient == true {
                        clientModules
                    } else {
                        freelancerModules
                    }
                    if !appState.hasToken && appState.me != nil {
                        connectCard
                    }
                }
                .padding(Theme.screenPadding)
            }
            .background(Theme.background)
            .navigationTitle("Heute")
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
            .task {
                await appState.refreshMe()
                await model.load(hasToken: appState.hasToken)
            }
            .refreshable {
                await appState.refreshMe()
                await model.load(hasToken: appState.hasToken)
            }
        }
    }

    // MARK: - Kopf

    private var header: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(Date.now.formatted(.dateTime.weekday(.wide).day().month(.wide)))
                .font(.subheadline)
                .foregroundStyle(.secondary)
            Text(greeting)
                .font(.system(size: 30, weight: .bold))
                .tracking(-0.4)
                .lineLimit(2)
        }
        .padding(.bottom, 4)
    }

    private var greeting: String {
        if let name = appState.me?.firstName, !name.isEmpty {
            return "Hallo, \(name)."
        }
        return "Hallo."
    }

    // MARK: - Zustände

    private var signInCard: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("Melde dich an, um deine Matches zu sehen.")
                .font(.headline)
            Text("Die Anmeldung läuft in der App-Ansicht — danach sind auch diese nativen Screens mit deinem Konto verbunden.")
                .font(.subheadline)
                .foregroundStyle(.secondary)
            Button {
                appState.openWeb(path: "/login")
            } label: {
                Text("Anmelden")
                    .font(.body.weight(.semibold))
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 4)
            }
            .glassProminentButton()
            .tint(.primary)
        }
        .padding(18)
        .glassCard()
    }

    private var connectCard: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(spacing: 8) {
                Image(systemName: "key")
                Text("Echte Daten verbinden")
                    .font(.headline)
            }
            Text("Solange kein persönlicher API-Token hinterlegt ist, zeigen Matches und Bewerbungen Beispiele. Den Token erstellst du in der Web-App unter Profil → API-Tokens.")
                .font(.subheadline)
                .foregroundStyle(.secondary)
            Button {
                showSettings = true
            } label: {
                Text("Token hinterlegen")
                    .font(.body.weight(.semibold))
            }
        }
        .padding(18)
        .glassCard()
    }

    // MARK: - Freelancer-Module

    @ViewBuilder
    private var freelancerModules: some View {
        // Top-Matches
        VStack(alignment: .leading, spacing: 12) {
            moduleHeader("Deine Top-Matches", demo: model.usingExamples) {
                appState.selectedTab = .matches
            }
            ForEach(model.topMatches) { match in
                MatchRow(match: match)
            }
        }
        .padding(18)
        .glassCard()

        // Bewerbungen & Antworten
        VStack(alignment: .leading, spacing: 12) {
            moduleHeader("Bewerbungen", demo: model.usingExamples) {
                appState.openWeb(path: "/app/bewerbungen")
            }
            if model.applications.isEmpty {
                Text("Noch keine Bewerbungen.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
            } else {
                HStack(spacing: 20) {
                    stat(value: "\(model.applications.count)", label: "offen")
                    stat(value: "\(model.replyCount)", label: model.replyCount == 1 ? "Antwort" : "Antworten")
                }
                ForEach(model.applications.prefix(3)) { application in
                    ApplicationRow(application: application)
                }
            }
        }
        .padding(18)
        .glassCard()
    }

    // MARK: - Client-Module

    @ViewBuilder
    private var clientModules: some View {
        VStack(alignment: .leading, spacing: 12) {
            moduleHeader("Deine Aufträge", demo: false) {
                appState.openWeb(path: "/app/postings")
            }
            Text("Postings, Bewerbungen und Antworten verwaltest du in der App-Ansicht — sie öffnet sich mit deiner Sitzung, ohne erneute Anmeldung.")
                .font(.subheadline)
                .foregroundStyle(.secondary)
            Button {
                appState.openWeb(path: "/app/postings")
            } label: {
                Text("Aufträge öffnen")
                    .font(.body.weight(.semibold))
            }
        }
        .padding(18)
        .glassCard()

        VStack(alignment: .leading, spacing: 12) {
            moduleHeader("Neuer Auftrag", demo: false) {
                appState.openWeb(path: "/app/posten")
            }
            Text("Beschreibe kurz, wen du suchst — Myulo schlägt passende Freelancer vor, auch für schnelle Quick Jobs.")
                .font(.subheadline)
                .foregroundStyle(.secondary)
            Button {
                appState.openWeb(path: "/app/posten")
            } label: {
                Text("Auftrag erstellen")
                    .font(.body.weight(.semibold))
            }
        }
        .padding(18)
        .glassCard()
    }

    // MARK: - Bausteine

    private func moduleHeader(_ title: String, demo: Bool, action: @escaping () -> Void) -> some View {
        HStack {
            Text(title)
                .font(.headline)
            if demo {
                DemoBadge()
            }
            Spacer()
            Button {
                Haptics.selection()
                action()
            } label: {
                Image(systemName: "chevron.right")
                    .font(.subheadline.weight(.semibold))
                    .foregroundStyle(.secondary)
            }
            .accessibilityLabel("\(title) öffnen")
        }
    }

    private func stat(value: String, label: String) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(value)
                .font(.system(size: 28, weight: .bold, design: .rounded))
            Text(label)
                .font(.caption)
                .foregroundStyle(.secondary)
        }
    }
}

/// Eine Match-Zeile im Dashboard (kompakte Form der Match-Karte).
struct MatchRow: View {
    let match: MatchItem

    var body: some View {
        HStack(spacing: 14) {
            ScoreRing(score: match.score, size: 52)
            VStack(alignment: .leading, spacing: 3) {
                Text(match.title)
                    .font(.subheadline.weight(.semibold))
                    .lineLimit(2)
                Text(match.company)
                    .font(.caption)
                    .foregroundStyle(.secondary)
                    .lineLimit(1)
                Text(match.meta)
                    .font(.caption)
                    .foregroundStyle(.secondary)
                    .lineLimit(1)
            }
            Spacer(minLength: 0)
        }
    }
}

/// Eine Bewerbungs-Zeile mit Status.
struct ApplicationRow: View {
    let application: ApplicationItem

    var body: some View {
        HStack(spacing: 10) {
            Image(systemName: application.hasReply ? "envelope.open" : "paperplane")
                .foregroundStyle(application.hasReply ? Color.primary : Color.secondary)
            VStack(alignment: .leading, spacing: 2) {
                Text(application.jobTitle)
                    .font(.subheadline.weight(.medium))
                    .lineLimit(1)
                Text(application.company)
                    .font(.caption)
                    .foregroundStyle(.secondary)
                    .lineLimit(1)
            }
            Spacer(minLength: 0)
            Text(application.status)
                .font(.caption2.weight(.semibold))
                .foregroundStyle(.secondary)
        }
    }
}

/// Lädt Matches + Bewerbungen (Token) oder fällt ehrlich auf die
/// Beispiel-Daten zurück (UI kennzeichnet sie als „Beispiel").
@MainActor
final class DashboardModel: ObservableObject {
    @Published var topMatches: [MatchItem] = SampleData.matches
    @Published var applications: [ApplicationItem] = SampleData.applications
    @Published var usingExamples = true

    var replyCount: Int { applications.filter(\.hasReply).count }

    func load(hasToken: Bool) async {
        guard hasToken, let token = KeychainStore.loadToken() else {
            topMatches = SampleData.matches
            applications = SampleData.applications
            usingExamples = true
            return
        }
        do {
            let matchesResponse = try await APIClient.shared.fetchMatches(token: token)
            let applicationsResponse = try await APIClient.shared.fetchApplications(token: token)
            // Echte Matches zuerst; Beispiele nur, wenn es keine echten gibt —
            // sie bleiben über ihr demo-Feld gekennzeichnet.
            topMatches = Array((matchesResponse.matches.isEmpty
                ? matchesResponse.examples
                : matchesResponse.matches).prefix(3))
            applications = applicationsResponse.applications
            usingExamples = matchesResponse.matches.isEmpty
        } catch {
            topMatches = SampleData.matches
            applications = SampleData.applications
            usingExamples = true
        }
    }
}
