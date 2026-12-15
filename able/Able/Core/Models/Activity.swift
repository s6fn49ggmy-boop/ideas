import Foundation

// MARK: - Raw activity (never leaves the device, never reaches the model)

enum ActivityCategory: String, Codable, CaseIterable, Sendable {
    case shortFormVideo
    case socialMedia
    case messaging
    case browsing
    case notes
    case calendar
    case music
    case longFormVideo
    case games

    var label: String {
        switch self {
        case .shortFormVideo: "Short-form video"
        case .socialMedia: "Social media"
        case .messaging: "Messages"
        case .browsing: "Browsing & research"
        case .notes: "Notes & writing"
        case .calendar: "Planning"
        case .music: "Music"
        case .longFormVideo: "Video"
        case .games: "Games"
        }
    }

    var symbol: String {
        switch self {
        case .shortFormVideo: "play.rectangle.on.rectangle"
        case .socialMedia: "person.2"
        case .messaging: "bubble.left.and.bubble.right"
        case .browsing: "safari"
        case .notes: "note.text"
        case .calendar: "calendar"
        case .music: "music.note"
        case .longFormVideo: "tv"
        case .games: "gamecontroller"
        }
    }

    /// Media that takes over the screen. Able should disappear during these.
    var isImmersive: Bool {
        self == .shortFormVideo || self == .longFormVideo || self == .games
    }

    var isRecreational: Bool {
        self == .shortFormVideo || self == .socialMedia || self == .longFormVideo || self == .games
    }
}

/// A single raw event, e.g. "TikTok opened at 19:02".
/// In production these would come from explicit, user-granted sources
/// (Screen Time / DeviceActivity reports, Calendar, etc.).
struct ActivityEvent: Identifiable, Codable, Hashable, Sendable {
    var id: UUID = UUID()
    var app: String
    var category: ActivityCategory
    var start: Date
    var duration: TimeInterval
}

enum DayPeriod: String, Codable, Sendable, CaseIterable {
    case morning, afternoon, evening, night

    init(hour: Int) {
        switch hour {
        case 5..<12: self = .morning
        case 12..<17: self = .afternoon
        case 17..<22: self = .evening
        default: self = .night
        }
    }

    var label: String {
        switch self {
        case .morning: "this morning"
        case .afternoon: "this afternoon"
        case .evening: "this evening"
        case .night: "tonight"
        }
    }
}

/// The aggregated form of activity. This is the only shape the reasoning
/// layer ever sees: "31 minutes of short-form video this evening",
/// never a list of timestamps.
struct ActivitySummary: Identifiable, Codable, Hashable, Sendable {
    var id: String { "\(category.rawValue)-\(period.rawValue)" }
    var category: ActivityCategory
    var period: DayPeriod
    var minutes: Int
    var opens: Int
    var apps: [String]

    var sentence: String {
        let opensPart = opens > 1 ? " across \(opens) sessions" : ""
        return "\(minutes) min of \(category.label.lowercased()) \(period.label)\(opensPart)."
    }
}
