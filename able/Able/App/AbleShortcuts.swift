import AppIntents

/// Siri phrases. These work hands-free: "Hey Siri, talk to Able."
/// They also appear in Shortcuts and can be assigned to the Action button.
struct AbleShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(intent: TalkToAbleIntent(),
                    phrases: ["Talk to \(.applicationName)",
                              "Open \(.applicationName) hands-free",
                              "Ask \(.applicationName)"],
                    shortTitle: "Talk to Able",
                    systemImageName: "waveform")
        AppShortcut(intent: StartAbleFocusIntent(),
                    phrases: ["Start a focus session with \(.applicationName)",
                              "Focus with \(.applicationName)"],
                    shortTitle: "Focus",
                    systemImageName: "scope")
    }
}
