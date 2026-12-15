import SwiftUI

/// What appears when the orb is tapped: Able, present and listening,
/// with a few things it can do right now.
struct AbleSurfaceView: View {
    @Environment(AbleStore.self) private var store
    @Environment(\.orbNamespace) private var orbNamespace

    var body: some View {
        ZStack(alignment: .top) {
            Rectangle()
                .fill(.ultraThinMaterial)
                .opacity(0.9)
                .ignoresSafeArea()
                .onTapGesture { close() }
                .transition(.opacity)

            VStack(alignment: .leading, spacing: 20) {
                HStack(alignment: .center, spacing: 16) {
                    orb.frame(width: 64, height: 64)
                    VStack(alignment: .leading, spacing: 4) {
                        Text("I'm here.")
                            .font(.ableTitle)
                        Text(contextLine)
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                            .fixedSize(horizontal: false, vertical: true)
                    }
                    Spacer(minLength: 0)
                }

                VStack(spacing: 0) {
                    if let action = store.briefing?.primary?.action {
                        SurfaceRow(symbol: "scope", title: primaryTitle, detail: store.briefing?.primary?.value) {
                            store.perform(action)
                        }
                        RowDivider(inset: 46)
                    }
                    SurfaceRow(symbol: "waveform", title: "Talk hands-free", detail: nil) {
                        withAnimation(.ableSurface) {
                            store.isSurfaceOpen = false
                            store.isHandsFreeOpen = true
                        }
                    }
                    RowDivider(inset: 46)
                    SurfaceRow(symbol: "bubble.left", title: "Ask about me", detail: nil) {
                        close()
                        store.selectedTab = .chat
                    }
                    RowDivider(inset: 46)
                    SurfaceRow(symbol: "sparkles", title: "What you've learned today", detail: nil) {
                        close()
                        store.selectedTab = .insights
                    }
                    RowDivider(inset: 46)
                    SurfaceRow(symbol: "moon", title: "Stay quiet for now", detail: nil) {
                        store.dismissNudge()
                        store.toast = "Able will stay quiet"
                        close()
                    }
                }
            }
            .padding(22)
            .glassEffect(.regular, in: .rect(cornerRadius: 36, style: .continuous))
            .padding(.horizontal, 12)
            .padding(.top, 8)
            .transition(.ableDrop)
        }
    }

    private var primaryTitle: String {
        guard let card = store.briefing?.primary else { return "" }
        if case .startFocus(_, let title) = card.action { return "Focus on \(title)" }
        return card.title
    }

    private var contextLine: String {
        guard let state = store.state else { return "" }
        let time = state.now.formatted(date: .omitted, time: .shortened)
        if let next = state.nextCommitment, let mins = state.minutesUntilNextCommitment {
            return "It's \(time). \(next.title) in \(mins) minutes."
        }
        return "It's \(time). Nothing planned for the rest of the evening."
    }

    @ViewBuilder
    private var orb: some View {
        if let orbNamespace {
            AbleOrb(state: .listening).matchedGeometryEffect(id: "able.orb", in: orbNamespace)
        } else {
            AbleOrb(state: .listening)
        }
    }

    private func close() {
        withAnimation(.ableSurface) { store.isSurfaceOpen = false }
    }
}

private struct SurfaceRow: View {
    var symbol: String
    var title: String
    var detail: String?
    var action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: 14) {
                Image(systemName: symbol)
                    .font(.body.weight(.medium))
                    .foregroundStyle(AbleColor.accent)
                    .frame(width: 32)
                Text(title).font(.body).foregroundStyle(.primary)
                Spacer()
                if let detail {
                    Text(detail).font(.subheadline).foregroundStyle(.secondary)
                }
                Image(systemName: "chevron.right")
                    .font(.footnote.weight(.semibold))
                    .foregroundStyle(.tertiary)
            }
            .padding(.vertical, 13)
            .contentShape(Rectangle())
        }
        .buttonStyle(PressableStyle(scale: 0.98))
    }
}
