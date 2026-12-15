import SwiftUI

/// A focus session. The orb stops being a button and becomes the room.
struct FocusSessionView: View {
    var session: FocusSession
    var onMinimize: () -> Void
    var onEnd: () -> Void

    @Environment(\.orbNamespace) private var orbNamespace
    @State private var confirmingEnd = false
    @State private var contentVisible = false

    var body: some View {
        TimelineView(.periodic(from: session.startedAt, by: 1)) { timeline in
            let remaining = max(0, session.endsAt.timeIntervalSince(timeline.date))
            let progress = 1 - remaining / TimeInterval(session.minutes * 60)

            ZStack {
                backdrop

                VStack(spacing: 0) {
                    VStack(spacing: 6) {
                        Eyebrow("Focus", color: .white.opacity(0.55))
                        Text(session.title)
                            .font(.ableTitle)
                            .foregroundStyle(.white)
                    }
                    .padding(.top, 24)
                    .opacity(contentVisible ? 1 : 0)

                    Spacer(minLength: 20)

                    ZStack {
                        // Track
                        Circle()
                            .stroke(Color.white.opacity(0.08), lineWidth: 3)
                        // Progress
                        Circle()
                            .trim(from: 0, to: progress)
                            .stroke(AngularGradient(colors: [AbleColor.blue, AbleColor.violet, AbleColor.softWhite, AbleColor.blue],
                                                    center: .center),
                                    style: StrokeStyle(lineWidth: 3, lineCap: .round))
                            .rotationEffect(.degrees(-90))
                            .animation(.linear(duration: 1), value: progress)
                            .opacity(contentVisible ? 1 : 0)

                        orb
                            .frame(width: 132, height: 132)
                    }
                    .frame(width: 250, height: 250)

                    VStack(spacing: 8) {
                        Text(Self.format(remaining))
                            .font(.system(size: 60, weight: .light, design: .rounded))
                            .monospacedDigit()
                            .foregroundStyle(.white)
                            .contentTransition(.numericText(countsDown: true))
                            .animation(.ableSnappy, value: Int(remaining))
                        Text("Until \(session.endsAt.formatted(date: .omitted, time: .shortened)) · Able will stay quiet")
                            .font(.footnote)
                            .foregroundStyle(.white.opacity(0.55))
                    }
                    .padding(.top, 36)
                    .opacity(contentVisible ? 1 : 0)

                    Spacer(minLength: 20)

                    HStack(spacing: 12) {
                        Button(action: onMinimize) {
                            Label("Minimise", systemImage: "arrow.down.right.and.arrow.up.left")
                                .font(.body.weight(.medium))
                                .frame(maxWidth: .infinity)
                        }
                        .buttonStyle(.glass)
                        .controlSize(.large)

                        Button {
                            confirmingEnd = true
                        } label: {
                            Text("End")
                                .font(.body.weight(.medium))
                                .frame(maxWidth: .infinity)
                        }
                        .buttonStyle(.glass)
                        .controlSize(.large)
                    }
                    .padding(.horizontal, 24)
                    .padding(.bottom, 12)
                    .opacity(contentVisible ? 1 : 0)
                }
            }
            .onChange(of: remaining == 0) { _, finished in
                if finished { onEnd() }
            }
        }
        .environment(\.colorScheme, .dark)
        .confirmationDialog("End this session early?", isPresented: $confirmingEnd, titleVisibility: .visible) {
            Button("End Session", role: .destructive, action: onEnd)
            Button("Keep Going", role: .cancel) {}
        }
        .onAppear { withAnimation(.ableSurface.delay(0.25)) { contentVisible = true } }
    }

    private var backdrop: some View {
        ZStack {
            Color(red: 0.02, green: 0.02, blue: 0.05)
            RadialGradient(colors: [AbleColor.violet.opacity(0.28), AbleColor.blue.opacity(0.1), .clear],
                           center: .center, startRadius: 20, endRadius: 420)
                .opacity(contentVisible ? 1 : 0)
        }
        .ignoresSafeArea()
    }

    @ViewBuilder
    private var orb: some View {
        if let orbNamespace {
            AbleOrb(state: .active).matchedGeometryEffect(id: "able.orb", in: orbNamespace)
        } else {
            AbleOrb(state: .active)
        }
    }

    static func format(_ interval: TimeInterval) -> String {
        let total = Int(interval.rounded(.up))
        return String(format: "%d:%02d", total / 60, total % 60)
    }
}

/// The session, minimised: a quiet pill near the top, like a live activity.
struct FocusPill: View {
    var session: FocusSession
    var onExpand: () -> Void

    @Environment(\.orbNamespace) private var orbNamespace

    var body: some View {
        Button(action: onExpand) {
            TimelineView(.periodic(from: session.startedAt, by: 1)) { timeline in
                let remaining = max(0, session.endsAt.timeIntervalSince(timeline.date))
                HStack(spacing: 10) {
                    Group {
                        if let orbNamespace {
                            AbleOrb(state: .active).matchedGeometryEffect(id: "able.orb", in: orbNamespace)
                        } else {
                            AbleOrb(state: .active)
                        }
                    }
                    .frame(width: 22, height: 22)
                    Text(session.title)
                        .font(.subheadline.weight(.medium))
                        .lineLimit(1)
                    Text(FocusSessionView.format(remaining))
                        .font(.subheadline.monospacedDigit())
                        .foregroundStyle(.secondary)
                        .contentTransition(.numericText(countsDown: true))
                }
                .padding(.leading, 10)
                .padding(.trailing, 16)
                .padding(.vertical, 9)
            }
        }
        .buttonStyle(PressableStyle())
        .glassEffect(.regular.interactive(), in: .capsule)
        .accessibilityLabel("Focus session on \(session.title). Tap to expand.")
    }
}

/// Shown when a session ends.
struct FocusCompleteCard: View {
    var result: CompletedFocus
    var onDone: () -> Void

    var body: some View {
        VStack(spacing: 18) {
            AbleOrb(state: .insight).frame(width: 64, height: 64)
                .padding(.top, 8)
            VStack(spacing: 6) {
                Text("\(result.minutes) minutes on \(result.title)")
                    .font(.ableTitle)
                    .multilineTextAlignment(.center)
                Text(result.message)
                    .font(.callout)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
                    .fixedSize(horizontal: false, vertical: true)
            }
            Button {
                onDone()
            } label: {
                Text("Done").font(.body.weight(.semibold)).frame(maxWidth: .infinity)
            }
            .buttonStyle(.glassProminent)
            .tint(AbleColor.accent)
            .controlSize(.large)
        }
        .padding(24)
        .frame(maxWidth: 360)
        .glassEffect(.regular, in: .rect(cornerRadius: 36, style: .continuous))
        .padding(.horizontal, 24)
    }
}
