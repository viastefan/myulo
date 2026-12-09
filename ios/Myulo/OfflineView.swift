import SwiftUI

/// Hinweisseite bei fehlender Verbindung oder Ladefehler — statt weißem Screen.
/// Grund und Button folgen dem Theme (im Dark Mode neutral dunkel,
/// Button-Tinte kehrt sich um: Weiß auf Schwarz → Schwarz auf Weiß).
struct OfflineView: View {
    let onRetry: () -> Void

    var body: some View {
        ZStack {
            Theme.background
                .ignoresSafeArea()
            VStack(spacing: 20) {
                Image("LaunchLogo")
                    .resizable()
                    .scaledToFit()
                    .frame(width: 88, height: 88)
                    .opacity(0.9)
                Text("Keine Verbindung")
                    .font(.title3.weight(.semibold))
                    .foregroundStyle(.primary)
                Text("Myulo braucht kurz Internet. Prüfe deine Verbindung und versuch es noch einmal.")
                    .font(.body)
                    .multilineTextAlignment(.center)
                    .foregroundStyle(.secondary)
                    .padding(.horizontal, 40)
                Button {
                    Haptics.light()
                    onRetry()
                } label: {
                    Text("Erneut versuchen")
                        .font(.body.weight(.semibold))
                        .foregroundStyle(Theme.background)
                        .padding(.horizontal, 28)
                        .padding(.vertical, 12)
                        .background(Color.primary)
                        .clipShape(Capsule())
                }
            }
        }
    }
}
