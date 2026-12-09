import SwiftUI

/// Einstellungen der nativen Shell: persönlicher API-Token (für die
/// nativen Matches-/Bewerbungs-Screens) + Wege in die tiefen Flows der
/// Web-Ansicht (Profil, Plattformen). Der Token liegt nur in der Keychain.
struct SettingsView: View {
    @EnvironmentObject private var appState: AppState
    @Environment(\.dismiss) private var dismiss
    @State private var tokenInput: String = KeychainStore.loadToken() ?? ""
    @State private var savedHint = false

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    SecureField("Persönlicher API-Token", text: $tokenInput)
                        .textInputAutocapitalization(.never)
                        .autocorrectionDisabled()
                    Button("Token speichern") {
                        KeychainStore.saveToken(tokenInput)
                        appState.tokenSaved()
                        savedHint = true
                        Haptics.success()
                    }
                    if appState.hasToken {
                        Button("Token entfernen", role: .destructive) {
                            KeychainStore.deleteToken()
                            tokenInput = ""
                            appState.tokenSaved()
                        }
                    }
                    if savedHint {
                        Text("Gespeichert. Die Screens laden die Daten neu, sobald du sie öffnest.")
                            .font(.footnote)
                            .foregroundStyle(.secondary)
                    }
                } header: {
                    Text("Native Daten")
                } footer: {
                    Text("Den Token erstellst du in der Web-App unter Profil → API-Tokens. Er erlaubt nur Lesen (Matches & Bewerbungen) und liegt ausschließlich in der Keychain dieses Geräts.")
                }

                Section("Tiefere Bereiche") {
                    Button("Profil bearbeiten") {
                        dismiss()
                        appState.openWeb(path: "/app/profil")
                    }
                    Button("Plattformen verbinden") {
                        dismiss()
                        appState.openWeb(path: "/app/plattformen")
                    }
                    Button("Einnahmen") {
                        dismiss()
                        appState.openWeb(path: "/app/einnahmen")
                    }
                }

                Section {
                    LabeledContent("Darstellung", value: "System (Hell/Dunkel)")
                    LabeledContent("Dark Mode", value: "Neutral — Schwarz & Grau")
                } header: {
                    Text("App")
                } footer: {
                    Text("Die App folgt der System-Einstellung. Im Dark Mode bleibt alles neutral dunkel; Blau ist nur die Myulo-Glyphe.")
                }
            }
            .navigationTitle("Einstellungen")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button("Fertig") { dismiss() }
                }
            }
        }
    }
}
