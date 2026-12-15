import AppIntents

// Compiled into both the app and the Control Center extension.
// Both intents open Able, so `perform` runs inside the app.

enum AbleIntentRequest: Equatable, Sendable {
    case handsFree
    case focus(minutes: Int)
}

/// Hands requests from intents to the running app. Requests that arrive
/// before the app is ready (a cold launch from Control Center) wait here.
@MainActor
enum AbleIntentInbox {
    private static var pending: [AbleIntentRequest] = []

    static var handler: ((AbleIntentRequest) -> Void)? {
        didSet {
            guard let handler else { return }
            let queued = pending
            pending.removeAll()
            queued.forEach(handler)
        }
    }

    static func post(_ request: AbleIntentRequest) {
        if let handler { handler(request) } else { pending.append(request) }
    }
}

struct TalkToAbleIntent: AppIntent {
    static let title: LocalizedStringResource = "Talk to Able"
    static let description = IntentDescription("Opens Able in hands-free mode, listening.")
    static let openAppWhenRun: Bool = true

    @MainActor
    func perform() async throws -> some IntentResult {
        AbleIntentInbox.post(.handsFree)
        return .result()
    }
}

struct StartAbleFocusIntent: AppIntent {
    static let title: LocalizedStringResource = "Focus with Able"
    static let description = IntentDescription("Starts a focus session on whatever matters most right now.")
    static let openAppWhenRun: Bool = true

    @Parameter(title: "Minutes", default: 45)
    var minutes: Int

    @MainActor
    func perform() async throws -> some IntentResult {
        AbleIntentInbox.post(.focus(minutes: minutes))
        return .result()
    }
}
