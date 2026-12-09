import Foundation

/// Eingeloggter Nutzer aus `GET /api/me` (Session-Cookie der Web-App).
struct MeProfile: Decodable {
    let ok: Bool
    let name: String
    let email: String
    /// "freelancer" oder "client" (lib/auth.UserRole).
    let role: String
    let emailVerified: Bool

    var firstName: String {
        name.split(separator: " ").first.map(String.init) ?? name
    }

    var isClient: Bool { role == "client" }
}

/// Ein Match aus `GET /api/claude/matches` (persönlicher API-Token).
/// `matches` sind echte Matches, `examples` sind Beispiele — jedes Element
/// trägt serverseitig ein `demo`-Feld, das die UI als Badge zeigt.
struct MatchItem: Decodable, Identifiable {
    let id: String
    let title: String
    let company: String
    let platform: String
    let score: Int
    let category: String?
    let meta: String
    let status: String
    let demo: Bool
}

struct MatchesResponse: Decodable {
    let ok: Bool
    let matches: [MatchItem]
    let examples: [MatchItem]
}

/// Eine Bewerbung aus `GET /api/claude/applications` (persönlicher API-Token).
struct ApplicationItem: Decodable, Identifiable {
    let id: String
    let jobTitle: String
    let company: String
    let status: String
    let createdAt: String

    /// Antworten des Clients erkennt die Web-App am Status "Reply received".
    var hasReply: Bool { status == "Reply received" }
}

struct ApplicationsResponse: Decodable {
    let ok: Bool
    let applications: [ApplicationItem]
}
