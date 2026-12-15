import DeviceActivity
import Foundation

/// Runs in the background, woken by Screen Time. It only hears that a
/// limit the person set was reached: never which app, never what's in it.
class AbleActivityMonitor: DeviceActivityMonitor {
    override func eventDidReachThreshold(_ event: DeviceActivityEvent.Name, activity: DeviceActivityName) {
        super.eventDidReachThreshold(event, activity: activity)
        ScreenTimeShared.limitReached()
    }

    override func intervalDidEnd(for activity: DeviceActivityName) {
        super.intervalDidEnd(for: activity)
        // A new day: nothing stays paused overnight.
        if activity == ScreenTimeShared.activity { ScreenTimeShared.clearShield() }
    }
}
