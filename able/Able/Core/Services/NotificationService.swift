import Foundation

/// How loudly Able may reach someone outside the app.
enum InterruptionLevel: String, Sendable {
    /// Notification Center only. No sound, no banner.
    case passive
    /// A normal notification.
    case active
    /// Breaks through a Focus. Only for getting out the door on time.
    case timeSensitive
}

enum AbleNotificationKind: String, Sendable {
    case nudge, reminder, leave
}

/// One notification Able wants to send. Built by the store, delivered by a `NotificationService`.
struct AbleNotification: Equatable, Sendable {
    var id: String
    var kind: AbleNotificationKind
    var title: String
    var body: String
    var level: InterruptionLevel
    var delay: TimeInterval
    var focusMinutes: Int? = nil
    var focusTitle: String? = nil
    /// What "Remind me later" or "Snooze" should say.
    var laterText: String? = nil
}

/// What the person tapped on a notification.
enum NotificationResponse: Equatable, Sendable {
    case open(AbleNotificationKind)
    case startFocus(minutes: Int, title: String)
    case remindLater(text: String, minutes: Int)
    case done
    case notNow
}

struct NotificationPreferences: Equatable, Sendable {
    var nudges = true
    var timeSensitive = true
    var holdDuringFocus = true
    /// Prototype only: deliver within seconds, so the behaviour can be seen without waiting.
    var demoTiming = true
}

@MainActor
protocol NotificationService: AnyObject {
    func requestAuthorization() async -> Bool
    func schedule(_ notification: AbleNotification) async
    func cancel(ids: [String])
}

/// Used in previews, tests and anywhere notifications aren't available.
@MainActor
final class NoopNotificationService: NotificationService {
    private(set) var scheduled: [AbleNotification] = []
    func requestAuthorization() async -> Bool { true }
    func schedule(_ notification: AbleNotification) async { scheduled.append(notification) }
    func cancel(ids: [String]) { scheduled.removeAll { ids.contains($0.id) } }
}
