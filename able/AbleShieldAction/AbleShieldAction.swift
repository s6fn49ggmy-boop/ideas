import ManagedSettings
import Foundation

/// The buttons on Able's shield.
class AbleShieldAction: ShieldActionDelegate {
    override func handle(action: ShieldAction, for application: ApplicationToken,
                         completionHandler: @escaping (ShieldActionResponse) -> Void) {
        completionHandler(respond(to: action))
    }

    override func handle(action: ShieldAction, for webDomain: WebDomainToken,
                         completionHandler: @escaping (ShieldActionResponse) -> Void) {
        completionHandler(respond(to: action))
    }

    override func handle(action: ShieldAction, for category: ActivityCategoryToken,
                         completionHandler: @escaping (ShieldActionResponse) -> Void) {
        completionHandler(respond(to: action))
    }

    private func respond(to action: ShieldAction) -> ShieldActionResponse {
        let settings = ScreenTimeShared.load()
        switch action {
        case .primaryButtonPressed:
            // A shield can't open another app, so Able sends a notification
            // that starts the focus with one tap.
            if let m = settings.focusMinutes, let t = settings.focusTitle {
                ScreenTimeShared.notify(title: "Ready when you are", body: "Tap to start \(m) minutes on \(t).", settings: settings)
            }
            return .close
        case .secondaryButtonPressed:
            ScreenTimeShared.snooze(minutes: 5)
            return .defer
        @unknown default:
            return .close
        }
    }
}
