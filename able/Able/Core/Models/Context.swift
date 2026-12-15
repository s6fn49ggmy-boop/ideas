import Foundation

// MARK: - What's happening right now

enum ForegroundActivity: Codable, Hashable, Sendable {
    /// Using Able, or the home screen.
    case idle
    /// Using an app normally (e.g. Notes, Safari).
    case app(name: String, category: ActivityCategory)
    /// Full-screen media: video, film, game. Able disappears.
    case immersive(name: String, category: ActivityCategory)
    case focusing

    var isImmersive: Bool {
        if case .immersive = self { return true }
        return false
    }

    var description: String {
        switch self {
        case .idle: "Home screen"
        case .app(let name, _): "Using \(name)"
        case .immersive(let name, _): "Watching \(name), full screen"
        case .focusing: "In a focus session"
        }
    }
}

struct ContextState: Codable, Hashable, Sendable {
    var now: Date
    var foreground: ForegroundActivity
    /// Minutes of continuous recreational use in the current stretch.
    var currentStretchMinutes: Int
    var nextCommitment: Commitment?
    var isTrainingDay: Bool
    var isSchoolDay: Bool

    var minutesUntilNextCommitment: Int? {
        guard let next = nextCommitment else { return nil }
        return max(0, Int(next.start.timeIntervalSince(now) / 60))
    }
}

struct Commitment: Codable, Hashable, Sendable {
    var title: String
    var kind: String
    var start: Date
    var symbol: String
}

// MARK: - Proactive suggestions

enum SuggestionPriority: Int, Codable, Comparable, Sendable {
    case low = 0, normal = 1, high = 2

    static func < (lhs: Self, rhs: Self) -> Bool { lhs.rawValue < rhs.rawValue }
}

enum SuggestionAction: Codable, Hashable, Sendable {
    case startFocus(minutes: Int, title: String)
    case planEvening(title: String)
    case openProject(name: String)

    var buttonTitle: String {
        switch self {
        case .startFocus: "Start Focus"
        case .planEvening(let title): title
        case .openProject: "Pick up where I left off"
        }
    }
}

struct ProactiveSuggestion: Identifiable, Codable, Hashable, Sendable {
    var id: String
    /// The short line shown in the collapsed nudge.
    var headline: String
    /// The fuller message when the nudge expands.
    var message: String
    /// Why Able chose this moment. Always shown on request.
    var reason: String
    var priority: SuggestionPriority
    var action: SuggestionAction?
    var createdAt: Date
    var expiresAt: Date
}

// MARK: - Summaries

struct DailySummary: Codable, Hashable, Sendable {
    var date: Date
    var focusMinutes: Int
    var trainingCompleted: Bool
    var trainingLabel: String
    /// Negative = less than the user's typical day.
    var phoneUseChange: Double
    var activity: [ActivitySummary]
}

struct WeeklySummary: Codable, Hashable, Sendable {
    var weekOf: Date
    var focusMinutes: Int
    var focusSessions: Int
    var trainingSessions: Int
    var topProject: String
    var averageDailyScreenMinutes: Int
    var changeFromLastWeek: Double
}

// MARK: - Everything the reasoning layer may see

/// The structured, aggregated view of a person that the AI layer reasons over.
/// Raw activity events are deliberately absent: they are aggregated first.
struct UserContext: Sendable {
    var profile: UserProfile
    var patterns: [BehaviourPattern]
    var insights: [Insight]
    var memories: [Memory]
    var state: ContextState
    var today: DailySummary
    var week: WeeklySummary

    func pattern(_ id: String) -> BehaviourPattern? { patterns.first { $0.id == id } }
    func project(named name: String) -> Project? {
        profile.projects.first { $0.name.caseInsensitiveCompare(name) == .orderedSame }
    }
    var intentions: [Memory] { memories.filter { $0.kind == .intention } }
}

// MARK: - AI responses

struct AIResponse: Identifiable, Hashable, Sendable {
    var id: UUID = UUID()
    var text: String
    /// What the answer was grounded in. Shown under the message.
    var basedOn: [String]
    var followUps: [String]
    var action: SuggestionAction?
}
