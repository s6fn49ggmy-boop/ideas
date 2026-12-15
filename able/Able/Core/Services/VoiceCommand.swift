import Foundation

/// What a spoken sentence asks Able to do. Able can only act on things it
/// owns (focus, its own screens, pausing itself) or answer from the personal
/// model. It cannot operate other apps; iOS doesn't allow that.
enum VoiceCommand: Equatable, Sendable {
    case startFocus(minutes: Int?)
    case endFocus
    case whatsNext
    case pause
    case resume
    case open(AppTab)
    case stop
    case confirm
    case decline
    case remind(String)
    case question(String)
}

struct VoiceCommandParser: Sendable {
    func parse(_ utterance: String) -> VoiceCommand {
        let text = utterance.lowercased().trimmingCharacters(in: .whitespacesAndNewlines.union(.punctuationCharacters))
        func has(_ words: String...) -> Bool { words.contains { text.contains($0) } }

        if text.isEmpty { return .question("") }
        if ["stop", "that's all", "thats all", "goodbye", "bye", "thanks", "thank you", "never mind", "nevermind", "done"].contains(text) {
            return .stop
        }
        if ["yes", "yeah", "yep", "sure", "ok", "okay", "do it", "go ahead", "yes please", "please", "sounds good", "let's do it", "lets do it"].contains(text) {
            return .confirm
        }
        if ReminderParser().parse(utterance, now: Date()) != nil { return .remind(utterance) }
        if ["no", "nope", "not now", "no thanks", "later", "maybe later"].contains(text) { return .decline }
        if has("end focus", "stop focus", "end the focus", "stop the focus", "end session", "end my session") { return .endFocus }
        if has("focus", "deep work", "time block") && has("start", "begin", "let's", "lets", "want to", "i want", "give me", "for") && !has("when am i", "when do i") && !["what", "when", "how", "why", "should"].contains(where: { text.hasPrefix($0) }) {
            return .startFocus(minutes: minutes(in: text))
        }
        if has("pause able", "stop learning", "pause yourself", "go quiet", "be quiet") { return .pause }
        if has("resume able", "start learning", "unpause", "wake up") { return .resume }
        if has("what's next", "whats next", "what matters", "what should i do now", "what now", "anything i should know") { return .whatsNext }
        if has("open", "show", "go to") {
            if has("insight") { return .open(.insights) }
            if has("chat") { return .open(.chat) }
            if has("today") { return .open(.today) }
            if has("memory", "profile", "settings", "privacy") { return .open(.you) }
        }
        return .question(utterance.trimmingCharacters(in: .whitespacesAndNewlines))
    }

    /// "25 minutes", "an hour", "half an hour", "45".
    func minutes(in text: String) -> Int? {
        if text.contains("half an hour") || text.contains("half hour") { return 30 }
        if text.contains("an hour") || text.contains("one hour") { return 60 }
        let words: [String: Int] = ["fifteen": 15, "twenty": 20, "twenty five": 25, "twenty-five": 25,
                                    "thirty": 30, "forty": 40, "forty five": 45, "forty-five": 45, "sixty": 60, "ninety": 90]
        for (word, value) in words.sorted(by: { $0.key.count > $1.key.count }) where text.contains(word + " min") {
            return value
        }
        let digits = text.split(whereSeparator: { !$0.isNumber }).compactMap { Int($0) }
        if let n = digits.first, (5...180).contains(n) { return n }
        return nil
    }
}
