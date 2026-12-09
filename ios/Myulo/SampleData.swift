import Foundation

/// Beispiel-Inhalte für die nativen Screens, solange kein persönlicher
/// API-Token verbunden ist. Alle Einträge tragen `demo: true` und werden
/// in der UI mit der „Beispiel"-Pille gezeigt — sie sind Platzhalter,
/// keine echten Matches oder Bewerbungen.
enum SampleData {
    static let matches: [MatchItem] = [
        MatchItem(
            id: "demo-1",
            title: "Senior React Developer (Remote)",
            company: "Beispiel GmbH",
            platform: "freelancermap",
            score: 94,
            category: "development",
            meta: "Remote · ab Januar · 720 €/Tag",
            status: "New",
            demo: true
        ),
        MatchItem(
            id: "demo-2",
            title: "Next.js Frontend für Kundenportal",
            company: "Beispiel AG",
            platform: "GULP",
            score: 91,
            category: "development",
            meta: "Remote · 6 Monate · 680 €/Tag",
            status: "New",
            demo: true
        ),
        MatchItem(
            id: "demo-3",
            title: "TypeScript Fullstack, Plattform-Team",
            company: "Beispiel Labs",
            platform: "Malt",
            score: 87,
            category: "development",
            meta: "Hybrid München · 3 Monate · 650 €/Tag",
            status: "New",
            demo: true
        ),
    ]

    static let applications: [ApplicationItem] = [
        ApplicationItem(
            id: "demo-a1",
            jobTitle: "Senior React Developer (Remote)",
            company: "Beispiel GmbH",
            status: "Reply received",
            createdAt: "2026-12-08T10:15:00.000Z"
        ),
        ApplicationItem(
            id: "demo-a2",
            jobTitle: "Next.js Frontend für Kundenportal",
            company: "Beispiel AG",
            status: "Sent",
            createdAt: "2026-12-07T09:02:00.000Z"
        ),
    ]
}
