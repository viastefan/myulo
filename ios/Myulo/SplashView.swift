import SwiftUI

/// Ladebildschirm der Web-Ansicht: blaue Herz-M-Glyphe auf dem App-Grund
/// (Weiß im Light Mode, neutrales Schwarz im Dark Mode — kein Blaustich,
/// Blau ist nur die Glyphe).
struct SplashView: View {
    var body: some View {
        ZStack {
            Theme.background
                .ignoresSafeArea()
            VStack(spacing: 24) {
                Image("LaunchLogo")
                    .resizable()
                    .scaledToFit()
                    .frame(width: 120, height: 120)
                ProgressView()
                    .tint(.secondary)
            }
        }
    }
}
