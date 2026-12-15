import Foundation

/// A source of signal Able may learn from. Every source is opt-in, visible,
/// and switchable at any time.
struct LearningSource: Identifiable, Codable, Hashable, Sendable {
    var id: String
    var name: String
    var detail: String
    var symbol: String
    var isEnabled: Bool
    /// Activity categories this source contributes. Turning the source off
    /// filters these out in the privacy layer, before aggregation.
    var categories: [ActivityCategory]
}

struct PrivacySettings: Codable, Hashable, Sendable {
    var isLearningPaused: Bool = false
    var sources: [LearningSource]

    var blockedCategories: Set<ActivityCategory> {
        Set(sources.filter { !$0.isEnabled }.flatMap(\.categories))
    }
}
