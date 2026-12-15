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
        if arguments.contains("-focus"), case .startFocus(let minutes, let title)? = briefing?.primary?.action {
            startFocus(minutes: minutes, title: title)
        }
    }

    nonisolated static var launchShowsWhy: Bool { ProcessInfo.processInfo.arguments.contains("-why") }
}
#endif
