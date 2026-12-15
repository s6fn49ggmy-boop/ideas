import SwiftUI

@main
struct AbleApp: App {
    @State private var store = AbleStore()

    init() {
        LocalNotificationService.shared.activate()
    }

    var body: some Scene {
        WindowGroup {
            RootView()
                .environment(store)
                .tint(AbleColor.accent)
        }
    }
}
