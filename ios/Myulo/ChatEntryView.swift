import SwiftUI

/// Chat-Einstieg: nativer Screen, der in den Chat der App-Ansicht führt.
/// Der Chat selbst (Verlauf, Streaming, Anhänge) läuft bewusst weiter in
/// der Web-Ansicht — innerhalb derselben Glas-Navigation, mit derselben
/// Sitzung. Dieser Screen ist die native Tür dazu: ein Gedanke, ein Button.
struct ChatEntryView: View {
    @EnvironmentObject private var appState: AppState

    private let suggestions = [
        "Welche neuen Matches habe ich?",
        "Bewerbung für meinen Top-Match schreiben",
        "React-Projekte ab 800 € pro Tag",
    ]

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 18) {
                    Image("LaunchLogo")
                        .resizable()
                        .scaledToFit()
                        .frame(width: 56, height: 56)
                        .padding(.top, 8)
                    Text("Frag Myulo.")
                        .font(.system(size: 30, weight: .bold))
                        .tracking(-0.4)
                    Text("Der Chat kennt deine Matches, Bewerbungen und dein Profil — und erledigt den Rest im Gespräch.")
                        .font(.body)
                        .foregroundStyle(.secondary)

                    VStack(alignment: .leading, spacing: 10) {
                        ForEach(suggestions, id: \.self) { suggestion in
                            Button {
                                Haptics.selection()
                                appState.openWeb(path: "/app")
                            } label: {
                                HStack {
                                    Text(suggestion)
                                        .font(.subheadline.weight(.medium))
                                        .foregroundStyle(.primary)
                                    Spacer()
                                    Image(systemName: "arrow.up.right")
                                        .font(.caption.weight(.semibold))
                                        .foregroundStyle(.secondary)
                                }
                                .padding(.horizontal, 16)
                                .padding(.vertical, 13)
                                .glassCard(cornerRadius: 16)
                            }
                            .buttonStyle(.plain)
                        }
                    }

                    Button {
                        Haptics.selection()
                        appState.openWeb(path: "/app")
                    } label: {
                        Text("Chat öffnen")
                            .font(.body.weight(.semibold))
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 6)
                    }
                    .glassProminentButton()
                    .tint(.primary)
                    .padding(.top, 6)
                }
                .padding(Theme.screenPadding)
            }
            .background(Theme.background)
            .navigationTitle("Chat")
            .navigationBarTitleDisplayMode(.large)
        }
    }
}
