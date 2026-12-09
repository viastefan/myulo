import SwiftUI

/// Hinweisseite bei fehlender Verbindung oder Ladefehler — statt weißem Screen.
struct OfflineView: View {
    let onRetry: () -> Void

    var body: some View {
        ZStack {
            Color.white
                .ignoresSafeArea()
            VStack(spacing: 20) {
                Image("LaunchLogo")
                    .resizable()
                    .scaledToFit()
                    .frame(width: 88, height: 88)
                    .opacity(0.9)
                Text("Keine Verbindung")
                    .font(.title3.weight(.semibold))
                    .foregroundStyle(Color(red: 0.07, green: 0.07, blue: 0.06))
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
                        .foregroundStyle(.white)
                        .padding(.horizontal, 28)
                        .padding(.vertical, 12)
                        .background(Color.black)
                        .clipShape(Capsule())
                }
            }
        }
    }
}
