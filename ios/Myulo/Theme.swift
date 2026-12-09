import SwiftUI

/// Myulo-Designsystem für die native App.
///
/// Farbregel (Nutzer-Vorgabe 9./10. Dez. 2026):
/// - Das Marken-Blau #2451E6 ist NUR die Glyphe (Logo) und die Akzentfarbe
///   für Auswahl/Fokus — keine Flächen, kein Blaustich.
/// - Dark Mode ist NEUTRAL dunkel: reines Schwarz als Grund, Panels in
///   neutralen Graustufen (gleiche RGB-Kanäle, null Blau-Anteil).
/// - Light Mode: Weiß, Panels in warmem Neutralgrau.
///
/// Die Farben liegen als Colorsets im Asset-Katalog (mit Dark-Variante),
/// damit sie sich automatisch an den System-Modus anpassen.
enum Theme {
    /// App-Grund: Weiß / reines Schwarz.
    static let background = Color("MyuloBackground")
    /// Karten-/Panel-Fläche: Neutralgrau hell / neutrales Dunkelgrau.
    static let panel = Color("MyuloPanel")
    /// Erhöhte Fläche (Menüs, Sheets): Weiß / neutrales Grau.
    static let panelElevated = Color("MyuloPanelElevated")
    /// Haarlinie für Kartenränder: Schwarz 8 % / Weiß 14 %.
    static let hairline = Color("MyuloHairline")
    /// Marken-Blau #2451E6 — nur Glyphe + Akzent.
    static let brandBlue = Color("BrandBlue")

    static let cardCorner: CGFloat = 20
    static let screenPadding: CGFloat = 20
}

extension View {
    /// Karten-Fläche im Liquid-Glass-Look.
    ///
    /// - iOS 26+: echtes Liquid Glass (`glassEffect`, braucht Xcode-26-SDK).
    /// - iOS 17–25: ruhige Panel-Fläche mit Haarlinie — gleiches Layout,
    ///   gleicher Inhalt, nur ohne Glas-Refraktion.
    @ViewBuilder
    func glassCard(cornerRadius: CGFloat = Theme.cardCorner) -> some View {
        if #available(iOS 26.0, *) {
            self
                .glassEffect(.regular, in: .rect(cornerRadius: cornerRadius))
        } else {
            self
                .background(
                    Theme.panel,
                    in: RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                )
                .overlay(
                    RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                        .strokeBorder(Theme.hairline, lineWidth: 1)
                )
        }
    }

    /// Primär-Button im Glas-Stil (iOS 26: `.glass`, sonst gefüllte Kapsel
    /// in Tintenfarbe — Schwarz im Light Mode, Weiß im Dark Mode).
    @ViewBuilder
    func glassProminentButton() -> some View {
        if #available(iOS 26.0, *) {
            self.buttonStyle(.glassProminent)
        } else {
            self.buttonStyle(.borderedProminent)
        }
    }
}
