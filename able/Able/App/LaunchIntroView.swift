import SwiftUI

/// The first two seconds: a point of light, then the name, then the app.
struct LaunchIntroView: View {
    var onFinish: () -> Void

    @State private var phase = 0
    @State private var finished = false

    var body: some View {
        ZStack {
            Color(uiColor: .systemBackground).ignoresSafeArea()

            VStack(spacing: 28) {
                AbleOrb(state: phase >= 2 ? .insight : .idle)
                    .frame(width: 88, height: 88)
                    .scaleEffect(phase >= 1 ? 1 : 0.4)
                    .opacity(phase >= 1 ? 1 : 0)
                    .blur(radius: phase >= 1 ? 0 : 12)

                VStack(spacing: 10) {
                    Text("Able")
                        .font(.system(size: 40, weight: .semibold))
                        .tracking(1)
                    Text("A quieter, smarter layer to your life.")
                        .font(.callout)
                        .foregroundStyle(.secondary)
                }
                .opacity(phase >= 2 ? 1 : 0)
                .offset(y: phase >= 2 ? 0 : 8)
                .blur(radius: phase >= 2 ? 0 : 6)
            }
        }
        .contentShape(Rectangle())
        .onTapGesture { finish() }
        .task {
            try? await Task.sleep(for: .milliseconds(250))
            withAnimation(.spring(response: 1.1, dampingFraction: 0.9)) { phase = 1 }
            try? await Task.sleep(for: .milliseconds(700))
            withAnimation(.easeOut(duration: 0.8)) { phase = 2 }
            try? await Task.sleep(for: .milliseconds(1500))
            finish()
        }
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(.isButton)
        .accessibilityHint("Tap to continue")
    }

    private func finish() {
        guard !finished else { return }
        finished = true
        onFinish()
    }
}
