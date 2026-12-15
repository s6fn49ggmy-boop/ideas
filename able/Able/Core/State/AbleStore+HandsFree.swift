import Foundation

/// A request arriving from outside the app: a Control Center button,
/// Siri, Shortcuts or the Action button.
enum AbleRequest: Equatable, Sendable {
    case handsFree
    case focus(minutes: Int)
}

struct VoiceReply: Equatable, Sendable {
    var text: String
    /// True when the action means hands-free should close (e.g. a focus session began).
    var endsSession: Bool = false
}

extension AbleStore {
    func handle(_ request: AbleRequest) {
        isIntroVisible = false
        isSurfaceOpen = false
        switch request {
        case .handsFree:
            isHandsFreeOpen = true
        case .focus(let minutes):
            let title: String
            if case .startFocus(_, let t)? = briefing?.primary?.action { title = t } else { title = "Deep work" }
            startFocus(minutes: minutes, title: title)
        }
    }

    /// Turns one spoken sentence into an action and a short spoken reply.
    /// Replies are written to be heard, not read: short, no lists.
    func respond(toVoice utterance: String) async -> VoiceReply {
        let command = VoiceCommandParser().parse(utterance)
        let offer = pendingVoiceOffer
        pendingVoiceOffer = nil
        switch command {
        case .confirm:
            guard let offer else { return VoiceReply(text: "Sorry, yes to what? Try asking me what's next.") }
            if case .startFocus(let m, let title) = offer {
                startFocus(minutes: m, title: title)
                return VoiceReply(text: "Starting \(m) minutes on \(title). I'll stay quiet until it's done.", endsSession: true)
            }
            perform(offer)
            return VoiceReply(text: "Done.", endsSession: true)

        case .decline:
            return VoiceReply(text: offer == nil ? "Okay." : "No problem. I'll leave it.")

        case .stop:
            return VoiceReply(text: "Okay. I'll be here.", endsSession: true)

        case .startFocus(let minutes):
            var length = minutes
            var title = "Deep work"
            if case .startFocus(let suggested, let t)? = briefing?.primary?.action {
                title = t
                length = length ?? suggested
            }
            let m = length ?? 45
            startFocus(minutes: m, title: title)
            return VoiceReply(text: "Starting \(m) minutes on \(title). I'll stay quiet until it's done.", endsSession: true)

        case .endFocus:
            guard isFocusing else { return VoiceReply(text: "You're not in a focus session right now.") }
            endFocus()
            return VoiceReply(text: "Session ended. Nice work.", endsSession: true)

        case .whatsNext:
            guard let state, let primary = briefing?.primary else {
                return VoiceReply(text: "Nothing needs you right now.")
            }
            var text = primary.detail
            if let next = state.nextCommitment, let mins = state.minutesUntilNextCommitment, !text.contains(next.kind.lowercased()) {
                text += " \(next.title) is in \(mins) minutes."
            }
            if case .startFocus(let m, _)? = primary.action {
                text += " Want me to start a \(m)-minute focus?"
                pendingVoiceOffer = primary.action
            }
            return VoiceReply(text: text)

        case .pause:
            setPaused(true)
            return VoiceReply(text: "Paused. I won't learn anything or interrupt you until you turn me back on.", endsSession: true)

        case .resume:
            setPaused(false)
            return VoiceReply(text: "I'm back.")

        case .open(let tab):
            selectedTab = tab
            let name = switch tab {
            case .today: "Today"
            case .insights: "Insights"
            case .chat: "Chat"
            case .you: "your personal model"
            }
            return VoiceReply(text: "Opening \(name).", endsSession: true)

        case .remind(let utterance):
            guard let parsed = ReminderParser().parse(utterance, now: now) else {
                return VoiceReply(text: "What should I remind you about?")
            }
            addReminder(parsed)
            if parsed.task == "Your reminder" { return VoiceReply(text: "Okay. Reminder set \(parsed.label).") }
            return VoiceReply(text: "Okay. I'll remind you \(parsed.label) to \(parsed.task.prefix(1).lowercased() + parsed.task.dropFirst()).")

        case .question(let question):
            guard !question.isEmpty else { return VoiceReply(text: "I didn't catch that.") }
            guard let context, !isModelDeleted else {
                return VoiceReply(text: "I don't have a personal model for you right now, so I can't answer that honestly.")
            }
            do {
                let answer = try await aiService.answer(question: question, context: context)
                return VoiceReply(text: Self.spoken(answer.text))
            } catch {
                return VoiceReply(text: "Something went wrong on my side. Try again in a moment.")
            }
        }
    }

    /// Condenses a written answer for speech: the first two paragraphs, bullets as sentences.
    static func spoken(_ text: String) -> String {
        let paragraphs = text.components(separatedBy: "\n\n").filter { !$0.isEmpty }
        let kept = paragraphs.prefix(2).map { paragraph in
            paragraph
                .components(separatedBy: "\n")
                .map { $0.hasPrefix("• ") ? String($0.dropFirst(2)) : $0 }
                .map { line in line.hasSuffix(".") || line.hasSuffix("?") || line.hasSuffix(":") ? line : line + "." }
                .joined(separator: " ")
        }
        return kept.joined(separator: " ")
    }
}
