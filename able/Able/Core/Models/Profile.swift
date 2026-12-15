import Foundation

// MARK: - The user's personal model
//
// Everything Able knows about a person lives in these types. Nothing in the
// UI layer refers to a specific user: swap the data service and the whole
// app re-renders around someone else.

struct UserProfile: Identifiable, Codable, Hashable, Sendable {
    var id: UUID = UUID()
    var name: String
    var goals: [Goal]
    var routines: [Routine]
    var projects: [Project]
    var preferences: [String]
}

struct Goal: Identifiable, Codable, Hashable, Sendable {
    var id: UUID = UUID()
    var title: String
    var detail: String
    var symbol: String
}

struct Routine: Identifiable, Codable, Hashable, Sendable {
    var id: UUID = UUID()
    var title: String
    /// Human description of when it happens, e.g. "Weekdays · 08:40–15:30".
    var schedule: String
    var symbol: String
    /// Typical start, as minutes after midnight. Used by the context engine.
    var typicalStartMinute: Int?
    /// Weekdays the routine runs on (1 = Sunday … 7 = Saturday, Calendar convention).
    var weekdays: Set<Int>
}

struct Project: Identifiable, Codable, Hashable, Sendable {
    enum Status: String, Codable, Sendable {
        case active, exploring, paused

        var label: String {
            switch self {
            case .active: "Active"
            case .exploring: "Exploring"
            case .paused: "Paused"
            }
        }
    }

    var id: UUID = UUID()
    var name: String
    var summary: String
    var status: Status
    var sessionsThisMonth: Int
    var lastActive: Date
    /// The next concrete step, if one exists. Able's data shows follow-through
    /// is much higher when this is set.
    var nextStep: String?
    /// What Able has gathered from the user's own research on this project.
    var learnings: [String]
    /// What the user keeps researching for this project, if anything.
    var researchFocus: String? = nil
    var researchingSince: Date? = nil
    /// Able's suggestion for the smallest useful step when `nextStep` is empty.
    var suggestedFirstStep: String? = nil
}
