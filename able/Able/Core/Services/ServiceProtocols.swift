import Foundation

// MARK: - Data sources
//
// Each protocol is a seam where a real implementation replaces a mock:
//
//   Phone activity ─▶ PrivacyFilter ─▶ ActivityAggregator ─▶ PersonalModel
//        (ActivityService)                                     (PersonalModelService)
//                                    ─▶ AIService (reasoning) ─▶ ContextEngine ─▶ UI
//
// Raw ActivityEvents never reach AIService. They're filtered by what the user
// allowed, aggregated into ActivitySummary, and only then reasoned over.

/// Live signal about the phone right now, and raw events for today.
protocol ActivityService: Sendable {
    func currentState() async throws -> ContextState
    func events() async throws -> [ActivityEvent]
    func dayStats() async throws -> DayStats
}

/// The long-lived personal model: who the person is, what Able has learned.
protocol PersonalModelService: Sendable {
    func loadModel() async throws -> PersonalModel
    func defaultPrivacySettings() -> PrivacySettings
}

/// Reasoning over the structured context.
protocol AIService: Sendable {
    func answer(question: String, context: UserContext) async throws -> AIResponse
    func generateInsight(context: UserContext) async throws -> Insight
    func generateSuggestion(context: UserContext) async throws -> ProactiveSuggestion?
}

struct PersonalModel: Sendable {
    var profile: UserProfile
    var patterns: [BehaviourPattern]
    var insights: [Insight]
    var memories: [Memory]
    var week: WeeklySummary
}

struct DayStats: Sendable, Hashable {
    enum Training: Hashable, Sendable {
        case completed, upcoming(Date), restDay
    }

    var focusMinutes: Int
    var training: Training
    var phoneUseChange: Double
}
