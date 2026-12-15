import Foundation
import Observation

enum AppTab: Hashable {
    case today, insights, chat, you
}

struct FocusSession: Identifiable, Equatable {
    let id = UUID()
    var title: String
    var minutes: Int
    var startedAt: Date

    var endsAt: Date { startedAt.addingTimeInterval(TimeInterval(minutes * 60)) }
}

struct CompletedFocus: Identifiable, Equatable {
    let id = UUID()
    var title: String
    var minutes: Int
    var message: String
}

struct ChatMessage: Identifiable, Equatable {
    enum Role { case user, able }

    let id = UUID()
    var role: Role
    var text: String
    var basedOn: [String] = []
    var followUps: [String] = []
    var action: SuggestionAction?
    var isStreaming = false
}

/// The single source of truth for the prototype. Owns the pipeline:
/// activity → privacy filter → aggregation → context → reasoning → presence.
@MainActor
@Observable
final class AbleStore {
    // MARK: Services (swap these for real implementations)

    @ObservationIgnored private let modelService: any PersonalModelService
    @ObservationIgnored let aiService: any AIService
    @ObservationIgnored private let activityServiceFactory: (DemoScenario) -> any ActivityService
    @ObservationIgnored private let engine = ContextEngine()
    @ObservationIgnored private let privacyFilter = PrivacyFilter()
    @ObservationIgnored private let aggregator = ActivityAggregator()
    @ObservationIgnored private let composer = BriefingComposer()
    @ObservationIgnored private var nudgeTask: Task<Void, Never>?

    // MARK: Personal model

    private(set) var model: PersonalModel?
    var privacy: PrivacySettings
    private(set) var isModelDeleted = false

    // MARK: Now

    var scenario: DemoScenario = .beforeTraining
    private(set) var state: ContextState?
    private(set) var today: DailySummary?
    private(set) var briefing: TodayBriefing?
    private(set) var noticed: Insight?
    private(set) var suggestion: ProactiveSuggestion?
    private(set) var presence = PresenceDecision(level: .ambient, reason: "")
    private(set) var rawEventCount = 0
    private(set) var isLoaded = false

    // MARK: Interface state

    var selectedTab: AppTab = .today {
        didSet {
            guard selectedTab != .today else { return }
            hasExploredBeyondToday = true
            // A one-line nudge belongs to the moment it was offered in. If the
            // person moves on without engaging, Able steps back rather than following.
            if isNudgeVisible && !isNudgeExpanded { hideNudge() }
        }
    }
    private(set) var hasExploredBeyondToday = false
    var isNudgeVisible = false
    var isNudgeExpanded = false
    private var dismissedSuggestions: Set<String> = []
    var isSurfaceOpen = false
    var isIntroVisible = true
    var isHandsFreeOpen = false
    /// Something Able offered out loud, waiting for "yes".
    var pendingVoiceOffer: SuggestionAction?
    var isFocusMinimized = false
    private(set) var focus: FocusSession?
    var completedFocus: CompletedFocus?
    var presentedProject: Project?
    var toast: String?

    // MARK: Chat

    // Notifications and reminders
    var reminders: [Reminder] = []
    var notificationPrefs = NotificationPreferences()
    var notificationsAllowed: Bool?
    var interruptionsToday = 0
    var heldDuringFocus = 0
    @ObservationIgnored var pendingInterruptions = 0
    @ObservationIgnored var backgroundNotificationIDs: [String] = []
    @ObservationIgnored var notificationService: any NotificationService = NoopNotificationService()

    private(set) var chat: [ChatMessage] = []
    private(set) var isThinking = false
    let suggestedPrompts = [
        "What have you learned about me?",
        "When am I most productive?",
        "What habits have changed?",
        "What have I said I wanted to do but haven't done?",
        "What should I focus on this week?",
        "Help me plan tomorrow.",
        "Remind me to message the suppliers at 7pm",
    ]

    init(modelService: any PersonalModelService = MockPersonalModelService(),
         aiService: any AIService = MockAIService(),
         activityServiceFactory: @escaping (DemoScenario) -> any ActivityService = { MockActivityService(scenario: $0) }) {
        self.modelService = modelService
        self.aiService = aiService
        self.activityServiceFactory = activityServiceFactory
        self.privacy = modelService.defaultPrivacySettings()
    }

    // MARK: Derived

    var profile: UserProfile? { model?.profile }
    var memories: [Memory] { model?.memories ?? [] }
    var insights: [Insight] { model?.insights ?? [] }
    var patterns: [BehaviourPattern] { model?.patterns ?? [] }
    var isPaused: Bool { privacy.isLearningPaused }
    var isFocusing: Bool { focus != nil }

    var context: UserContext? {
        guard let model, let state, let today else { return nil }
        return UserContext(profile: model.profile, patterns: model.patterns, insights: model.insights,
                           memories: model.memories, state: state, today: today, week: model.week)
    }

    var greeting: String {
        let hour = Calendar.current.component(.hour, from: state?.now ?? Date())
        switch hour {
        case 5..<12: return "Good morning"
        case 12..<18: return "Good afternoon"
        default: return "Good evening"
        }
    }

    // MARK: Loading

    func load() async {
        guard !isLoaded else { return }
        do {
            model = try await modelService.loadModel()
        } catch {
            model = nil
        }
        await refresh()
        isLoaded = true
        if selectedTab == .today { todayDidAppear() }
    }

    /// Re-runs the whole pipeline for the current moment.
    func refresh() async {
        let activity = activityServiceFactory(scenario)
        do {
            let state = try await activity.currentState()
            let raw = try await activity.events()
            let stats = try await activity.dayStats()

            // Privacy layer first. Nothing downstream sees what the user hasn't allowed.
            let allowed = privacyFilter.filter(raw, settings: privacy)
            let summaries = aggregator.summarize(allowed, until: state.now)

            self.state = state
            self.rawEventCount = raw.filter { $0.start <= state.now }.count
            self.today = DailySummary(date: state.now, focusMinutes: stats.focusMinutes,
                                      trainingCompleted: stats.training == .completed,
                                      trainingLabel: "Training", phoneUseChange: stats.phoneUseChange,
                                      activity: summaries)

            guard let context, !isModelDeleted else {
                briefing = nil; noticed = nil; suggestion = nil
                evaluatePresence()
                return
            }
            briefing = composer.compose(context: context, stats: stats)
            noticed = try? await aiService.generateInsight(context: context)
            suggestion = isPaused ? nil : try? await aiService.generateSuggestion(context: context)
        } catch {
            suggestion = nil
        }
        evaluatePresence()
    }

    private func evaluatePresence() {
        guard let state else { return }
        let live = suggestion.flatMap { dismissedSuggestions.contains($0.id) ? nil : $0 }
        presence = engine.presence(state: state, suggestion: live, isPaused: isPaused, isFocusing: isFocusing)
        if presence.level != .nudge { hideNudge() }
    }

    // MARK: Proactive nudges

    /// Called when Today becomes visible. Able waits before speaking, and waits
    /// less once the person has been exploring (they're clearly engaged).
    func todayDidAppear() {
        // First look at Today: let the person take it in. Once they've explored
        // and come back, Able has earned a moment to speak.
        scheduleNudge(after: hasExploredBeyondToday ? .milliseconds(1100) : .seconds(20))
    }

    func scheduleNudge(after delay: Duration) {
        nudgeTask?.cancel()
        guard presence.level == .nudge, !isNudgeVisible else { return }
        nudgeTask = Task { [weak self] in
            try? await Task.sleep(for: delay)
            guard !Task.isCancelled, let self else { return }
            guard self.presence.level == .nudge, !self.isFocusing, !self.isSurfaceOpen, !self.isHandsFreeOpen else { return }
            self.isNudgeExpanded = false
            self.isNudgeVisible = true
        }
    }

    func dismissNudge() {
        if let suggestion { dismissedSuggestions.insert(suggestion.id) }
        hideNudge()
        evaluatePresence()
    }

    private func hideNudge() {
        nudgeTask?.cancel()
        isNudgeVisible = false
        isNudgeExpanded = false
    }

    /// Demo control: switch the simulated moment and let the pipeline react.
    func setScenario(_ scenario: DemoScenario) async {
        self.scenario = scenario
        dismissedSuggestions.removeAll()
        interruptionsToday = 0
        hideNudge()
        await refresh()
    }

    func showNudgeNow() {
        dismissedSuggestions.removeAll()
        evaluatePresence()
        scheduleNudge(after: .milliseconds(450))
    }

    // MARK: Actions

    func perform(_ action: SuggestionAction) {
        switch action {
        case .startFocus(let minutes, let title):
            startFocus(minutes: minutes, title: title)
        case .openProject(let name):
            hideNudge()
            presentedProject = profile?.projects.first { $0.name == name }
        case .planEvening:
            hideNudge()
            isSurfaceOpen = false
            selectedTab = .chat
            Task { await ask("What could I cook tonight?") }
        }
    }

    func perform(_ action: InsightAction) {
        switch action {
        case .startFocus(let minutes, let title): startFocus(minutes: minutes, title: title)
        case .openProject(let name): presentedProject = profile?.projects.first { $0.name == name }
        case .ask(let question):
            selectedTab = .chat
            Task { await ask(question) }
        }
    }

    func startFocus(minutes: Int, title: String) {
        if let suggestion { dismissedSuggestions.insert(suggestion.id) }
        hideNudge()
        isSurfaceOpen = false
        isFocusMinimized = false
        focus = FocusSession(title: title, minutes: minutes, startedAt: Date())
        evaluatePresence()
    }

    func endFocus() {
        guard let focus else { return }
        let elapsed = max(1, Int(Date().timeIntervalSince(focus.startedAt) / 60))
        let minutes = min(elapsed, focus.minutes)
        let count = (model?.week.focusSessions ?? 0) + 1
        let message = minutes >= focus.minutes
            ? "That's focus session \(count) this week. Training days really are good for you."
            : "Shorter than planned, and that's fine. \(minutes) focused minutes still count."
        completedFocus = CompletedFocus(title: focus.title, minutes: minutes, message: message)
        self.focus = nil
        if heldDuringFocus > 0 {
            toast = "\(heldDuringFocus) notification\(heldDuringFocus == 1 ? "" : "s") held while you focused"
            heldDuringFocus = 0
        }
        evaluatePresence()
    }

    // MARK: Chat

    func ask(_ question: String) async {
        let trimmed = question.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty, !isThinking else { return }
        chat.append(ChatMessage(role: .user, text: trimmed))

        // Reminders don't need the personal model, or an AI.
        if let parsed = ReminderParser().parse(trimmed, now: now) {
            addReminder(parsed)
            chat.append(ChatMessage(role: .able, text: confirmation(for: parsed), basedOn: ["Your request"]))
            return
        }

        guard let context, !isModelDeleted else {
            chat.append(ChatMessage(role: .able, text: "I don't have a personal model for you right now, so I can't answer that honestly. Turn learning back on in You, and I'll start again from scratch."))
            return
        }

        isThinking = true
        let response: AIResponse
        do {
            response = try await aiService.answer(question: trimmed, context: context)
        } catch {
            response = AIResponse(text: "Something went wrong on my side. Try again in a moment.", basedOn: [], followUps: [])
        }
        isThinking = false

        // Reveal word by word, so it reads like it's being said.
        var message = ChatMessage(role: .able, text: "", basedOn: response.basedOn,
                                  followUps: response.followUps, action: response.action, isStreaming: true)
        chat.append(message)
        let index = chat.count - 1
        let words = response.text.split(separator: " ", omittingEmptySubsequences: false)
        for (i, word) in words.enumerated() {
            message.text += (i == 0 ? "" : " ") + word
            chat[index].text = message.text
            try? await Task.sleep(for: .milliseconds(word.contains("\n") ? 90 : 22))
        }
        chat[index].isStreaming = false
    }

    func clearChat() { chat.removeAll() }

    // MARK: Memory

    func deleteMemory(_ id: Memory.ID) {
        model?.memories.removeAll { $0.id == id }
        toast = "Forgotten"
        Task { await refresh() }
    }

    func correctMemory(_ id: Memory.ID, text: String) {
        guard let i = model?.memories.firstIndex(where: { $0.id == id }) else { return }
        model?.memories[i].text = text
        model?.memories[i].correctedByUser = true
        toast = "Updated"
        Task { await refresh() }
    }

    func dismissInsight(_ id: Insight.ID) {
        model?.insights.removeAll { $0.id == id }
        toast = "Able won't use this again"
    }

    // MARK: Privacy

    func setPaused(_ paused: Bool) {
        privacy.isLearningPaused = paused
        if paused { isSurfaceOpen = false }
        Task { await refresh() }
    }

    func setSource(_ id: LearningSource.ID, enabled: Bool) {
        guard let i = privacy.sources.firstIndex(where: { $0.id == id }) else { return }
        privacy.sources[i].isEnabled = enabled
        Task { await refresh() }
    }

    func deleteAllData() {
        model?.memories.removeAll()
        model?.insights.removeAll()
        model?.patterns.removeAll()
        chat.removeAll()
        isModelDeleted = true
        toast = "Your personal model was deleted"
        Task { await refresh() }
    }

    /// Prototype only: bring the demo data back.
    func restoreDemoData() async {
        isModelDeleted = false
        isLoaded = false
        privacy = modelService.defaultPrivacySettings()
        await load()
    }

    /// The minimum the reasoning layer sees, for transparency in the UI.
    var aggregatedPreview: [ActivitySummary] { Array((today?.activity ?? []).prefix(5)) }
}
