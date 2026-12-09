import SwiftUI

/// Nativer Score-Ring der Match-Karten: ruhiger Ring in Tintenfarbe
/// (Schwarz/Weiß je nach Modus), Zahl mittig. Bewusst ohne Farbfläche —
/// die App bleibt Schwarz/Weiß/Grau, Blau ist nur die Glyphe.
struct ScoreRing: View {
    let score: Int
    var size: CGFloat = 58

    @State private var progress: CGFloat = 0

    var body: some View {
        ZStack {
            Circle()
                .stroke(Theme.hairline, lineWidth: 5)
            Circle()
                .trim(from: 0, to: progress)
                .stroke(
                    Color.primary,
                    style: StrokeStyle(lineWidth: 5, lineCap: .round)
                )
                .rotationEffect(.degrees(-90))
            Text("\(score)")
                .font(.system(size: size * 0.34, weight: .bold, design: .rounded))
                .foregroundStyle(.primary)
        }
        .frame(width: size, height: size)
        .onAppear {
            withAnimation(.easeOut(duration: 0.7)) {
                progress = CGFloat(max(0, min(100, score))) / 100
            }
        }
        .accessibilityLabel("Match-Score \(score) von 100")
    }
}

/// Kleine „Beispiel"-Pille für Demo-Inhalte (Ehrlichkeits-Regel:
/// Beispiele werden nie als echte Matches ausgegeben).
struct DemoBadge: View {
    var body: some View {
        Text("Beispiel")
            .font(.caption2.weight(.semibold))
            .padding(.horizontal, 8)
            .padding(.vertical, 3)
            .background(Theme.panel, in: Capsule())
            .overlay(Capsule().strokeBorder(Theme.hairline, lineWidth: 1))
            .foregroundStyle(.secondary)
    }
}
