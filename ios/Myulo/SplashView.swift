import SwiftUI

/// Nativer Startbildschirm in der App: Petrol-Herz-M auf Weiß.
struct SplashView: View {
    var body: some View {
        ZStack {
            Color.white
                .ignoresSafeArea()
            VStack(spacing: 24) {
                Image("LaunchLogo")
                    .resizable()
                    .scaledToFit()
                    .frame(width: 120, height: 120)
                ProgressView()
                    .tint(Color(red: 0.039, green: 0.361, blue: 0.388)) // Petrol #0A5C63
            }
        }
    }
}
