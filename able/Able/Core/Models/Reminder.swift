import Foundation

/// Something the person asked Able to remind them about.
struct Reminder: Identifiable, Equatable, Sendable {
    let id: UUID
    var text: String
    var due: Date
    /// How it was described when it was set: "at 19:00", "in 10 minutes".
    var label: String
}

struct ParsedReminder: Equatable, Sendable {
    var task: String
    /// Minutes after "now" that the reminder is due.
    var minutesFromNow: Int
    var label: String
    /// True when the person didn't say when, and Able picked a time.
    var guessedTime: Bool
}

/// Reads "remind me to email the suppliers at 7pm" the way a person means it.
/// Deterministic and local: no model is needed to set a reminder.
struct ReminderParser: Sendable {
    func parse(_ utterance: String, now: Date, calendar: Calendar = .current) -> ParsedReminder? {
        let original = utterance
            .replacingOccurrences(of: "\u{2019}", with: "'")
            .replacingOccurrences(of: "?", with: " ")
            .replacingOccurrences(of: "!", with: " ")
            .trimmingCharacters(in: .whitespacesAndNewlines)
        let text = original.lowercased()
        guard Self.first(#"\bremind me\b|\bset (a |an )?reminder\b|^reminder\b|\bdon't let me forget\b"#, in: text) != nil else {
            return nil
        }

        let parts = calendar.dateComponents([.hour, .minute], from: now)
        let nowMinutes = (parts.hour ?? 0) * 60 + (parts.minute ?? 0)
        var at: Int?
        var label = ""
        // Cut matched time phrases out of the original text, keeping its capitals.
        var rest = (original as NSString).length == (text as NSString).length ? original : text
        func cut(_ match: NSTextCheckingResult) {
            rest = (rest as NSString).replacingCharacters(in: match.range, with: String(repeating: " ", count: match.range.length))
        }

        if let m = Self.first(#"\bin (\d+|an?|one|two|three|five|ten|fifteen|twenty|thirty|forty|half an) ?(minutes?|mins?|hours?|hrs?)\b"#, in: text) {
            let amount = Self.group(1, of: m, in: text)
            let n = Double(amount) ?? Self.words[amount] ?? 1
            let unit = Self.group(2, of: m, in: text)
            let minutes = max(1, Int((unit.hasPrefix("h") ? n * 60 : n).rounded()))
            at = nowMinutes + minutes
            label = minutes < 60 ? "in \(minutes) minute\(minutes == 1 ? "" : "s")" : "at \(Self.clock(nowMinutes + minutes))"
            cut(m)
        } else if let m = Self.clockMatch(in: text) {
            var hour = (Int(Self.group(1, of: m, in: text)) ?? 0) % 24
            let minute = Int(Self.group(2, of: m, in: text)) ?? 0
            let meridiem = Self.group(3, of: m, in: text)
            if meridiem == "pm", hour < 12 { hour += 12 }
            if meridiem == "am", hour == 12 { hour = 0 }
            if meridiem.isEmpty, hour < 12, hour * 60 + minute <= nowMinutes { hour += 12 }
            var value = hour * 60 + minute
            if value <= nowMinutes { value += 1440 }
            at = value
            label = value >= 1440 ? "tomorrow at \(Self.clock(value))" : "at \(Self.clock(value))"
            cut(m)
        }
        if let m = Self.first(#"\btomorrow( morning)?\b"#, in: text) {
            if let current = at { at = current < 1440 ? current + 1440 : current } else { at = 1440 + 8 * 60 }
            label = "tomorrow at \(Self.clock(at ?? 0))"
            cut(m)
        }
        if at == nil, let m = Self.first(#"\btonight\b"#, in: text) {
            let value = max(nowMinutes + 30, 20 * 60)
            at = value
            label = "tonight at \(Self.clock(value))"
            cut(m)
        }
        if at == nil, let m = Self.first(#"\blater( on)?\b"#, in: text) {
            at = nowMinutes + 60
            label = "at \(Self.clock(nowMinutes + 60))"
            cut(m)
        }
        var guessed = false
        if at == nil {
            at = nowMinutes + 60
            label = "in an hour, at \(Self.clock(nowMinutes + 60))"
            guessed = true
        }

        var task = Self.replace(#"^.*?\b(remind me|set (a |an )?reminder|reminder|don't let me forget)\b"#, in: rest, with: " ")
        task = Self.replace(#"\b(please|thanks|thank you)\b"#, in: task, with: " ")
        task = Self.replace(#"\s+"#, in: task, with: " ").trimmingCharacters(in: .whitespaces)
        task = Self.replace(#"^(to|about|that|for|of|:)\s+"#, in: task, with: "")
        task = Self.replace(#"[.,;:]+$"#, in: task, with: "").trimmingCharacters(in: .whitespaces)
        let cleaned = task.isEmpty ? "Your reminder" : task.prefix(1).uppercased() + task.dropFirst()
        return ParsedReminder(task: cleaned, minutesFromNow: (at ?? nowMinutes) - nowMinutes, label: label, guessedTime: guessed)
    }

    // MARK: Helpers

    private static let words: [String: Double] = ["a": 1, "an": 1, "one": 1, "two": 2, "three": 3, "five": 5, "ten": 10,
                                                   "fifteen": 15, "twenty": 20, "thirty": 30, "forty": 40, "half an": 0.5]

    /// "at 7", "at 19:30", "at 7pm"; or "for 6:15" (only with minutes or am/pm, so "for 10 minutes" isn't a time).
    private static func clockMatch(in text: String) -> NSTextCheckingResult? {
        if let m = first(#"\bat (\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?\b"#, in: text) { return m }
        if let m = first(#"\bfor (\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?\b"#, in: text),
           !group(2, of: m, in: text).isEmpty || !group(3, of: m, in: text).isEmpty {
            return m
        }
        return nil
    }

    static func clock(_ minutes: Int) -> String {
        let m = ((minutes % 1440) + 1440) % 1440
        return String(format: "%02d:%02d", m / 60, m % 60)
    }

    private static func first(_ pattern: String, in text: String) -> NSTextCheckingResult? {
        guard let regex = try? NSRegularExpression(pattern: pattern, options: [.caseInsensitive]) else { return nil }
        return regex.firstMatch(in: text, range: NSRange(location: 0, length: (text as NSString).length))
    }

    private static func group(_ index: Int, of match: NSTextCheckingResult, in text: String) -> String {
        let range = match.range(at: index)
        guard range.location != NSNotFound else { return "" }
        return (text as NSString).substring(with: range)
    }

    private static func replace(_ pattern: String, in text: String, with template: String) -> String {
        guard let regex = try? NSRegularExpression(pattern: pattern, options: [.caseInsensitive]) else { return text }
        return regex.stringByReplacingMatches(in: text, range: NSRange(location: 0, length: (text as NSString).length), withTemplate: template)
    }
}
