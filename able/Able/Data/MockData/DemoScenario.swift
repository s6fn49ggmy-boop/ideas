import Foundation

/// Simulated moments in a day. The prototype has no access to real phone
/// activity, so these stand in for "what's happening right now".
/// Each produces raw events + a context state; everything downstream
/// (aggregation, presence, suggestions, the Today briefing) is computed.
enum DemoScenario: String, CaseIterable, Identifiable, Sendable {
    case beforeTraining
    case afterSchool
    case creativeWindow
    case freeEvening
    case watchingMedia

    var id: String { rawValue }

    var title: String {
        switch self {
        case .beforeTraining: "Scrolling before training"
        case .afterSchool: "Just finished school"
        case .creativeWindow: "Free hour before training"
        case .freeEvening: "Free evening"
        case .watchingMedia: "Watching a video"
        }
    }

    var subtitle: String {
        switch self {
        case .beforeTraining: "Tue 17:38 · 14 min on Instagram"
        case .afterSchool: "Wed 15:52 · Instagram, 8th open today"
        case .creativeWindow: "Thu 17:25 · Nothing on screen"
        case .freeEvening: "Fri 18:10 · No plans tonight"
        case .watchingMedia: "Tue 20:40 · YouTube, full screen"
        }
    }

    var symbol: String {
        switch self {
        case .beforeTraining: "iphone.gen3"
        case .afterSchool: "graduationcap"
        case .creativeWindow: "sparkles"
        case .freeEvening: "fork.knife"
        case .watchingMedia: "play.rectangle.fill"
        }
    }
}

/// Simulated activity feed.
struct MockActivityService: ActivityService {
    var scenario: DemoScenario

    func currentState() async throws -> ContextState {
        switch scenario {
        case .beforeTraining:
            ContextState(now: .today(17, 38),
                         foreground: .app(name: "Instagram", category: .socialMedia),
                         currentStretchMinutes: 14,
                         nextCommitment: Commitment(title: "Basketball", kind: "Training", start: .today(18, 30), symbol: "figure.basketball"),
                         isTrainingDay: true, isSchoolDay: true)
        case .afterSchool:
            ContextState(now: .today(15, 52),
                         foreground: .app(name: "Instagram", category: .socialMedia),
                         currentStretchMinutes: 19,
                         nextCommitment: Commitment(title: "Dinner", kind: "Home", start: .today(19, 0), symbol: "fork.knife"),
                         isTrainingDay: false, isSchoolDay: true)
        case .creativeWindow:
            ContextState(now: .today(17, 25),
                         foreground: .idle,
                         currentStretchMinutes: 0,
                         nextCommitment: Commitment(title: "Basketball", kind: "Training", start: .today(18, 30), symbol: "figure.basketball"),
                         isTrainingDay: true, isSchoolDay: true)
        case .freeEvening:
            ContextState(now: .today(18, 10),
                         foreground: .idle,
                         currentStretchMinutes: 0,
                         nextCommitment: nil,
                         isTrainingDay: false, isSchoolDay: true)
        case .watchingMedia:
            ContextState(now: .today(20, 40),
                         foreground: .immersive(name: "YouTube", category: .longFormVideo),
                         currentStretchMinutes: 22,
                         nextCommitment: nil,
                         isTrainingDay: true, isSchoolDay: true)
        }
    }

    func events() async throws -> [ActivityEvent] {
        var events: [ActivityEvent] = [
            ev("Spotify", .music, 7, 20, 25),
            ev("Messages", .messaging, 7, 48, 4),
            ev("Safari", .browsing, 7, 55, 12),
            ev("Instagram", .socialMedia, 12, 40, 6),
            ev("Notes", .notes, 13, 5, 9),
            ev("Instagram", .socialMedia, 15, 34, 4),
            ev("TikTok", .shortFormVideo, 15, 39, 11),
            ev("Instagram", .socialMedia, 15, 51, 3),
            ev("Messages", .messaging, 16, 2, 5),
            ev("Instagram", .socialMedia, 16, 20, 2),
            ev("Calendar", .calendar, 16, 31, 1),
        ]
        switch scenario {
        case .afterSchool:
            events = events.filter { $0.start < .today(15, 52) }
            events.append(ev("Instagram", .socialMedia, 15, 52, 0))
        case .beforeTraining, .creativeWindow:
            events += [
                ev("Instagram", .socialMedia, 16, 58, 3),
                ev("Instagram", .socialMedia, 17, 24, 14),
            ]
        case .freeEvening:
            events += [
                ev("Instagram", .socialMedia, 16, 58, 3),
                ev("Notes", .notes, 17, 30, 18),
                ev("Spotify", .music, 17, 30, 30),
            ]
        case .watchingMedia:
            events += [
                ev("Instagram", .socialMedia, 16, 58, 3),
                ev("Instagram", .socialMedia, 17, 24, 14),
                ev("TikTok", .shortFormVideo, 19, 2, 6),
                ev("TikTok", .shortFormVideo, 19, 9, 4),
                ev("TikTok", .shortFormVideo, 19, 14, 21),
                ev("YouTube", .longFormVideo, 20, 18, 22),
            ]
        }
        return events
    }

    func dayStats() async throws -> DayStats {
        switch scenario {
        case .afterSchool:
            DayStats(focusMinutes: 38, training: .restDay, phoneUseChange: 0.06)
        case .beforeTraining, .creativeWindow:
            DayStats(focusMinutes: 102, training: .upcoming(.today(18, 30)), phoneUseChange: -0.18)
        case .freeEvening:
            DayStats(focusMinutes: 120, training: .restDay, phoneUseChange: -0.22)
        case .watchingMedia:
            DayStats(focusMinutes: 147, training: .completed, phoneUseChange: -0.09)
        }
    }

    private func ev(_ app: String, _ category: ActivityCategory, _ h: Int, _ m: Int, _ minutes: Int) -> ActivityEvent {
        ActivityEvent(app: app, category: category, start: .today(h, m), duration: TimeInterval(minutes * 60))
    }
}

/// Mock personal model. A real implementation would load the on-device model store.
struct MockPersonalModelService: PersonalModelService {
    func loadModel() async throws -> PersonalModel {
        PersonalModel(profile: MockPersonalModel.profile(),
                      patterns: MockPersonalModel.patterns(),
                      insights: MockPersonalModel.insights(),
                      memories: MockPersonalModel.memories(),
                      week: MockPersonalModel.week())
    }

    func defaultPrivacySettings() -> PrivacySettings { MockPersonalModel.privacySettings() }
}
