import Foundation

/// First stage after raw collection. Drops anything the user hasn't allowed
/// Able to learn from, and everything if learning is paused.
struct PrivacyFilter: Sendable {
    func filter(_ events: [ActivityEvent], settings: PrivacySettings) -> [ActivityEvent] {
        guard !settings.isLearningPaused else { return [] }
        let blocked = settings.blockedCategories
        return events.filter { !blocked.contains($0.category) }
    }
}

/// Turns timestamps into meaning:
///
///   TikTok 19:02, TikTok 19:09, TikTok 19:14
///   ─▶ "31 min of short-form video this evening across 3 sessions."
struct ActivityAggregator: Sendable {
    var calendar: Calendar = .current

    func summarize(_ events: [ActivityEvent], until now: Date) -> [ActivitySummary] {
        struct Key: Hashable { let category: ActivityCategory; let period: DayPeriod }
        var buckets: [Key: (seconds: TimeInterval, opens: Int, apps: [String])] = [:]

        for event in events where event.start <= now {
            // Only count the part of an event that has already happened.
            let end = min(event.start.addingTimeInterval(event.duration), now)
            let seconds = max(0, end.timeIntervalSince(event.start))
            let period = DayPeriod(hour: calendar.component(.hour, from: event.start))
            let key = Key(category: event.category, period: period)
            var bucket = buckets[key] ?? (0, 0, [])
            bucket.seconds += seconds
            bucket.opens += 1
            if !bucket.apps.contains(event.app) { bucket.apps.append(event.app) }
            buckets[key] = bucket
        }

        return buckets
            .map { key, value in
                ActivitySummary(category: key.category, period: key.period,
                                minutes: Int((value.seconds / 60).rounded()),
                                opens: value.opens, apps: value.apps)
            }
            .filter { $0.minutes > 0 || $0.opens > 1 }
            .sorted { ($0.minutes, $0.opens) > ($1.minutes, $1.opens) }
    }

    /// How many times an app was opened. Used for "observed" statements.
    func opens(of app: String, in events: [ActivityEvent], until now: Date) -> Int {
        events.filter { $0.app == app && $0.start <= now }.count
    }
}

// MARK: - Presence

/// How visible Able is. The orb exists on a continuum from absent to central.
enum PresenceLevel: String, CaseIterable, Identifiable, Sendable {
    case hidden, ambient, nudge, expanded

    var id: String { rawValue }

    var label: String {
        switch self {
        case .hidden: "Media"
        case .ambient: "Ambient"
        case .nudge: "Nudge"
        case .expanded: "Expanded"
        }
    }

    var explanation: String {
        switch self {
        case .hidden: "You're immersed in something. Able is gone, with no orb and no interruptions."
        case .ambient: "A barely-there orb. Able is aware, but has nothing worth saying."
        case .nudge: "Able has something genuinely useful, tied to this moment. One line, easy to ignore."
        case .expanded: "You tapped. Able explains itself and offers one clear action."
        }
    }
}

struct PresenceDecision: Hashable, Sendable {
    var level: PresenceLevel
    var reason: String
}

/// Decides whether Able should be visible at all. The default answer is "stay quiet".
struct ContextEngine: Sendable {
    func presence(state: ContextState, suggestion: ProactiveSuggestion?,
                  isPaused: Bool, isFocusing: Bool) -> PresenceDecision {
        if isPaused {
            return PresenceDecision(level: .hidden, reason: "You paused Able.")
        }
        if state.foreground.isImmersive {
            return PresenceDecision(level: .hidden,
                                    reason: "\(state.foreground.description). Able stays out of the way.")
        }
        if isFocusing {
            return PresenceDecision(level: .ambient, reason: "You're focusing. Nothing is worth interrupting that.")
        }
        guard let suggestion, suggestion.expiresAt > state.now else {
            return PresenceDecision(level: .ambient, reason: "Nothing useful to say right now.")
        }
        if suggestion.priority >= .normal {
            return PresenceDecision(level: .nudge, reason: suggestion.reason)
        }
        return PresenceDecision(level: .ambient, reason: "Something to mention, but not worth interrupting for.")
    }
}
