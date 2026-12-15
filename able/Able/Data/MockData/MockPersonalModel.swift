import Foundation

/// A realistic simulated person, used until real, permissioned data exists.
/// Only the mock services read this file.
enum MockPersonalModel {

    // MARK: Profile

    static func profile() -> UserProfile {
        UserProfile(
            name: "Tom",
            goals: [
                Goal(title: "Build a business", detail: "Turn one idea into something real people pay for.", symbol: "building.2"),
                Goal(title: "Build products", detail: "Ship things, not just plan them.", symbol: "hammer"),
                Goal(title: "Study", detail: "Keep grades strong through Year 12.", symbol: "book"),
                Goal(title: "Train basketball", detail: "Twice a week, plus shooting on weekends.", symbol: "basketball"),
                Goal(title: "Explore new experiences", detail: "Travel, cook, try things for the first time.", symbol: "map"),
                Goal(title: "Learn new skills", detail: "Design, cooking, and how businesses actually work.", symbol: "sparkle"),
            ],
            routines: [
                Routine(title: "School", schedule: "Weekdays · 08:40–15:30", symbol: "graduationcap", typicalStartMinute: 8 * 60 + 40, weekdays: [2, 3, 4, 5, 6]),
                Routine(title: "Training", schedule: "Tue & Thu · 18:30", symbol: "figure.basketball", typicalStartMinute: 18 * 60 + 30, weekdays: [3, 5]),
                Routine(title: "Study", schedule: "Most evenings · after dinner", symbol: "text.book.closed", typicalStartMinute: 19 * 60 + 45, weekdays: [1, 2, 3, 4, 5]),
                Routine(title: "Wind down", schedule: "Usually from 21:40", symbol: "moon", typicalStartMinute: 21 * 60 + 40, weekdays: [1, 2, 3, 4, 5, 6, 7]),
                Routine(title: "Sleep", schedule: "Around 23:00", symbol: "bed.double", typicalStartMinute: 23 * 60, weekdays: [1, 2, 3, 4, 5, 6, 7]),
            ],
            projects: [
                Project(
                    name: "Able",
                    summary: "A personal AI that learns how you live.",
                    status: .active,
                    sessionsThisMonth: 11,
                    lastActive: .daysAgo(1, hour: 20, minute: 15),
                    nextStep: "Finish the proactive nudge flow",
                    learnings: [
                        "Your best sessions on Able have been 40–50 minutes long.",
                        "You've sketched the orb 6 times in Notes. The latest version is the simplest.",
                    ]
                ),
                Project(
                    name: "Clothing",
                    summary: "A small first run of your own pieces.",
                    status: .exploring,
                    sessionsThisMonth: 7,
                    lastActive: .daysAgo(2, hour: 21, minute: 5),
                    nextStep: nil,
                    learnings: [
                        "You've compared 9 suppliers. 3 offer minimum orders under 100 pieces.",
                        "Heavyweight cotton (400+ gsm) comes up in almost every note you've saved.",
                        "Two suppliers you bookmarked are in Portugal. Both list 3–4 week lead times.",
                        "You keep returning to muted colours: washed black, stone, olive.",
                        "You haven't contacted a supplier yet. That's the step that keeps getting skipped.",
                    ],
                    researchFocus: "clothing suppliers",
                    researchingSince: .daysAgo(22),
                    suggestedFirstStep: "message two of the suppliers you've shortlisted. It takes about 15 minutes."
                ),
                Project(
                    name: "Content",
                    summary: "Short videos about building things.",
                    status: .paused,
                    sessionsThisMonth: 2,
                    lastActive: .daysAgo(12, hour: 17, minute: 40),
                    nextStep: "Record the first 30-second clip",
                    learnings: ["You've written 5 video ideas but recorded none yet."]
                ),
                Project(
                    name: "Business ideas",
                    summary: "A running list. Mostly technology and products.",
                    status: .exploring,
                    sessionsThisMonth: 9,
                    lastActive: .daysAgo(0, hour: 7, minute: 55),
                    nextStep: nil,
                    learnings: [
                        "14 ideas saved. 10 of them are technology or product ideas.",
                        "You tend to research an idea intensely for 2–3 days, then move on.",
                    ]
                ),
            ],
            preferences: ["Travel", "Adventure", "Basketball", "Fashion", "Technology", "Creativity"]
        )
    }

    // MARK: Patterns

    static func patterns() -> [BehaviourPattern] {
        let created = Date.daysAgo(40)
        let updated = Date.daysAgo(0, hour: 7)
        return [
            BehaviourPattern(
                id: "productive-morning",
                title: "Most productive 09:00–12:00",
                description: "Focus sessions that start between 9 and 12 run longer and are abandoned less often.",
                confidence: 0.82,
                evidence: Evidence(
                    summary: "Based on 18 sessions over the last 3 weeks.",
                    sampleSize: 18, windowDays: 21,
                    sources: ["Focus sessions", "Screen Time categories"],
                    points: [
                        "Morning sessions averaged 48 min. Afternoon sessions averaged 26 min.",
                        "2 of 9 morning sessions ended early, compared with 6 of 9 later in the day.",
                        "Mostly weekends and school holidays.",
                    ]),
                createdAt: created, updatedAt: updated),
            BehaviourPattern(
                id: "pre-training-creative",
                title: "Creative window before training",
                description: "On training days, the hour before you leave is one of your best creative windows.",
                confidence: 0.71,
                evidence: Evidence(
                    summary: "Based on 7 training days over the last 4 weeks.",
                    sampleSize: 7, windowDays: 28,
                    sources: ["Calendar", "Focus sessions", "Notes activity"],
                    points: [
                        "5 of 7 sessions before training ran 40 minutes or more.",
                        "Most of your Able sketches in Notes were made between 17:00 and 18:15.",
                    ]),
                createdAt: created, updatedAt: updated),
            BehaviourPattern(
                id: "after-school-recreation",
                title: "Higher recreational use after school",
                description: "Recreational phone use peaks in the 90 minutes after school finishes.",
                confidence: 0.86,
                evidence: Evidence(
                    summary: "Based on 15 school days over the last 3 weeks.",
                    sampleSize: 15, windowDays: 21,
                    sources: ["Screen Time categories"],
                    points: [
                        "Average of 46 minutes of social and short-form video between 15:30 and 17:00.",
                        "That's about 2.3× your average for any other 90-minute window.",
                    ]),
                createdAt: created, updatedAt: updated),
            BehaviourPattern(
                id: "training-day-social",
                title: "Less social media on training days",
                description: "Social media use is lower on days with basketball training.",
                confidence: 0.77,
                evidence: Evidence(
                    summary: "Based on 8 training days and 20 other days over 4 weeks.",
                    sampleSize: 28, windowDays: 28,
                    sources: ["Screen Time categories", "Calendar"],
                    points: [
                        "41 min average on training days.",
                        "74 min average on other days.",
                    ]),
                createdAt: created, updatedAt: updated),
            BehaviourPattern(
                id: "time-block-completion",
                title: "Follow-through with a time block",
                description: "Tasks with a defined time block are completed far more often.",
                confidence: 0.8,
                evidence: Evidence(
                    summary: "Based on 41 tasks over the last 5 weeks.",
                    sampleSize: 41, windowDays: 35,
                    sources: ["Reminders", "Calendar", "Focus sessions"],
                    points: [
                        "18 of 23 tasks with a time block were done (78%).",
                        "6 of 18 tasks without one were done (33%).",
                    ]),
                createdAt: created, updatedAt: updated),
            BehaviourPattern(
                id: "multiple-projects",
                title: "Starts several projects at once",
                description: "New projects tend to start in clusters, often before earlier ones have a next step.",
                confidence: 0.64,
                evidence: Evidence(
                    summary: "Based on 4 projects started over the last 6 weeks.",
                    sampleSize: 4, windowDays: 42,
                    sources: ["Notes", "Your conversations with Able"],
                    points: [
                        "Clothing, Content and two business ideas began within 9 days of each other.",
                        "Only Able currently has a clear next step.",
                    ]),
                createdAt: created, updatedAt: updated),
            BehaviourPattern(
                id: "returns-to-product-ideas",
                title: "Returns to technology and product ideas",
                description: "Research keeps circling back to technology and product ideas.",
                confidence: 0.84,
                evidence: Evidence(
                    summary: "Based on 23 research sessions over the last 4 weeks.",
                    sampleSize: 23, windowDays: 28,
                    sources: ["Safari history categories", "Notes"],
                    points: [
                        "10 of your 14 saved business ideas are technology or product ideas.",
                        "Product research sessions run about twice as long as anything else you research.",
                    ]),
                createdAt: created, updatedAt: updated),
            BehaviourPattern(
                id: "evening-routine",
                title: "Evening routine around 21:40",
                description: "Phone use shifts to music and messages and then slows down from about 21:40.",
                confidence: 0.69,
                evidence: Evidence(
                    summary: "Based on 16 evenings over the last 3 weeks.",
                    sampleSize: 16, windowDays: 21,
                    sources: ["Screen Time categories", "Spotify listening times"],
                    points: [
                        "Median start of the wind-down: 21:38.",
                        "It started later on 4 evenings, and 3 of those were weekends.",
                    ]),
                createdAt: created, updatedAt: updated),
        ]
    }

    // MARK: Insights

    static func insights() -> [Insight] {
        [
            Insight(
                id: "insight-productive-hours",
                type: .productivity, level: .pattern,
                title: "You're most productive between 9:00 and 12:00.",
                description: "Sessions in this window run nearly twice as long, and you rarely abandon them.",
                evidence: patterns()[0].evidence,
                confidence: 0.82,
                action: .startFocus(minutes: 45, title: "Deep work"),
                chart: .hourly(startHour: 7, values: [0.2, 0.45, 0.82, 0.95, 0.88, 0.5, 0.32, 0.3, 0.38, 0.42, 0.62, 0.55, 0.4, 0.3, 0.18, 0.1],
                               highlight: 9...11),
                patternID: "productive-morning"),
            Insight(
                id: "insight-training-social",
                type: .socialMedia, level: .pattern,
                title: "You use social media less on training days.",
                description: "About 33 minutes less, on average.",
                evidence: patterns()[3].evidence,
                confidence: 0.77,
                action: nil,
                chart: .comparison([
                    ChartBar(label: "Training days", value: 41, display: "41m", emphasised: true),
                    ChartBar(label: "Other days", value: 74, display: "74m", emphasised: false),
                ]),
                patternID: "training-day-social"),
            Insight(
                id: "insight-instagram-today",
                type: .socialMedia, level: .observed,
                title: "You opened Instagram 8 times today.",
                description: "Mostly short visits. 5 of them were after 15:30.",
                evidence: Evidence(summary: "Counted today from Screen Time categories.", sampleSize: 8, windowDays: 1,
                                   sources: ["Screen Time categories"],
                                   points: ["Longest visit: 14 minutes, from 17:24.", "Total today: 37 minutes."]),
                confidence: 1, action: nil, chart: nil, patternID: nil),
            Insight(
                id: "insight-after-school",
                type: .socialMedia, level: .pattern,
                title: "You often open Instagram after finishing school.",
                description: "It's the first app you open on 11 of the last 15 school days.",
                evidence: patterns()[2].evidence,
                confidence: 0.86, action: nil,
                chart: .daily(labels: ["M", "T", "W", "T", "F", "M", "T"], values: [52, 38, 61, 44, 57, 49, 41]),
                patternID: "after-school-recreation"),
            Insight(
                id: "insight-transition",
                type: .wellbeing, level: .hypothesis,
                title: "You may be using social media as a transition between school and your next activity.",
                description: "Use tends to stop as soon as something with a clear start time begins. That might mean it's filling a gap rather than something you're choosing.",
                evidence: Evidence(summary: "Inferred from the after-school pattern and 9 days where use ended within 5 minutes of a planned activity.",
                                   sampleSize: 9, windowDays: 21,
                                   sources: ["Screen Time categories", "Calendar"],
                                   points: ["This is a guess. Tell Able if it's wrong and it will stop using it."]),
                confidence: 0.55,
                action: .ask(question: "How could I make the switch after school easier?"),
                chart: nil, patternID: "after-school-recreation"),
            Insight(
                id: "insight-time-blocks",
                type: .productivity, level: .pattern,
                title: "You follow through when there's a time block.",
                description: "Tasks with a set time get done more than twice as often.",
                evidence: patterns()[4].evidence,
                confidence: 0.8,
                action: .startFocus(minutes: 45, title: "Able"),
                chart: .comparison([
                    ChartBar(label: "With a time block", value: 78, display: "78%", emphasised: true),
                    ChartBar(label: "Without", value: 33, display: "33%", emphasised: false),
                ]),
                patternID: "time-block-completion"),
            Insight(
                id: "insight-evening-routine",
                type: .routines, level: .pattern,
                title: "You usually start your evening routine around 21:40.",
                description: "Music, a few messages, then your phone goes quiet.",
                evidence: patterns()[7].evidence,
                confidence: 0.69, action: nil, chart: nil,
                patternID: "evening-routine"),
            Insight(
                id: "insight-clothing-returns",
                type: .projects, level: .observed,
                title: "You've returned to your clothing project 7 times this month.",
                description: "Each visit is mostly supplier research. None have ended with a message to a supplier.",
                evidence: Evidence(summary: "Counted from Notes and research sessions this month.", sampleSize: 7, windowDays: 30,
                                   sources: ["Notes", "Safari history categories"],
                                   points: ["9 suppliers compared.", "Last visit: 2 days ago, 21:05."]),
                confidence: 1,
                action: .openProject(name: "Clothing"),
                chart: .daily(labels: ["W1", "W2", "W3", "W4"], values: [1, 2, 1, 3]),
                patternID: nil),
            Insight(
                id: "insight-spread",
                type: .projects, level: .hypothesis,
                title: "You might be spreading your attention across too many projects.",
                description: "Four projects started within a few weeks, and only one has a next step. That could be exploration, which is healthy, or a sign it's time to choose.",
                evidence: patterns()[5].evidence,
                confidence: 0.58,
                action: .ask(question: "What should I focus on this week?"),
                chart: nil, patternID: "multiple-projects"),
        ]
    }

    // MARK: Memories

    static func memories() -> [Memory] {
        [
            Memory(text: "Wants to work on the Able app tonight.", kind: .intention,
                   source: "You told Able this morning", createdAt: .daysAgo(0, hour: 7, minute: 58)),
            Memory(text: "Wants to try cooking something new this week.", kind: .intention,
                   source: "Notes · \u{201C}Things to try\u{201D}", createdAt: .daysAgo(4, hour: 21, minute: 30)),
            Memory(text: "Wants to contact a clothing supplier about a first run of 50 pieces.", kind: .intention,
                   source: "You told Able last week", createdAt: .daysAgo(9, hour: 20, minute: 2)),
            Memory(text: "Wants to record the first video for the content project.", kind: .intention,
                   source: "Notes · \u{201C}Content ideas\u{201D}", createdAt: .daysAgo(14, hour: 17, minute: 41)),
            Memory(text: "Trains basketball on Tuesdays and Thursdays at 18:30.", kind: .fact,
                   source: "Calendar", createdAt: .daysAgo(30)),
            Memory(text: "In Year 12. School finishes at 15:30.", kind: .fact,
                   source: "You told Able", createdAt: .daysAgo(30)),
            Memory(text: "Prefers short, specific next steps over long plans.", kind: .preference,
                   source: "Noticed from how you respond to suggestions", createdAt: .daysAgo(11)),
            Memory(text: "Wants to travel somewhere new each summer.", kind: .preference,
                   source: "You told Able", createdAt: .daysAgo(21)),
            Memory(text: "Usually listens to music while working on projects.", kind: .observation,
                   source: "Spotify listening times", createdAt: .daysAgo(6)),
        ]
    }

    // MARK: Privacy

    static func privacySettings() -> PrivacySettings {
        PrivacySettings(sources: [
            LearningSource(id: "screentime", name: "App categories", detail: "How long you spend in each kind of app. Never what's on screen.",
                           symbol: "hourglass", isEnabled: true, categories: [.shortFormVideo, .socialMedia, .longFormVideo, .games]),
            LearningSource(id: "calendar", name: "Calendar", detail: "Times and titles of events, to know when you're free.",
                           symbol: "calendar", isEnabled: true, categories: [.calendar]),
            LearningSource(id: "notes", name: "Notes", detail: "Only notes you've put in folders you've shared with Able.",
                           symbol: "note.text", isEnabled: true, categories: [.notes]),
            LearningSource(id: "browsing", name: "Research topics", detail: "Topics from Safari, summarised on device. Never full history.",
                           symbol: "safari", isEnabled: true, categories: [.browsing]),
            LearningSource(id: "music", name: "Listening times", detail: "When you play music, not what you play.",
                           symbol: "music.note", isEnabled: true, categories: [.music]),
            LearningSource(id: "messages", name: "Messages", detail: "Off by default. Able would only see when you message, never what's said.",
                           symbol: "bubble.left.and.bubble.right", isEnabled: false, categories: [.messaging]),
        ])
    }

    // MARK: Week

    static func week() -> WeeklySummary {
        WeeklySummary(weekOf: .daysAgo(1), focusMinutes: 6 * 60 + 10, focusSessions: 8, trainingSessions: 2,
                      topProject: "Able", averageDailyScreenMinutes: 3 * 60 + 12, changeFromLastWeek: -0.11)
    }
}

// MARK: - Date helpers for mock data

extension Date {
    /// Today (or `days` ago) at a given time, in the current calendar.
    static func daysAgo(_ days: Int, hour: Int = 12, minute: Int = 0) -> Date {
        let calendar = Calendar.current
        let start = calendar.startOfDay(for: Date())
        let day = calendar.date(byAdding: .day, value: -days, to: start) ?? start
        return calendar.date(bySettingHour: hour, minute: minute, second: 0, of: day) ?? day
    }

    static func today(_ hour: Int, _ minute: Int) -> Date { daysAgo(0, hour: hour, minute: minute) }
}
