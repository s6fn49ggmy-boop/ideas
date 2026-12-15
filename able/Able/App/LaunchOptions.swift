import SwiftUI

#if DEBUG
/// Debug-only launch arguments, so screenshots and UI checks can open the
/// prototype in a specific state. Ignored in release builds.
///
///   -skipIntro
///   -tab today|insights|chat|you
///   -scenario beforeTraining|afterSchool|creativeWindow|freeEvening|watchingMedia
///   -nudge collapsed|expanded
///   -surface
///   -focus
///   -ask "What have you learned about me?"
///   -why            (expand the first insight's evidence)
extension AbleStore {
    func applyLaunchOptions(_ arguments: [String] = ProcessInfo.processInfo.arguments) async {
        func value(_ flag: String) -> String? {
            guard let i = arguments.firstIndex(of: flag), i + 1 < arguments.count else { return nil }
            return arguments[i + 1]
        }
        if arguments.contains("-skipIntro") { isIntroVisible = false }
        if let raw = value("-scenario"), let scenario = DemoScenario(rawValue: raw) {
            await setScenario(scenario)
        }
        switch value("-tab") {
        case "insights": selectedTab = .insights
        case "chat": selectedTab = .chat
        case "you": selectedTab = .you
        default: break
        }
        if let question = value("-ask") {
            selectedTab = .chat
            await ask(question)
        }
        if let mode = value("-nudge"), presence.level == .nudge {
            isNudgeExpanded = mode == "expanded"
            isNudgeVisible = true
        }
        if arguments.contains("-surface") { isSurfaceOpen = true }
        if arguments.contains("-handsfree") { isHandsFreeOpen = true }
        if arguments.contains("-autoDemo") { await runAutoDemo() }
        if arguments.contains("-focus"), case .startFocus(let minutes, let title)? = briefing?.primary?.action {
            startFocus(minutes: minutes, title: title)
        }
    }

    /// `-autoDemo`: the app walks itself through the demo flow, for recording.
    func runAutoDemo() async {
        func wait(_ seconds: Double) async { try? await Task.sleep(for: .seconds(seconds)) }
        func animate(_ change: () -> Void) { withAnimation(.ableSurface) { change() } }

        await wait(4.5)                                   // intro, then Today
        animate { selectedTab = .insights }
        await wait(3.5)
        animate { selectedTab = .chat }
        await wait(1.2)
        await ask("What have you learned about me?")
        await wait(4)
        animate { selectedTab = .today }                  // nudge arrives on return
        await wait(4)
        animate { isNudgeExpanded = true }
        await wait(4.5)
        if let action = suggestion?.action { animate { perform(action) } }
        await wait(6)
        animate { isFocusMinimized = true }
        await wait(3)
        animate { isFocusMinimized = false }
        await wait(2.5)
        animate { endFocus() }
        await wait(3.5)
        animate { completedFocus = nil }
        await wait(1.5)
        openSurface()
        await wait(3.5)
        animate { isSurfaceOpen = false; isHandsFreeOpen = true }
        await wait(4)
        animate { isHandsFreeOpen = false; selectedTab = .you }
        await wait(4)
    }

    nonisolated static var launchShowsWhy: Bool { ProcessInfo.processInfo.arguments.contains("-why") }
}
#endif
