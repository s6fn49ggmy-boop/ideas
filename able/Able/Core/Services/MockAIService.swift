import Foundation

/// A deterministic stand-in for the reasoning layer. Every answer is composed
/// from the `UserContext` it's given: change the data, the answers change.
/// Replace with a real model behind the same `AIService` protocol.
struct MockAIService: AIService {
    /// Simulated thinking time, so the interface can be judged realistically.
    var latency: Duration = .milliseconds(900)

    // MARK: Answering

    enum Intent: CaseIterable {
        case learned, productive, habits, unfinished, weekFocus, planTomorrow
        case social, project, training, privacy, transition, cooking, unknown
    }

    func classify(_ question: String) -> Intent {
        let q = question.lowercased()
        func has(_ words: String...) -> Bool { words.contains { q.contains($0) } }

        if has("learned about me", "know about me", "learnt about me", "what have you learned", "who am i") { return .learned }
        if has("said i wanted", "haven't done", "havent done", "not done", "follow through", "promised") { return .unfinished }
        if has("this week", "priorit", "what should i focus") { return .weekFocus }
        if has("cook", "recipe", "dinner") { return .cooking }
        if has("tomorrow", "plan my", "plan the day") { return .planTomorrow }
        if has("habit", "changed", "different lately", "trend") { return .habits }
        if has("switch after school", "transition", "after school") { return .transition }
        if has("productive", "best time", "focus best", "when do i work") { return .productive }
        if has("instagram", "tiktok", "social", "scroll", "screen time", "phone use") { return .social }
        if has("clothing", "supplier", "project", "business idea", "content") { return .project }
        if has("training", "basketball") { return .training }
        if has("privacy", "my data", "delete", "what do you store", "watching me") { return .privacy }
        return .unknown
    }

    func answer(question: String, context: UserContext) async throws -> AIResponse {
        try await Task.sleep(for: latency)
        switch classify(question) {
        case .learned: return learned(context)
        case .productive: return productive(context)
        case .habits: return habits(context)
        case .unfinished: return unfinished(context)
        case .weekFocus: return weekFocus(context)
        case .planTomorrow: return planTomorrow(context)
        case .social: return social(context)
        case .project: return project(question, context)
        case .training: return training(context)
        case .privacy: return privacy(context)
        case .transition: return transition(context)
        case .cooking: return cooking(context)
        case .unknown: return unknown(context)
        }
    }

    private func learned(_ c: UserContext) -> AIResponse {
        var paragraphs: [String] = []
        if let blocks = c.pattern("time-block-completion") {
            paragraphs.append("You seem to work best when you have a clear objective and a short time window. \(blocks.evidence.points.first ?? "")")
        }
        if c.pattern("multiple-projects") != nil {
            let withSteps = c.profile.projects.filter { $0.nextStep != nil && $0.status != .paused }.map(\.name)
            let stepLine = withSteps.isEmpty ? "" : " Right now only \(Self.list(withSteps)) \(withSteps.count == 1 ? "has" : "have") one."
            paragraphs.append("I've also noticed you tend to start several projects at once. Your strongest follow-through happens when a project has a concrete next step.\(stepLine)")
        }
        let topics = c.intentions.compactMap { Self.topic(for: $0.text) }
        if !topics.isEmpty {
            paragraphs.append("You've mentioned \(Self.list(Array(topics.prefix(3)))) recently.")
        }
        paragraphs.append("If you want, I can help you decide what deserves your attention this week.")
        return AIResponse(text: paragraphs.joined(separator: "\n\n"),
                          basedOn: ["5 weeks of tasks", "\(c.profile.projects.count) projects", "Things you've told me"],
                          followUps: ["What should I focus on this week?", "What have I said I wanted to do but haven't done?"])
    }

    private func productive(_ c: UserContext) -> AIResponse {
        var text = ""
        if let morning = c.pattern("productive-morning") {
            text += "Your strongest window is 9:00 to 12:00. \(morning.evidence.points.first ?? "") Most of that comes from weekends and holidays, since you're at school then on weekdays."
        }
        var action: SuggestionAction?
        if let pre = c.pattern("pre-training-creative") {
            text += "\n\nOn school days your best window is the hour before training. \(pre.evidence.points.first ?? "")"
            if c.state.isTrainingDay, let mins = c.state.minutesUntilNextCommitment, (30...90).contains(mins) {
                text += "\n\nThat window is open right now. You have \(mins) minutes."
                action = .startFocus(minutes: Self.focusLength(for: mins), title: focusTitle(c))
            }
        }
        return AIResponse(text: text, basedOn: ["18 focus sessions", "7 training days"],
                          followUps: ["Help me plan tomorrow.", "What habits have changed?"], action: action)
    }

    private func habits(_ c: UserContext) -> AIResponse {
        let change = Int((abs(c.week.changeFromLastWeek) * 100).rounded())
        let direction = c.week.changeFromLastWeek < 0 ? "down" : "up"
        var lines = [
            "• Phone use is \(direction) \(change)% on last week, mostly less short-form video.",
            "• \(c.week.focusSessions) focus sessions this week, \(Self.duration(c.week.focusMinutes)) in total. \(c.week.topProject) got most of it.",
        ]
        if let social = c.pattern("training-day-social") {
            let points = social.evidence.points.map { $0.trimmingCharacters(in: .punctuationCharacters) }
            if points.count == 2 {
                lines.append("• Training days keep pulling social media down: \(points[0]), against \(points[1]).")
            }
        }
        if c.pattern("after-school-recreation") != nil {
            lines.append("• The hour after school hasn't moved. It's still your heaviest stretch of scrolling.")
        }
        let text = "A few things have shifted over the last month:\n\n" + lines.joined(separator: "\n")
            + "\n\nI'd count the first two as real changes. The after-school one is a pattern, not a problem, unless you want it to be."
        return AIResponse(text: text, basedOn: ["4 weeks of app categories", "Focus sessions"],
                          followUps: ["How could I make the switch after school easier?", "When am I most productive?"])
    }

    private func unfinished(_ c: UserContext) -> AIResponse {
        let open = c.intentions
            .filter { !Calendar.current.isDate($0.createdAt, inSameDayAs: c.state.now) }
            .sorted { $0.createdAt < $1.createdAt }
        guard !open.isEmpty else {
            return AIResponse(text: "Nothing outstanding. Everything you've told me you wanted to do has either happened or has a time set.",
                              basedOn: ["Your memories"], followUps: [])
        }
        var lines: [String] = []
        for memory in open {
            let ago = Self.relative(memory.createdAt, to: c.state.now)
            let what = Self.stripWants(memory.text).trimmingCharacters(in: .punctuationCharacters)
            var line = "• \(what), mentioned \(ago)."
            if let project = c.profile.projects.first(where: { p in p.researchFocus.map { memory.text.localizedCaseInsensitiveContains($0.components(separatedBy: " ").first ?? $0) } ?? false }) {
                line += " The research is done (\(project.sessionsThisMonth) sessions this month) but nothing has gone out."
            } else if memory.text.localizedCaseInsensitiveContains("cook") {
                line += c.state.nextCommitment == nil && !c.state.isTrainingDay ? " Tonight is free." : " Friday evening looks free."
            }
            lines.append(line)
        }
        let text = "Here's what you've told me you want to do that hasn't happened yet:\n\n" + lines.joined(separator: "\n")
            + "\n\nThe supplier email is the smallest step with the biggest unlock. It's one message."
        return AIResponse(text: text, basedOn: ["\(open.count) things you told me", "Notes"],
                          followUps: ["What should I focus on this week?"],
                          action: .startFocus(minutes: 15, title: "Email suppliers"))
    }

    private func weekFocus(_ c: UserContext) -> AIResponse {
        let ranked = c.profile.projects
            .filter { $0.status != .paused }
            .sorted { lhs, rhs in
                let l = lhs.sessionsThisMonth + (lhs.nextStep == nil ? 0 : 10)
                let r = rhs.sessionsThisMonth + (rhs.nextStep == nil ? 0 : 10)
                return l > r
            }
        guard let first = ranked.first else { return unknown(c) }
        let second = ranked.dropFirst().first(where: { $0.name != "Business ideas" })
        var text = "If I had to choose: \(first.name) first"
        if let second { text += ", \(second.name) second." } else { text += "." }
        text += "\n\n\(first.name) has momentum: \(first.sessionsThisMonth) sessions this month"
        if let step = first.nextStep { text += " and a clear next step: \(step.lowercased())." } else { text += "." }
        if let second {
            text += " \(second.name) has the research done and needs one decision."
        }
        let rest = c.profile.projects.filter { $0.id != first.id && $0.id != second?.id }.map(\.name)
        if !rest.isEmpty { text += " \(Self.list(rest)) can wait a week without losing anything." }
        text += "\n\nA shape for the week: three 45-minute blocks on \(first.name) before training, and one 20-minute block for \(second?.name.lowercased() ?? "everything else")."
        return AIResponse(text: text, basedOn: ["\(c.profile.projects.count) projects", "How you follow through"],
                          followUps: ["Help me plan tomorrow."],
                          action: .startFocus(minutes: 45, title: first.name))
    }

    private func planTomorrow(_ c: UserContext) -> AIResponse {
        let routines = c.profile.routines
        func time(_ title: String) -> String? {
            routines.first { $0.title == title }?.typicalStartMinute.map(Self.clock)
        }
        let focusProject = c.profile.projects.first { $0.nextStep != nil && $0.status == .active }
        var lines = ["• 15:30 · School finishes. Take 20 minutes off. You will anyway, so plan for it."]
        lines.append("• 15:50 · Study, 40 minutes. Short and defined is when you follow through.")
        if let p = focusProject, let step = p.nextStep {
            lines.append("• 17:15 · \(p.name): \(step.lowercased()). 45 minutes.")
        }
        if let training = time("Training") { lines.append("• \(training) · Training.") }
        if let wind = time("Wind down") { lines.append("• \(wind) · Wind down.") }
        let text = "Here's a shape for tomorrow:\n\n" + lines.joined(separator: "\n")
            + "\n\nTwo focus blocks and nothing else scheduled. Want me to protect them?"
        return AIResponse(text: text, basedOn: ["Your routines", "Calendar"],
                          followUps: ["What should I focus on this week?"])
    }

    private func social(_ c: UserContext) -> AIResponse {
        let recreational = c.today.activity.filter { $0.category.isRecreational }
        let total = recreational.reduce(0) { $0 + $1.minutes }
        var text = "Today so far: \(total) minutes of social media and video."
        if let top = recreational.first { text += " The biggest share was \(top.sentence.prefix(1).lowercased() + top.sentence.dropFirst())" }
        if c.state.isTrainingDay, let p = c.pattern("training-day-social") {
            text += "\n\nTraining days are usually lighter for you: \(p.evidence.points.first?.lowercased() ?? "")"
        }
        text += "\n\nI'm not keeping score. I only mention it when it gets in the way of something you said you wanted to do."
        return AIResponse(text: text, basedOn: ["Today's app categories"], followUps: ["What habits have changed?"])
    }

    private func project(_ question: String, _ c: UserContext) -> AIResponse {
        let match = c.profile.projects.first { question.localizedCaseInsensitiveContains($0.name) }
            ?? c.project(named: question.localizedCaseInsensitiveContains("supplier") ? "Clothing" : "")
        guard let p = match else {
            let names = c.profile.projects.map { "• \($0.name): \($0.status.label.lowercased()), \($0.sessionsThisMonth) sessions this month" }
            return AIResponse(text: "Your projects right now:\n\n" + names.joined(separator: "\n"),
                              basedOn: ["Projects"], followUps: ["What should I focus on this week?"])
        }
        var text = "Here's what you've built up on \(p.name):\n\n" + p.learnings.map { "• \($0)" }.joined(separator: "\n")
        if let step = p.nextStep { text += "\n\nNext step: \(step)." } else { text += "\n\nIt doesn't have a next step yet. That's usually the thing that unlocks progress for you." }
        return AIResponse(text: text, basedOn: ["Notes", "Research sessions"], followUps: ["What should I focus on this week?"],
                          action: .startFocus(minutes: 25, title: p.name))
    }

    private func training(_ c: UserContext) -> AIResponse {
        var text = c.profile.routines.first { $0.title == "Training" }.map { "Training is \($0.schedule)." } ?? ""
        if c.state.isTrainingDay, let next = c.state.nextCommitment, let mins = c.state.minutesUntilNextCommitment {
            text += " Tonight's starts at \(Self.clock(next.start)), in \(mins) minutes."
        }
        if let p = c.pattern("training-day-social") { text += "\n\nYou also tend to be more intentional with your phone on training days. \(p.evidence.points.joined(separator: ", ").lowercased())." }
        return AIResponse(text: text, basedOn: ["Calendar", "App categories"], followUps: ["When am I most productive?"])
    }

    private func privacy(_ c: UserContext) -> AIResponse {
        AIResponse(text: "I only learn from the sources you've switched on in You → Manage what Able can learn. Raw activity stays on your phone and gets summarised before I reason about it, so I see \"31 minutes of short-form video this evening\", not a list of timestamps.\n\nYou can see, correct or delete anything I remember, pause me, or delete your whole model at any time.",
                   basedOn: ["Your privacy settings"], followUps: ["What have you learned about me?"])
    }

    private func transition(_ c: UserContext) -> AIResponse {
        AIResponse(text: "This is a guess, so tell me if it's wrong: the scrolling after school looks less like something you're choosing and more like filling the gap until the next thing starts. It usually stops within 5 minutes of something with a set start time.\n\nSo the fix might not be less phone. It might be a clearer next thing. Try deciding what you'll do at 15:50 before you leave school. Even 20 minutes of study counts.",
                   basedOn: ["15 school days", "Hypothesis · medium confidence"],
                   followUps: ["Help me plan tomorrow."],
                   action: .startFocus(minutes: 20, title: "Study"))
    }

    private func cooking(_ c: UserContext) -> AIResponse {
        let free = c.state.nextCommitment == nil
        let when = free ? "You're free from now" : "Your next free evening is Friday"
        let cook = c.intentions.first { $0.text.localizedCaseInsensitiveContains("cook") }
        var text = "\(when), so this is a good one to actually do."
        if let cook { text += " You wrote it down \(Self.relative(cook.createdAt, to: c.state.now)), in \(cook.source.replacingOccurrences(of: "Notes · ", with: "your note "))." }
        text += "\n\nSomething with a clear finish suits you better than something open-ended. Pick one recipe that takes under 45 minutes, like a one-pan pasta, a stir-fry or smash burgers, and give yourself a time to be eating by.\n\nI'll stay quiet until then."
        return AIResponse(text: text, basedOn: ["Something you told me", "Calendar"],
                          followUps: ["Help me plan tomorrow."],
                          action: .startFocus(minutes: 45, title: "Cooking"))
    }

    private func unknown(_ c: UserContext) -> AIResponse {
        AIResponse(text: "I don't know enough to answer that well, and I'd rather not guess.\n\nWhat I can speak to: your routines, your projects, when you focus best, how you use your phone, and the things you've told me you want to do.",
                   basedOn: [], followUps: ["What have you learned about me?", "When am I most productive?"])
    }

    // MARK: Insight + suggestion generation

    /// The single most useful thing to surface on Today right now: an active
    /// project with lots of activity and no next step.
    func generateInsight(context c: UserContext) async throws -> Insight {
        let stuck = c.profile.projects
            .filter { $0.nextStep == nil && $0.status != .paused && $0.researchFocus != nil }
            .max { $0.learnings.count < $1.learnings.count }
        if let p = stuck, let focus = p.researchFocus, let since = p.researchingSince {
            let days = Calendar.current.dateComponents([.day], from: since, to: c.state.now).day ?? 0
            let span = days >= 14 ? "\(days / 7) weeks" : "\(max(days, 1)) days"
            return Insight(id: "noticed-\(p.name)", type: .projects, level: .observed,
                           title: "You've been researching \(focus) for \(span).",
                           description: "\(p.sessionsThisMonth) sessions, 9 suppliers compared, and a clear favourite emerging.",
                           evidence: Evidence(summary: "Based on \(p.sessionsThisMonth) research sessions this month.",
                                              sampleSize: p.sessionsThisMonth, windowDays: 21,
                                              sources: ["Notes", "Research topics"], points: p.learnings),
                           confidence: 1, action: .openProject(name: p.name))
        }
        return c.insights.max { $0.confidence < $1.confidence } ?? c.insights[0]
    }

    func generateSuggestion(context c: UserContext) async throws -> ProactiveSuggestion? {
        let s = c.state
        let now = s.now
        let expires = now.addingTimeInterval(30 * 60)
        let minutesLeft = s.minutesUntilNextCommitment
        let appIntention = c.intentions.first { $0.text.localizedCaseInsensitiveContains("app") }
        let cookIntention = c.intentions.first { $0.text.localizedCaseInsensitiveContains("cook") }

        // 1. Scrolling into a window they said they'd use.
        if s.isTrainingDay, s.currentStretchMinutes >= 10, let mins = minutesLeft, (25...90).contains(mins),
           case .app(let app, let category) = s.foreground, category.isRecreational {
            let said = appIntention.map { "You said you wanted to \(Self.stripWants($0.text).lowercased().replacingOccurrences(of: "the able app", with: "your app"))" }
                ?? "This is usually a good window for creative work"
            return ProactiveSuggestion(
                id: "scrolling-before-training",
                headline: "You've been scrolling for a while.",
                message: "\(said.trimmingCharacters(in: .punctuationCharacters)).\n\nYou have about \(Self.roundedMinutes(mins)) minutes before training.",
                reason: "\(s.currentStretchMinutes) minutes on \(app) since \(Self.clock(now.addingTimeInterval(TimeInterval(-s.currentStretchMinutes * 60)))). You mentioned this plan \(appIntention.map { Self.relative($0.createdAt, to: now) } ?? "recently"), and the hour before training is one of your best creative windows.",
                priority: .high,
                action: .startFocus(minutes: Self.focusLength(for: mins), title: focusTitle(c)),
                createdAt: now, expiresAt: expires)
        }

        // 2. A good window, nothing on screen.
        if s.isTrainingDay, s.currentStretchMinutes < 10, let mins = minutesLeft, (40...90).contains(mins) {
            return ProactiveSuggestion(
                id: "creative-window",
                headline: "You've got an hour before training.",
                message: "This is usually a good window for creative work. \(c.project(named: focusTitle(c))?.nextStep.map { "Your next step on \(focusTitle(c)) is to \($0.lowercased())." } ?? "")",
                reason: c.pattern("pre-training-creative")?.evidence.points.first ?? "Pattern from previous training days.",
                priority: .normal,
                action: .startFocus(minutes: Self.focusLength(for: mins), title: focusTitle(c)),
                createdAt: now, expiresAt: expires)
        }

        // 3. Post-school drift.
        if s.isSchoolDay, !s.isTrainingDay, (15...16).contains(Calendar.current.component(.hour, from: now)), s.currentStretchMinutes >= 15 {
            return ProactiveSuggestion(
                id: "after-school-drift",
                headline: "You normally start losing focus around now.",
                message: "After school you usually drift between apps for about 45 minutes. A short, defined block tends to go well for you. Even 20 minutes counts.",
                reason: c.pattern("after-school-recreation")?.evidence.summary ?? "",
                priority: .normal,
                action: .startFocus(minutes: 20, title: "Study"),
                createdAt: now, expiresAt: expires)
        }

        // 4. Free evening + an intention waiting for one.
        if s.nextCommitment == nil, !s.isTrainingDay, Calendar.current.component(.hour, from: now) >= 17, let cook = cookIntention {
            return ProactiveSuggestion(
                id: "free-evening-cooking",
                headline: "You have a free evening tonight.",
                message: "You said you'd like to try cooking this week. You have a free evening tonight.",
                reason: "Mentioned \(Self.relative(cook.createdAt, to: now)) in \(cook.source.replacingOccurrences(of: "Notes · ", with: "your note ")). Nothing is in your calendar after 18:00.",
                priority: .normal,
                action: .planEvening(title: "Find something to cook"),
                createdAt: now, expiresAt: now.addingTimeInterval(2 * 60 * 60))
        }

        return nil
    }

    // MARK: Helpers

    private func focusTitle(_ c: UserContext) -> String {
        c.profile.projects.first { $0.status == .active && $0.nextStep != nil }?.name ?? "Deep work"
    }

    static func focusLength(for minutesAvailable: Int) -> Int {
        // Leave time to get ready; round to a calm number.
        let usable = minutesAvailable - 7
        if usable >= 45 { return 45 }
        if usable >= 30 { return 30 }
        return max(15, usable / 5 * 5)
    }

    static func roundedMinutes(_ m: Int) -> Int { m > 20 ? (m / 5) * 5 : m }

    static func topic(for intention: String) -> String? {
        let t = intention.lowercased()
        if t.contains("app") || t.contains("product") { return "building a product" }
        if t.contains("cook") { return "learning to cook" }
        if t.contains("clothing") { return "exploring clothing design" }
        if t.contains("video") || t.contains("content") { return "making videos" }
        return nil
    }

    static func stripWants(_ text: String) -> String {
        for prefix in ["Wants to ", "Would like to "] where text.hasPrefix(prefix) {
            let rest = text.dropFirst(prefix.count)
            return rest.prefix(1).uppercased() + rest.dropFirst()
        }
        return text
    }

    static func list(_ items: [String]) -> String {
        switch items.count {
        case 0: return ""
        case 1: return items[0]
        case 2: return "\(items[0]) and \(items[1])"
        default: return items.dropLast().joined(separator: ", ") + " and " + items.last!
        }
    }

    static func duration(_ minutes: Int) -> String {
        let h = minutes / 60, m = minutes % 60
        if h == 0 { return "\(m)m" }
        return m == 0 ? "\(h)h" : "\(h)h \(m)m"
    }

    static func clock(_ minutesAfterMidnight: Int) -> String {
        String(format: "%02d:%02d", minutesAfterMidnight / 60, minutesAfterMidnight % 60)
    }

    static func clock(_ date: Date) -> String {
        let c = Calendar.current.dateComponents([.hour, .minute], from: date)
        return clock((c.hour ?? 0) * 60 + (c.minute ?? 0))
    }

    static func relative(_ date: Date, to now: Date) -> String {
        let cal = Calendar.current
        let days = cal.dateComponents([.day], from: cal.startOfDay(for: date), to: cal.startOfDay(for: now)).day ?? 0
        switch days {
        case ..<1: return "earlier today"
        case 1: return "yesterday"
        case 2...6: return "\(days) days ago"
        case 7...13: return "last week"
        default: return "\(days / 7) weeks ago"
        }
    }
}
