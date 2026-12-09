import SwiftUI

/// Minimaler Welcome-Screen beim ersten Start (Masterplan-Prinzip:
/// nur Logo, Name, ein Satz — alles zentriert, sonst nichts).
/// Erscheint genau einmal; danach startet die App direkt ins Dashboard.
struct WelcomeView: View {
    let onContinue: () -> Void

    var body: some View {
        ZStack {
            Theme.background
                .ignoresSafeArea()
            VStack(spacing: 0) {
                Spacer()
                Image("LaunchLogo")
                    .resizable()
                    .scaledToFit()
                    .frame(width: 104, height: 104)
                Text("Myulo")
                    .font(.system(size: 40, weight: .bold))
                    .tracking(-0.5)
                    .padding(.top, 20)
                Text("Every platform. One view.")
                    .font(.title3)
                    .foregroundStyle(.secondary)
                    .padding(.top, 6)
                Spacer()
                Button {
                    Haptics.selection()
                    onContinue()
                } label: {
                    Text("Los geht's")
                        .font(.body.weight(.semibold))
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 6)
                }
                .glassProminentButton()
                .tint(.primary)
                .padding(.horizontal, Theme.screenPadding)
                .padding(.bottom, 28)
            }
        }
    }
}
