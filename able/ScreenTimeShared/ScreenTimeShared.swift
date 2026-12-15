import Foundation
import DeviceActivity
import FamilyControls
import ManagedSettings
import UserNotifications

/// What the app and its Screen Time extensions share, through an App Group.
///
/// The person picks apps in Apple's own picker, so Able only ever holds
/// opaque tokens: it can't see which apps they are, or what happens inside
/// them. It only learns that a time limit the person set was reached.
enum ScreenTimeShared {
    enum Style: String, Codable, Sendable {
        /// Cover the app with an Able screen.
        case pause
        /// A notification on top of the app.
        case notify
    }

    struct Settings: Codable, Equatable {
        var isOn = false
        var selection = FamilyActivitySelection()
        var thresholdMinutes = 20
        var style: Style = .pause
        /// One line about what matters right now, written by the app.
        var contextLine = "Is this still what you want to be doing?"
        var focusMinutes: Int?
        var focusTitle: String?
    }

    static let activity = DeviceActivityName("able.daily")
    static let snoozeActivity = DeviceActivityName("able.snooze")
    static let event = DeviceActivityEvent.Name("able.limit")
    static let store = ManagedSettingsStore(named: ManagedSettingsStore.Name("able"))

    /// "group.<app bundle id>", worked out the same way in the app and every extension.
    static var appGroup: String {
        var id = Bundle.main.bundleIdentifier ?? "com.example.able"
        for suffix in [".monitor", ".shield", ".shieldaction", ".controls"] where id.hasSuffix(suffix) {
            id = String(id.dropLast(suffix.count))
        }
        return "group." + id
    }

    private static var defaults: UserDefaults { UserDefaults(suiteName: appGroup) ?? .standard }
    private static let key = "able.screentime.settings"

    static func load() -> Settings {
        guard let data = defaults.data(forKey: key),
              let settings = try? JSONDecoder().decode(Settings.self, from: data) else { return Settings() }
        return settings
    }

    static func save(_ settings: Settings) {
        if let data = try? JSONEncoder().encode(settings) { defaults.set(data, forKey: key) }
    }

    // MARK: Monitoring

    /// Watches the chosen apps every day, and fires once they've been used for the limit.
    static func startMonitoring(_ settings: Settings) throws {
        let center = DeviceActivityCenter()
        center.stopMonitoring([activity, snoozeActivity])
        clearShield()
        guard settings.isOn, !isEmpty(settings.selection) else { return }
        let schedule = DeviceActivitySchedule(intervalStart: DateComponents(hour: 0, minute: 0),
                                              intervalEnd: DateComponents(hour: 23, minute: 59),
                                              repeats: true)
        try center.startMonitoring(activity, during: schedule,
                                   events: [event: limitEvent(settings, minutes: settings.thresholdMinutes)])
    }

    /// "5 more minutes": watch again from now, for five minutes of use.
    static func snooze(minutes: Int = 5) {
        let settings = load()
        clearShield()
        let now = Calendar.current.dateComponents([.hour, .minute], from: Date())
        // A monitored interval has to be at least 15 minutes long.
        guard let hour = now.hour, let minute = now.minute, hour * 60 + minute <= 23 * 60 + 40 else { return }
        let schedule = DeviceActivitySchedule(intervalStart: DateComponents(hour: hour, minute: minute),
                                              intervalEnd: DateComponents(hour: 23, minute: 59),
                                              repeats: false)
        let center = DeviceActivityCenter()
        center.stopMonitoring([snoozeActivity])
        try? center.startMonitoring(snoozeActivity, during: schedule,
                                    events: [event: limitEvent(settings, minutes: minutes)])
    }

    static func stopMonitoring() {
        DeviceActivityCenter().stopMonitoring([activity, snoozeActivity])
        clearShield()
    }

    private static func limitEvent(_ settings: Settings, minutes: Int) -> DeviceActivityEvent {
        DeviceActivityEvent(applications: settings.selection.applicationTokens,
                            categories: settings.selection.categoryTokens,
                            webDomains: settings.selection.webDomainTokens,
                            threshold: DateComponents(minute: minutes))
    }

    static func isEmpty(_ selection: FamilyActivitySelection) -> Bool {
        selection.applicationTokens.isEmpty && selection.categoryTokens.isEmpty && selection.webDomainTokens.isEmpty
    }

    // MARK: Stepping in

    /// Called by the monitor extension when the limit is reached.
    static func limitReached() {
        let settings = load()
        guard settings.isOn else { return }
        switch settings.style {
        case .pause:
            store.shield.applications = settings.selection.applicationTokens.isEmpty ? nil : settings.selection.applicationTokens
            store.shield.applicationCategories = settings.selection.categoryTokens.isEmpty ? nil : .specific(settings.selection.categoryTokens)
            store.shield.webDomains = settings.selection.webDomainTokens.isEmpty ? nil : settings.selection.webDomainTokens
        case .notify:
            notify(title: "You've been scrolling for \(settings.thresholdMinutes) minutes",
                   body: settings.contextLine, settings: settings)
        }
    }

    static func clearShield() {
        store.clearAllSettings()
    }

    /// Uses the app's notification categories, so the buttons match Able's other nudges.
    static func notify(title: String, body: String, settings: Settings) {
        let content = UNMutableNotificationContent()
        content.title = title
        content.body = body
        content.sound = .default
        content.interruptionLevel = .active
        content.threadIdentifier = "able.limit"
        content.categoryIdentifier = "able.nudge"
        var info: [String: Any] = ["kind": "nudge", "laterText": "Get back to what matters"]
        if let m = settings.focusMinutes, let t = settings.focusTitle {
            info["focusMinutes"] = m
            info["focusTitle"] = t
            info["laterText"] = "Work on \(t)"
        }
        content.userInfo = info
        let request = UNNotificationRequest(identifier: "able.limit.\(UUID().uuidString)", content: content,
                                            trigger: UNTimeIntervalNotificationTrigger(timeInterval: 1, repeats: false))
        UNUserNotificationCenter.current().add(request) { _ in }
    }
}
