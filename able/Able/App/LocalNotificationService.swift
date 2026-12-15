import Foundation
import UserNotifications

/// Delivers Able's notifications through iOS. This is the only way Able
/// reaches someone outside the app: ordinary notifications they allowed.
@MainActor
final class LocalNotificationService: NotificationService {
    static let shared = LocalNotificationService()

    private let center = UNUserNotificationCenter.current()
    private let delegate = NotificationDelegate()

    /// Call once at launch, before the app finishes launching, so taps on
    /// notifications that opened the app aren't missed.
    func activate() {
        center.delegate = delegate
        center.setNotificationCategories(Self.categories)
    }

    func requestAuthorization() async -> Bool {
        (try? await center.requestAuthorization(options: [.alert, .sound, .badge])) ?? false
    }

    func schedule(_ notification: AbleNotification) async {
        let content = UNMutableNotificationContent()
        content.title = notification.title
        content.body = notification.body
        content.threadIdentifier = "able.\(notification.kind.rawValue)"
        content.categoryIdentifier = "able.\(notification.kind.rawValue)"
        switch notification.level {
        case .passive:
            content.interruptionLevel = .passive
        case .active:
            content.interruptionLevel = .active
            content.sound = .default
        case .timeSensitive:
            // Breaks through a Focus only with the Time Sensitive capability
            // and the person's permission; otherwise iOS treats it as active.
            content.interruptionLevel = .timeSensitive
            content.sound = .default
        }
        var info: [String: Any] = ["kind": notification.kind.rawValue]
        if let m = notification.focusMinutes, let t = notification.focusTitle {
            info["focusMinutes"] = m
            info["focusTitle"] = t
        }
        if let later = notification.laterText { info["laterText"] = later }
        content.userInfo = info

        let trigger = UNTimeIntervalNotificationTrigger(timeInterval: max(1, notification.delay), repeats: false)
        try? await center.add(UNNotificationRequest(identifier: notification.id, content: content, trigger: trigger))
    }

    func cancel(ids: [String]) {
        center.removePendingNotificationRequests(withIdentifiers: ids)
    }

    private static var categories: Set<UNNotificationCategory> {
        let focus = UNNotificationAction(identifier: NotificationActionID.focus, title: "Start focus",
                                         options: [.foreground], icon: UNNotificationActionIcon(systemImageName: "scope"))
        let later15 = UNNotificationAction(identifier: NotificationActionID.later15, title: "Remind me in 15 minutes",
                                           options: [], icon: UNNotificationActionIcon(systemImageName: "clock"))
        let later10 = UNNotificationAction(identifier: NotificationActionID.later10, title: "Remind me in 10 minutes",
                                           options: [], icon: UNNotificationActionIcon(systemImageName: "clock"))
        let notNow = UNNotificationAction(identifier: NotificationActionID.notNow, title: "Not now", options: [])
        let done = UNNotificationAction(identifier: NotificationActionID.done, title: "Done",
                                        options: [], icon: UNNotificationActionIcon(systemImageName: "checkmark"))
        let onMyWay = UNNotificationAction(identifier: NotificationActionID.done, title: "On my way", options: [])
        let snooze = UNNotificationAction(identifier: NotificationActionID.later10, title: "Snooze 10 minutes",
                                          options: [], icon: UNNotificationActionIcon(systemImageName: "zzz"))
        return [
            UNNotificationCategory(identifier: "able.nudge", actions: [focus, later15, notNow], intentIdentifiers: []),
            UNNotificationCategory(identifier: "able.reminder", actions: [done, snooze], intentIdentifiers: []),
            UNNotificationCategory(identifier: "able.leave", actions: [onMyWay, later10], intentIdentifiers: []),
        ]
    }
}

enum NotificationActionID {
    static let focus = "able.action.focus"
    static let later15 = "able.action.later15"
    static let later10 = "able.action.later10"
    static let notNow = "able.action.notnow"
    static let done = "able.action.done"
}

/// Hands notification taps to the store. Queues them until the store is
/// ready, because a tap can launch the app.
@MainActor
enum NotificationRouter {
    static var handler: ((NotificationResponse) -> Void)? {
        didSet {
            guard let handler else { return }
            let queued = pending
            pending.removeAll()
            queued.forEach(handler)
        }
    }
    /// Asked before a notification shows while Able is open.
    static var shouldHold: (_ timeSensitive: Bool) -> Bool = { _ in false }
    private static var pending: [NotificationResponse] = []

    static func deliver(_ response: NotificationResponse) {
        if let handler { handler(response) } else { pending.append(response) }
    }

    nonisolated static func response(action: String, info: [AnyHashable: Any]) -> NotificationResponse {
        let kind = AbleNotificationKind(rawValue: info["kind"] as? String ?? "") ?? .nudge
        let later = info["laterText"] as? String ?? "Check in with Able"
        switch action {
        case NotificationActionID.focus:
            if let m = info["focusMinutes"] as? Int, let t = info["focusTitle"] as? String {
                return .startFocus(minutes: m, title: t)
            }
            return .open(kind)
        case NotificationActionID.later15: return .remindLater(text: later, minutes: 15)
        case NotificationActionID.later10: return .remindLater(text: later, minutes: 10)
        case NotificationActionID.notNow: return .notNow
        case NotificationActionID.done: return .done
        default: return .open(kind)
        }
    }
}

final class NotificationDelegate: NSObject, UNUserNotificationCenterDelegate, @unchecked Sendable {
    func userNotificationCenter(_ center: UNUserNotificationCenter,
                                willPresent notification: UNNotification) async -> UNNotificationPresentationOptions {
        let timeSensitive = notification.request.content.interruptionLevel == .timeSensitive
        let hold = await MainActor.run { NotificationRouter.shouldHold(timeSensitive) }
        // Held during focus: it waits quietly in Notification Center.
        return hold ? [.list] : [.banner, .list, .sound]
    }

    func userNotificationCenter(_ center: UNUserNotificationCenter,
                                didReceive response: UNNotificationResponse) async {
        let result = NotificationRouter.response(action: response.actionIdentifier,
                                                 info: response.notification.request.content.userInfo)
        await MainActor.run { NotificationRouter.deliver(result) }
    }
}
