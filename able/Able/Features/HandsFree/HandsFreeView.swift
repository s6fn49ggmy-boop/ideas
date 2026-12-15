import SwiftUI

/// Talk to Able without touching the phone. Able listens, answers out loud,
/// and acts on what it can: focus, what's next, pausing itself, its own screens.
struct HandsFreeView: View {
    @Environment(AbleStore.self) private var store
    @Environment(\.orbNamespace) private var orbNamespace
    @State private var speech = SpeechSession()
    @State private var appeared = false

    /// Off for screenshots and previews, so no permission prompt appears.
    var startsListening = true

    private let examples = ["What's next?", "Start a 25-minute focus", "Remind me to stretch in 10 minutes", "What have you learned about me?", "Pause Able"]

    var body: some View {
        ZStack {
            backdrop

            VStack(spacing: 0) {
                HStack {
                    Label("Hands-free", systemImage: "waveform")
                        .font(.subheadline.weight(.semibold))
                        .foregroundStyle(.white.opacity(0.7))
                    Spacer()
                    Button {
                        close()
                    } label: {
                        Image(systemName: "xmark")
                            .font(.body.weight(.semibold))
                            .frame(width: 22, height: 22)
                    }
                    .buttonStyle(.glass)
                    .buttonBorderShape(.circle)
                    .accessibilityLabel("End hands-free")
                }
                .padding(.horizontal, 20)
                .padding(.top, 8)

                Spacer(minLength: 16)

                orb
                    .frame(width: 150, height: 150)
                    .scaleEffect(1 + speech.level * 0.18)
                    .animation(.easeOut(duration: 0.12), value: speech.level)

                Text(statusText)
                    .font(.footnote.weight(.semibold))
                    .tracking(1)
                    .textCase(.uppercase)
                    .foregroundStyle(.white.opacity(0.5))
                    .padding(.top, 36)
                    .contentTransition(.opacity)

                VStack(spacing: 16) {
                    if !speech.transcript.isEmpty {
                        Text("\u{201C}\(speech.transcript)\u{201D}")
                            .font(.title3.weight(.medium))
                            .foregroundStyle(.white)
                            .transition(.ableBlur)
                    }
                    if !speech.spoken.isEmpty, speech.phase == .speaking || speech.phase == .listening && speech.transcript.isEmpty {
                        Text(speech.spoken)
                            .font(.body)
                            .foregroundStyle(.white.opacity(0.75))
                            .transition(.ableBlur)
                    }
                    if case .unavailable(let reason) = speech.phase {
                        Text(reason)
                            .font(.callout)
                            .foregroundStyle(.white.opacity(0.7))
                            .transition(.ableBlur)
                    }
                }
                .multilineTextAlignment(.center)
                .fixedSize(horizontal: false, vertical: true)
                .padding(.horizontal, 28)
                .padding(.top, 14)
                .frame(minHeight: 120, alignment: .top)
                .animation(.able, value: speech.transcript)
                .animation(.able, value: speech.spoken)

                Spacer(minLength: 16)

                VStack(alignment: .leading, spacing: 10) {
                    Text(canTap ? "Try saying, or tap" : "Try saying")
                        .font(.caption.weight(.semibold))
                        .foregroundStyle(.white.opacity(0.45))
                    FlowLayout(spacing: 8) {
                        ForEach(examples, id: \.self) { example in
                            Button(example) { speech.submit(example) }
                                .font(.footnote)
                                .buttonStyle(.glass)
                                .disabled(!canTap)
                        }
                    }
                    Text("Able can act on its own things: focus, what's next, pausing, its screens. iOS doesn't let apps operate other apps. For full hands-free control of your phone, use Voice Control in Settings › Accessibility.")
                        .font(.caption2)
                        .foregroundStyle(.white.opacity(0.4))
                        .fixedSize(horizontal: false, vertical: true)
                        .padding(.top, 6)
                }
                .padding(.horizontal, 20)
                .padding(.bottom, 16)
                .opacity(appeared ? 1 : 0)
            }
        }
        .environment(\.colorScheme, .dark)
        .task {
            speech.onUtterance = { text in await store.respond(toVoice: text) }
            speech.onFinished = { close() }
            withAnimation(.ableSurface.delay(0.2)) { appeared = true }
            if startsListening { await speech.start() }
        }
        .onDisappear { speech.stop() }
    }

    private var canTap: Bool {
        switch speech.phase {
        case .listening, .idle, .unavailable: true
        default: false
        }
    }

    private var statusText: String {
        switch speech.phase {
        case .idle: "Ready"
        case .requestingPermission: "Getting ready"
        case .listening: speech.transcript.isEmpty ? "Listening" : "Hearing you"
        case .thinking: "Thinking"
        case .speaking: "Able"
        case .unavailable: "Microphone unavailable"
        }
    }

    private var orbState: OrbState {
        switch speech.phase {
        case .listening: .listening
        case .thinking, .requestingPermission: .thinking
        case .speaking: .insight
        case .idle: .idle
        case .unavailable: .paused
        }
    }

    @ViewBuilder
    private var orb: some View {
        if let orbNamespace {
            AbleOrb(state: orbState).matchedGeometryEffect(id: "able.orb", in: orbNamespace)
        } else {
            AbleOrb(state: orbState)
        }
    }

    private var backdrop: some View {
        ZStack {
            Color(red: 0.02, green: 0.02, blue: 0.05)
            RadialGradient(colors: [AbleColor.blue.opacity(0.3), AbleColor.violet.opacity(0.12), .clear],
                           center: UnitPoint(x: 0.5, y: 0.38), startRadius: 10, endRadius: 420)
                .opacity(appeared ? 1 : 0)
        }
        .ignoresSafeArea()
    }

    private func close() {
        speech.stop()
        withAnimation(.ableSurface) { store.isHandsFreeOpen = false }
    }
}
