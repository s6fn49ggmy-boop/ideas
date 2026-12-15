import SwiftUI

/// Demonstrates how Able's presence scales with context: from gone, to a
/// whisper, to a single line, to a conversation.
///
/// PROTOTYPE BEHAVIOUR: this is simulated inside the Able app. iOS doesn't let
/// apps draw over other apps. A shipping version would express these states
/// through system surfaces the user enables (notifications, Live Activities,
/// widgets), using the same decision logic.
struct PresenceDemoView: View {
    @Environment(AbleStore.self) private var store
    @State private var level: PresenceLevel = .hidden
    @State private var autoplay = false
    @State private var autoplayTask: Task<Void, Never>?

    var body: some View {
        ScrollView {
            VStack(spacing: 24) {
                PrototypeLabel()

                SimulatedPhone(level: level, suggestion: demoSuggestion) {
                    select(.expanded)
                }
                .frame(maxWidth: 270)
                .padding(.top, 4)

                Picker("Presence", selection: Binding(get: { level }, set: { select($0) })) {
                    ForEach(PresenceLevel.allCases) { Text($0.label).tag($0) }
                }
                .pickerStyle(.segmented)

                GlassCard {
                    VStack(alignment: .leading, spacing: 8) {
                        Eyebrow(level.label + " mode")
                        Text(level.explanation)
                            .font(.callout)
                            .fixedSize(horizontal: false, vertical: true)
                            .contentTransition(.opacity)
                    }
                }

                Button {
                    autoplay ? stopAutoplay() : startAutoplay()
                } label: {
                    Label(autoplay ? "Stop" : "Play the sequence", systemImage: autoplay ? "stop.fill" : "play.fill")
                        .font(.body.weight(.medium))
                        .frame(maxWidth: .infinity)
                }
                .buttonStyle(.glass)
                .controlSize(.large)

                engineDecision
            }
            .padding(.horizontal, AbleSpacing.screen)
            .padding(.bottom, 40)
        }
        .background(AbleBackground())
        .navigationTitle("Presence modes")
        .navigationBarTitleDisplayMode(.inline)
        .onDisappear { stopAutoplay() }
    }

    /// What the real context engine decided for the current simulated moment.
    private var engineDecision: some View {
        VStack(alignment: .leading, spacing: 10) {
            SectionHeader(title: "Right now, the engine says")
            GlassCard {
                VStack(alignment: .leading, spacing: 10) {
                    HStack {
                        Text(store.presence.level.label)
                            .font(.headline)
                        Spacer()
                        Text(store.scenario.title)
                            .font(.footnote)
                            .foregroundStyle(.secondary)
                    }
                    Text(store.presence.reason)
                        .font(.callout)
                        .foregroundStyle(.secondary)
                        .fixedSize(horizontal: false, vertical: true)
                    Text("Change the simulated moment in You → Simulated moment.")
                        .font(.caption)
                        .foregroundStyle(.tertiary)
                }
            }
        }
    }

    private var demoSuggestion: ProactiveSuggestion {
        store.suggestion ?? ProactiveSuggestion(
            id: "demo", headline: "You've got an hour before training.",
            message: "This is usually a good window for creative work.",
            reason: "", priority: .normal, action: .startFocus(minutes: 45, title: "Able"),
            createdAt: Date(), expiresAt: Date())
    }

    private func select(_ newLevel: PresenceLevel) {
        withAnimation(.ableSurface) { level = newLevel }
    }

    private func startAutoplay() {
        autoplay = true
        autoplayTask = Task {
            let sequence: [PresenceLevel] = [.hidden, .ambient, .nudge, .expanded]
            var i = 0
            while !Task.isCancelled {
                select(sequence[i % sequence.count])
                i += 1
                try? await Task.sleep(for: .seconds(2.6))
            }
        }
    }

    private func stopAutoplay() {
        autoplay = false
        autoplayTask?.cancel()
        autoplayTask = nil
    }
}

private struct PrototypeLabel: View {
    var body: some View {
        VStack(spacing: 10) {
            Text("PROTOTYPE BEHAVIOUR")
                .font(.caption2.weight(.bold))
                .tracking(1.2)
                .padding(.horizontal, 10)
                .padding(.vertical, 5)
                .background(Capsule().strokeBorder(Color.secondary.opacity(0.5), style: StrokeStyle(lineWidth: 1, dash: [3, 3])))
                .foregroundStyle(.secondary)
            Text("Simulated inside the app. Able can't draw over other apps. A real version would use notifications, Live Activities and widgets you choose to enable, with the same rules.")
                .font(.footnote)
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center)
                .fixedSize(horizontal: false, vertical: true)
        }
        .padding(.top, 8)
    }
}

/// A stylised phone showing someone else's app, with Able's layer on top.
private struct SimulatedPhone: View {
    var level: PresenceLevel
    var suggestion: ProactiveSuggestion
    var onTapNudge: () -> Void

    var body: some View {
        ZStack(alignment: .top) {
            // What the person is doing.
            Group {
                if level == .hidden {
                    SimulatedVideo()
                        .transition(.opacity)
                } else {
                    SimulatedFeed(dimmed: level == .expanded)
                        .transition(.opacity)
                }
            }

            // Able's layer.
            Group {
                switch level {
                case .hidden:
                    EmptyView()
                case .ambient:
                    HStack {
                        Spacer()
                        AbleOrb(state: .idle)
                            .frame(width: 12, height: 12)
                            .opacity(0.35)
                            .padding(.top, 46)
                            .padding(.trailing, 18)
                    }
                    .transition(.ableBlur)
                case .nudge:
                    Button(action: onTapNudge) {
                        HStack(spacing: 8) {
                            AbleOrb(state: .nudge).frame(width: 16, height: 16)
                            Text(suggestion.headline)
                                .font(.caption.weight(.medium))
                                .foregroundStyle(.primary)
                                .lineLimit(2)
                                .multilineTextAlignment(.leading)
                        }
                        .padding(.horizontal, 10)
                        .padding(.vertical, 8)
                        .glassEffect(.regular, in: .capsule)
                    }
                    .buttonStyle(PressableStyle())
                    .padding(.top, 44)
                    .padding(.horizontal, 10)
                    .transition(.ableDrop)
                case .expanded:
                    VStack(alignment: .leading, spacing: 10) {
                        HStack(spacing: 6) {
                            AbleOrb(state: .insight).frame(width: 18, height: 18)
                            Eyebrow("Able")
                        }
                        Text(suggestion.message)
                            .font(.footnote.weight(.medium))
                            .fixedSize(horizontal: false, vertical: true)
                        HStack(spacing: 6) {
                            Text(suggestion.action?.buttonTitle ?? "OK")
                                .font(.caption.weight(.semibold))
                                .foregroundStyle(.white)
                                .frame(maxWidth: .infinity)
                                .padding(.vertical, 7)
                                .background(Capsule().fill(AbleColor.accent))
                            Text("Not Now")
                                .font(.caption.weight(.medium))
                                .padding(.vertical, 7)
                                .padding(.horizontal, 10)
                                .background(Capsule().fill(AbleColor.faint))
                        }
                    }
                    .padding(14)
                    .glassEffect(.regular, in: .rect(cornerRadius: 22, style: .continuous))
                    .padding(.top, 44)
                    .padding(.horizontal, 8)
                    .transition(.ableDrop)
                }
            }

            // Dynamic-island-ish notch, so it reads as a phone.
            Capsule()
                .fill(.black)
                .frame(width: 76, height: 22)
                .padding(.top, 10)
        }
        .aspectRatio(9 / 19.5, contentMode: .fit)
        .clipShape(RoundedRectangle(cornerRadius: 40, style: .continuous))
        .overlay(RoundedRectangle(cornerRadius: 40, style: .continuous).strokeBorder(Color.primary.opacity(0.15), lineWidth: 5))
        .shadow(color: .black.opacity(0.2), radius: 24, y: 12)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Simulated phone. Able is in \(level.label) mode.")
    }
}

private struct SimulatedVideo: View {
    var body: some View {
        TimelineView(.animation) { timeline in
            let t = timeline.date.timeIntervalSinceReferenceDate
            ZStack(alignment: .bottom) {
                LinearGradient(colors: [Color(red: 0.05, green: 0.07, blue: 0.12), Color(red: 0.16, green: 0.1, blue: 0.2)],
                               startPoint: .top, endPoint: .bottom)
                Circle()
                    .fill(Color(red: 1, green: 0.6, blue: 0.35).opacity(0.55))
                    .frame(width: 160)
                    .blur(radius: 50)
                    .offset(x: CGFloat(sin(t * 0.4)) * 50, y: -200 + CGFloat(cos(t * 0.3)) * 30)
                Circle()
                    .fill(Color(red: 0.3, green: 0.5, blue: 1).opacity(0.45))
                    .frame(width: 200)
                    .blur(radius: 60)
                    .offset(x: CGFloat(cos(t * 0.35)) * 60, y: -320)
                VStack(alignment: .leading, spacing: 6) {
                    Text("Full-screen video")
                        .font(.caption.weight(.semibold))
                        .foregroundStyle(.white.opacity(0.85))
                    GeometryReader { proxy in
                        let progress = (t / 40).truncatingRemainder(dividingBy: 1)
                        ZStack(alignment: .leading) {
                            Capsule().fill(.white.opacity(0.25))
                            Capsule().fill(.white).frame(width: proxy.size.width * progress)
                        }
                    }
                    .frame(height: 3)
                }
                .padding(.horizontal, 16)
                .padding(.bottom, 28)
            }
        }
    }
}

private struct SimulatedFeed: View {
    var dimmed: Bool

    var body: some View {
        TimelineView(.animation) { timeline in
            let t = timeline.date.timeIntervalSinceReferenceDate
            let offset = CGFloat((t * 14).truncatingRemainder(dividingBy: 260))
            ZStack {
                Color(uiColor: .systemBackground)
                VStack(spacing: 14) {
                    ForEach(0..<6) { i in
                        VStack(alignment: .leading, spacing: 8) {
                            HStack(spacing: 6) {
                                Circle().fill(Color.secondary.opacity(0.25)).frame(width: 18, height: 18)
                                Capsule().fill(Color.secondary.opacity(0.2)).frame(width: 60, height: 6)
                            }
                            RoundedRectangle(cornerRadius: 14, style: .continuous)
                                .fill(LinearGradient(colors: Self.palette[i % Self.palette.count],
                                                     startPoint: .topLeading, endPoint: .bottomTrailing))
                                .frame(height: 210)
                        }
                    }
                }
                .padding(.horizontal, 12)
                .offset(y: 40 - offset)
                .frame(maxHeight: .infinity, alignment: .top)
            }
            .overlay(Color.black.opacity(dimmed ? 0.25 : 0))
        }
    }

    static let palette: [[Color]] = [
        [Color(red: 0.95, green: 0.74, blue: 0.6), Color(red: 0.85, green: 0.5, blue: 0.55)],
        [Color(red: 0.55, green: 0.75, blue: 0.85), Color(red: 0.4, green: 0.5, blue: 0.75)],
        [Color(red: 0.7, green: 0.82, blue: 0.62), Color(red: 0.45, green: 0.62, blue: 0.5)],
    ]
}
