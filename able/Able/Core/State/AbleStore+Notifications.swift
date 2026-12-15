import Foundation

/// Reminders, and the rules for when Able may reach someone outside the app.
///
/// Able is quiet by default. Outside the app it only uses ordinary iOS
/// notifications the person has allowed, with a daily cap on interruptions.
/// It can't draw over other apps.
extension AbleStore {
    static let maxInterruptionsPerDay = 3

    var now: Date { state?.now ?? Date() }

    // MARK: Reminders

    @discardableResult
    func addReminder(_ parsed: ParsedReminder) -> Reminder {
        let reminder = Reminder(id: UUID(), text: parsed.task,
                                due: now.addingTimeInterval(TimeInterval(parsed.minutesFromNow * 60)),
                                label: parsed.label)
        reminders.append(reminder)
        reminders.sort { $0.due < $1.due }

        let delay = notificationPrefs.demoTiming ? 10 : TimeInterval(max(1, parsed.minutesFromNow) * 60)
        let notification = AbleNotification(id: Self.reminderID(reminder.id), kind: .reminder,
                                            title: reminder.text,
                                            body: "Reminder for \(ReminderParser.clock(minutesOfDay(reminder.due))). You asked me to remind you.",
                                            level: .active, delay: delay, laterText: reminder.text)
        Task { [weak self] in
            guard let self else { return }
            await self.ensureNotificationPermission()
            await self.notificationService.schedule(notification)
            try? await Task.sleep(for: .seconds(delay))
            self.reminders.removeAll { $0.id == reminder.id }
        }
        return reminder
    }

    func remindLater(_ text: String, minutes: Int) {
        let reminder = addReminder(ParsedReminder(task: text, minutesFromNow: minutes, label: "in \(minutes) minutes", guessedTime: false))
        toast = "I'll remind you at \(ReminderParser.clock(minutesOfDay(reminder.due)))"
    }

    func remindLaterFromNudge() {
        guard let suggestion else { return }
        let text: String
        if case .startFocus(_, let title)? = suggestion.action { text = "Work on \(title)" } else { text = suggestion.headline }
        dismissNudge()
        remindLater(text, minutes: 30)
    }

    func cancelReminder(_ id: Reminder.ID) {
        reminders.removeAll { $0.id == id }
        notificationService.cancel(ids: [Self.reminderID(id)])
    }

    /// What Able says back after setting a reminder.
    func confirmation(for parsed: ParsedReminder) -> String {
        var text = "Done. I'll remind you \(parsed.label): \(parsed.task)."
        if parsed.guessedTime { text += " You didn't say when, so I picked an hour from now." }
        if notificationPrefs.demoTiming { text += "\n\nDemo timing is on, so it'll arrive in about 10 seconds." }
        return text
    }

    func ensureNotificationPermission() async {
        if notificationsAllowed == nil {
            notificationsAllowed = await notificationService.requestAuthorization()
        }
    }

    // MARK: Leaving the app

    /// The person left Able: decide whether anything is worth reaching them for.
    /// Scheduled now, and cancelled if they come back first.
    func appDidEnterBackground() {
        guard !isPaused, !isModelDeleted, isLoaded else { return }
        let fast = notificationPrefs.demoTiming
        var planned: [AbleNotification] = []

        if notificationPrefs.nudges, presence.level == .nudge, let suggestion {
            let loud = interruptionsToday < Self.maxInterruptionsPerDay
            if loud { interruptionsToday += 1; pendingInterruptions += 1 }
            var n = AbleNotification(id: "able.nudge.\(suggestion.id)", kind: .nudge,
                                     title: suggestion.headline,
                                     body: suggestion.message.components(separatedBy: .newlines).filter { !$0.isEmpty }.joined(separator: " "),
                                     level: loud ? .active : .passive, delay: fast ? 6 : 120)
            if case .startFocus(let minutes, let title)? = suggestion.action {
                n.focusMinutes = minutes
                n.focusTitle = title
                n.laterText = "Work on \(title)"
            } else {
                n.laterText = suggestion.headline
            }
            planned.append(n)
        }

        if let state, let next = state.nextCommitment, let minutes = state.minutesUntilNextCommitment, minutes <= 90 {
            let start = minutesOfDay(next.start)
            let leaveIn = max(1, minutes - 20)
            planned.append(AbleNotification(id: "able.leave", kind: .leave,
                                            title: "Time to get ready for \(next.title)",
                                            body: "\(next.title) starts at \(ReminderParser.clock(start)). Leave by \(ReminderParser.clock(start - 20)) to be on time.",
                                            level: notificationPrefs.timeSensitive ? .timeSensitive : .active,
                                            delay: fast ? 14 : TimeInterval(leaveIn * 60),
                                            laterText: "Leave for \(next.title)"))
        }

        guard !planned.isEmpty else { return }
        backgroundNotificationIDs = planned.map(\.id)
        Task { [weak self] in
            guard let self else { return }
            await self.ensureNotificationPermission()
            for n in planned { await self.notificationService.schedule(n) }
        }
    }

    /// Back in the app before anything was sent: nothing needs to interrupt.
    func appDidBecomeActive() {
        guard !backgroundNotificationIDs.isEmpty else { return }
        notificationService.cancel(ids: backgroundNotificationIDs)
        backgroundNotificationIDs = []
        interruptionsToday = max(0, interruptionsToday - pendingInterruptions)
        pendingInterruptions = 0
    }

    /// A notification is about to show while Able is open.
    func shouldHoldNotification(timeSensitive: Bool) -> Bool {
        guard isFocusing, notificationPrefs.holdDuringFocus, !timeSensitive else { return false }
        heldDuringFocus += 1
        return true
    }

    func handle(_ response: NotificationResponse) {
        // Anything acted on was delivered, so it isn't pending any more.
        backgroundNotificationIDs = []
        pendingInterruptions = 0
        isIntroVisible = false
        switch response {
        case .open(let kind):
            selectedTab = .today
            if kind == .nudge { showNudgeNow() }
        case .startFocus(let minutes, let title):
            startFocus(minutes: minutes, title: title)
        case .remindLater(let text, let minutes):
            remindLater(text, minutes: minutes)
        case .done:
            toast = "Nice. Ticked off."
        case .notNow:
            dismissNudge()
        }
    }

    // MARK: Screen Time limits

    /// What Able says when a limit on an app like TikTok is reached.
    struct LimitContext: Equatable, Sendable {
        var line: String
        var focusMinutes: Int?
        var focusTitle: String?
    }

    var limitContext: LimitContext {
        var parts: [String] = []
        if let state, let next = state.nextCommitment, let minutes = state.minutesUntilNextCommitment, minutes < 180 {
            parts.append("\(next.title) is at \(ReminderParser.clock(minutesOfDay(next.start))).")
        }
        var focusMinutes: Int?
        var focusTitle: String?
        if case .startFocus(let m, let t)? = briefing?.primary?.action {
            parts.append("Still time for \(m) minutes on \(t) first.")
            focusMinutes = m
            focusTitle = t
        } else if let hour = state.map({ Calendar.current.component(.hour, from: $0.now) }), hour >= 20 {
            parts.append("It's getting late. Maybe a good point to stop.")
        }
        if parts.isEmpty { parts.append("Is this still what you want to be doing?") }
        return LimitContext(line: parts.joined(separator: " "), focusMinutes: focusMinutes, focusTitle: focusTitle)
    }

    // MARK: Helpers

    static func reminderID(_ id: UUID) -> String { "able.reminder.\(id.uuidString)" }

    func minutesOfDay(_ date: Date) -> Int {
        let parts = Calendar.current.dateComponents([.hour, .minute], from: date)
        return (parts.hour ?? 0) * 60 + (parts.minute ?? 0)
    }
}
