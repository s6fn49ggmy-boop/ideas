import AppIntents
import SwiftUI
import WidgetKit

/// Able in Control Center. Swipe down, tap +, Add a Control, Able.
@main
struct AbleControlsBundle: WidgetBundle {
    var body: some Widget {
        TalkToAbleControl()
        FocusWithAbleControl()
    }
}

struct TalkToAbleControl: ControlWidget {
    var body: some ControlWidgetConfiguration {
        StaticControlConfiguration(kind: "com.example.able.controls.talk") {
            ControlWidgetButton(action: TalkToAbleIntent()) {
                Label("Talk to Able", systemImage: "waveform")
            }
        }
        .displayName("Talk to Able")
        .description("Opens Able hands-free, already listening.")
    }
}

struct FocusWithAbleControl: ControlWidget {
    var body: some ControlWidgetConfiguration {
        StaticControlConfiguration(kind: "com.example.able.controls.focus") {
            ControlWidgetButton(action: StartAbleFocusIntent()) {
                Label("Focus", systemImage: "scope")
            }
        }
        .displayName("Focus with Able")
        .description("Starts a 45-minute focus session on what matters most right now.")
    }
}
