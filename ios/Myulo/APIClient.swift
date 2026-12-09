import Foundation
import WebKit

/// Lese-Zugriff der nativen Screens auf die bestehenden Myulo-APIs.
///
/// Zwei ehrlich getrennte Wege:
/// - `GET /api/me` läuft über das Session-Cookie der Web-App. Die native
///   Hülle und die eingebettete WebView teilen denselben
///   `WKWebsiteDataStore` — wer sich in der Web-Ansicht anmeldet, ist auch
///   für die nativen Screens angemeldet. Kein zweiter Login.
/// - Matches und Bewerbungen liest die App über die bestehenden
///   Token-Endpunkte (`/api/claude/matches`, `/api/claude/applications`)
///   mit dem persönlichen API-Token des Nutzers (Keychain). Diese
///   Endpunkte sind serverseitig reiner Lese-Zugriff.
enum APIError: Error {
    case notSignedIn
    case invalidToken
    case http(Int)
    case offline
}

final class APIClient {
    static let shared = APIClient()

    private let session: URLSession = {
        let config = URLSessionConfiguration.default
        config.timeoutIntervalForRequest = 20
        // Cookies verwaltet die App selbst (Header aus dem WebView-Store),
        // damit kein zweiter Cookie-Topf auseinanderläuft.
        config.httpCookieStorage = nil
        config.httpShouldSetCookies = false
        return URLSession(configuration: config)
    }()

    private init() {}

    // MARK: - Session (Cookie aus dem WebView-Store)

    /// Baut den Cookie-Header für die App-Hosts aus dem geteilten
    /// WKWebsiteDataStore (dort liegt das `myulo_session`-Cookie).
    private func sessionCookieHeader() async -> String? {
        let cookies = await WKWebsiteDataStore.default().httpCookieStore.allCookies()
        let hosts = AppConfig.internalHosts
        let relevant = cookies.filter { cookie in
            hosts.contains { host in
                cookie.domain == host || cookie.domain.hasSuffix("." + host) || host.hasSuffix(cookie.domain)
            }
        }
        guard !relevant.isEmpty else { return nil }
        return relevant.map { "\($0.name)=\($0.value)" }.joined(separator: "; ")
    }

    /// Eingeloggter Nutzer oder `APIError.notSignedIn`.
    func fetchMe() async throws -> MeProfile {
        var request = URLRequest(url: AppConfig.homeURL.appendingPathComponent("api/me"))
        if let cookie = await sessionCookieHeader() {
            request.setValue(cookie, forHTTPHeaderField: "Cookie")
        }
        let (data, response) = try await data(for: request)
        if let http = response as? HTTPURLResponse, http.statusCode == 401 {
            throw APIError.notSignedIn
        }
        return try JSONDecoder().decode(MeProfile.self, from: data)
    }

    // MARK: - Token-Endpunkte (nur lesend)

    func fetchMatches(token: String) async throws -> MatchesResponse {
        let request = try authorizedRequest(path: "api/claude/matches", token: token)
        let (data, response) = try await data(for: request)
        if let http = response as? HTTPURLResponse, http.statusCode == 401 {
            throw APIError.invalidToken
        }
        return try JSONDecoder().decode(MatchesResponse.self, from: data)
    }

    func fetchApplications(token: String) async throws -> ApplicationsResponse {
        let request = try authorizedRequest(path: "api/claude/applications", token: token)
        let (data, response) = try await data(for: request)
        if let http = response as? HTTPURLResponse, http.statusCode == 401 {
            throw APIError.invalidToken
        }
        return try JSONDecoder().decode(ApplicationsResponse.self, from: data)
    }

    // MARK: - Helfer

    private func authorizedRequest(path: String, token: String) throws -> URLRequest {
        var request = URLRequest(url: AppConfig.homeURL.appendingPathComponent(path))
        request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        return request
    }

    private func data(for request: URLRequest) async throws -> (Data, URLResponse) {
        do {
            let (data, response) = try await session.data(for: request)
            if let http = response as? HTTPURLResponse,
               !(200...299).contains(http.statusCode),
               http.statusCode != 401 {
                throw APIError.http(http.statusCode)
            }
            return (data, response)
        } catch let error as APIError {
            throw error
        } catch {
            throw APIError.offline
        }
    }
}
