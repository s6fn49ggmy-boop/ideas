import Foundation

/// What the Today screen shows. Deliberately small: one primary card,
/// at most two secondary ones.
struct TodayBriefing: Sendable, Hashable {
    struct Card: Identifiable, Sendable, Hashable {
        var id: String
        var eyebrow: String
        var title: String
        var value: String?
        var detail: String
        var symbol: String
        var action: SuggestionAction?
    }

    struct Progress: Identifiable, Sendable, Hashable {
        var id: String { label }
        var label: String
        var value: String
        var symbol: String
        var isPositive: Bool
    }

    var primary: Card?
    var secondary: [Card]
    var progress: [Progress]
}

struct BriefingComposer: Sendable {
    func compose(context c: UserContext, stats: DayStats) -> TodayBriefing {
        let s = c.state
        var secondary: [TodayBriefing.Card] = []
        let activeProject = c.profile.projects.first { $0.status == .active && $0.nextStep != nil }
        let intention = c.intentions.first { $0.text.localizedCaseInsensitiveContains("app") }

        // Primary: the best use of the time available right now.
        var primary: TodayBriefing.Card?
        let hour = Calendar.current.component(.hour, from: s.now)
        if let mins = s.minutesUntilNextCommitment, let next = s.nextCommitment, (25...120).contains(mins), let project = activeProject {
            let length = MockAIService.focusLength(for: mins)
            var detail = "You've got \(mins) minutes before \(next.kind.lowercased())."
            if s.isTrainingDay, c.pattern("pre-training-creative") != nil {
                detail += " You usually have your best creative sessions around this time."
            }
            primary = .init(id: "focus", eyebrow: "Focus",
                            title: intention != nil ? "Work on your app" : "Work on \(project.name)",
                            value: "\(length) min", detail: detail, symbol: "scope",
                            action: .startFocus(minutes: length, title: project.name))
        } else if hour >= 20 {
            let wind = c.profile.routines.first { $0.title == "Wind down" }?.typicalStartMinute.map(MockAIService.clock) ?? "later"
            primary = .init(id: "evening", eyebrow: "Tonight", title: "An easy evening", value: wind,
                            detail: "You usually start winding down around \(wind). Nothing else needs you tonight.",
                            symbol: "moon", action: nil)
        } else if s.nextCommitment == nil, !s.isTrainingDay, hour >= 17 {
            let cook = c.intentions.first { $0.text.localizedCaseInsensitiveContains("cook") }
            primary = .init(id: "evening", eyebrow: "Tonight",
                            title: cook != nil ? "Try cooking something new" : "A free evening",
                            value: "Free", detail: "Nothing planned after 18:00. You mentioned wanting to cook this week, and tonight is the first free evening.",
                            symbol: "fork.knife", action: .planEvening(title: "Find something to cook"))
        } else if let project = activeProject {
            primary = .init(id: "focus", eyebrow: "Focus", title: "Study, then \(project.name)", value: "20 min",
                            detail: "A short, defined block is when you follow through best. Dinner isn't until \(s.nextCommitment.map { MockAIService.clock($0.start) } ?? "later").",
                            symbol: "scope", action: .startFocus(minutes: 20, title: "Study"))
        }

        if let next = s.nextCommitment, next.kind == "Training" {
            let leave = next.start.addingTimeInterval(-20 * 60)
            secondary.append(.init(id: "training", eyebrow: "Training", title: next.title,
                                   value: MockAIService.clock(next.start),
                                   detail: "Leave around \(MockAIService.clock(leave)).",
                                   symbol: next.symbol, action: nil))
        }

        if let clothing = c.project(named: "Clothing"), clothing.nextStep == nil {
            secondary.append(.init(id: "project", eyebrow: "Project", title: "Clothing ideas", value: nil,
                                   detail: "Continue where you left off", symbol: "tshirt",
                                   action: .openProject(name: clothing.name)))
        }

        // Progress: three numbers, no more.
        let training: TodayBriefing.Progress = switch stats.training {
        case .completed: .init(label: "Training", value: "Completed", symbol: "checkmark", isPositive: true)
        case .upcoming(let date): .init(label: "Training", value: MockAIService.clock(date), symbol: "clock", isPositive: false)
        case .restDay: .init(label: "Training", value: "Rest day", symbol: "moon", isPositive: false)
        }
        let change = Int((abs(stats.phoneUseChange) * 100).rounded())
        let progress: [TodayBriefing.Progress] = [
            .init(label: "Focus", value: MockAIService.duration(stats.focusMinutes), symbol: "scope", isPositive: true),
            training,
            .init(label: "Phone use", value: "\(stats.phoneUseChange <= 0 ? "↓" : "↑") \(change)%", symbol: "iphone",
                  isPositive: stats.phoneUseChange <= 0),
        ]

        return TodayBriefing(primary: primary, secondary: Array(secondary.prefix(2)), progress: progress)
    }
}
