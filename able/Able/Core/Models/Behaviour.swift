import Foundation

// MARK: - How sure is Able?
//
// Able never presents an inference as a fact. Every statement it makes about
// the user carries one of these levels.

enum EvidenceLevel: String, Codable, CaseIterable, Sendable {
    /// Something that literally happened. "You opened Instagram 8 times today."
    case observed
    /// Something that keeps happening. "You often open Instagram after school."
    case pattern
    /// Able's guess at *why*. Always phrased tentatively.
    case hypothesis

    var label: String {
        switch self {
        case .observed: "Observed"
        case .pattern: "Pattern"
        case .hypothesis: "Hypothesis"
        }
    }

    var explanation: String {
        switch self {
        case .observed: "Something that happened. Measured directly."
        case .pattern: "Something that keeps happening, across many days."
        case .hypothesis: "A guess about why. Able could be wrong, and you can correct it."
        }
    }

    var symbol: String {
        switch self {
        case .observed: "eye"
        case .pattern: "point.3.connected.trianglepath.dotted"
        case .hypothesis: "questionmark.circle"
        }
    }
}

struct Evidence: Codable, Hashable, Sendable {
    /// e.g. "Based on 18 sessions over the last 3 weeks."
    var summary: String
    var sampleSize: Int
    var windowDays: Int
    /// Where the signal came from, in plain language.
    var sources: [String]
    /// A few concrete data points the user can inspect.
    var points: [String]
}

struct BehaviourPattern: Identifiable, Codable, Hashable, Sendable {
    var id: String
    var title: String
    var description: String
    /// 0…1
    var confidence: Double
    var evidence: Evidence
    var createdAt: Date
    var updatedAt: Date
}

enum InsightCategory: String, Codable, Sendable {
    case productivity, socialMedia, routines, projects, training, wellbeing

    var label: String {
        switch self {
        case .productivity: "Productivity"
        case .socialMedia: "Social media"
        case .routines: "Routines"
        case .projects: "Projects"
        case .training: "Training"
        case .wellbeing: "Balance"
        }
    }
}

/// Lightweight chart data an insight can carry. Kept abstract so a real
/// backend can send the same shapes.
enum InsightChart: Codable, Hashable, Sendable {
    /// Values per hour, starting at `startHour`. Highlighted range is emphasised.
    case hourly(startHour: Int, values: [Double], highlight: ClosedRange<Int>)
    /// A small labelled comparison, e.g. training days vs rest days.
    case comparison([ChartBar])
    /// One value per day, oldest first.
    case daily(labels: [String], values: [Double])
}

struct ChartBar: Codable, Hashable, Sendable, Identifiable {
    var id: String { label }
    var label: String
    var value: Double
    var display: String
    var emphasised: Bool
}

enum InsightAction: Codable, Hashable, Sendable {
    case startFocus(minutes: Int, title: String)
    case openProject(name: String)
    case ask(question: String)

    var title: String {
        switch self {
        case .startFocus(let minutes, _): "Protect \(minutes) min"
        case .openProject: "Open project"
        case .ask: "Ask Able"
        }
    }
}

struct Insight: Identifiable, Codable, Hashable, Sendable {
    var id: String
    var type: InsightCategory
    var level: EvidenceLevel
    var title: String
    var description: String
    var evidence: Evidence
    /// 0…1
    var confidence: Double
    var action: InsightAction?
    var chart: InsightChart?
    /// Optional link to the pattern this insight was derived from.
    var patternID: String?
}

// MARK: - Memory

struct Memory: Identifiable, Codable, Hashable, Sendable {
    enum Kind: String, Codable, CaseIterable, Sendable {
        case intention, preference, fact, observation

        var label: String {
            switch self {
            case .intention: "Something you said you want to do"
            case .preference: "Preference"
            case .fact: "About you"
            case .observation: "Noticed"
            }
        }

        var symbol: String {
            switch self {
            case .intention: "arrow.forward.circle"
            case .preference: "heart"
            case .fact: "person"
            case .observation: "eye"
            }
        }
    }

    var id: UUID = UUID()
    var text: String
    var kind: Kind
    /// Where Able learned it, in plain language.
    var source: String
    var createdAt: Date
    /// True once the user has edited it. Corrections outrank inference.
    var correctedByUser: Bool = false
}
