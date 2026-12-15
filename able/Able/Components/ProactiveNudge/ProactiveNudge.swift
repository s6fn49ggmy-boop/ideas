import SwiftUI

/// Able speaking up, uninvited, because it has something worth saying.
///
/// Collapsed: one line, easy to ignore, swipe up to dismiss.
/// Expanded: the full thought, why now, and one clear action.
/// It's one view whose glass shape grows, so the expansion reads as a morph.
struct ProactiveNudge: View {
    var suggestion: ProactiveSuggestion
    @Binding var isExpanded: Bool
    var onAction: (SuggestionAction) -> Void
    var onDismiss: () -> Void
    var onRemindLater: (() -> Void)? = nil

    @Environment(\.orbNamespace) private var orbNamespace
    @State private var showsReason = false
    @State private var dragOffset: CGFloat = 0
    @State private var appeared = 0

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            if isExpanded {
                expanded
            } else {
                collapsed
            }
        }
        .frame(maxWidth: isExpanded ? .infinity : nil, alignment: .leading)
        .glassEffect(.regular.interactive(), in: .rect(cornerRadius: isExpanded ? 32 : 28, style: .continuous))
        .shadow(color: AbleColor.violet.opacity(0.18), radius: 24, y: 10)
        .offset(y: min(0, dragOffset))
        .gesture(
            DragGesture(minimumDistance: 8)
                .onChanged { dragOffset = $0.translation.height }
                .onEnded { value in
                    if value.translation.height < -40 {
                        onDismiss()
                    } else {
                        withAnimation(.ableSnappy) { dragOffset = 0 }
                    }
                }
        )
        .sensoryFeedback(.impact(weight: .light, intensity: 0.6), trigger: appeared)
        .onAppear { appeared += 1 }
        .accessibilityAddTraits(.isButton)
    }

    // MARK: Collapsed

    private var collapsed: some View {
        Button {
            withAnimation(.ableSurface) { isExpanded = true }
        } label: {
            HStack(spacing: 12) {
                orb(.nudge)
                    .frame(width: 26, height: 26)
                Text(suggestion.headline)
                    .font(.subheadline.weight(.medium))
                    .foregroundStyle(.primary)
                    .lineLimit(2)
                    .multilineTextAlignment(.leading)
                    .fixedSize(horizontal: false, vertical: true)
            }
            .padding(.leading, 12)
            .padding(.trailing, 20)
            .padding(.vertical, 13)
            .contentShape(Rectangle())
        }
        .buttonStyle(PressableStyle(scale: 0.98))
        .transition(.ableBlur)
        .accessibilityHint("Shows what Able noticed")
    }

    // MARK: Expanded

    private var expanded: some View {
        VStack(alignment: .leading, spacing: 18) {
            HStack(spacing: 10) {
                orb(.insight)
                    .frame(width: 30, height: 30)
                Eyebrow("Able")
                Spacer()
                Button {
                    withAnimation(.ableSurface) { isExpanded = false }
                } label: {
                    Image(systemName: "chevron.up")
                        .font(.footnote.weight(.semibold))
                        .foregroundStyle(.secondary)
                        .frame(width: 30, height: 30)
                        .contentShape(Circle())
                }
                .accessibilityLabel("Collapse")
            }

            Text(suggestion.message)
                .font(.title3.weight(.medium))
                .fixedSize(horizontal: false, vertical: true)

            VStack(alignment: .leading, spacing: 8) {
                Button {
                    withAnimation(.able) { showsReason.toggle() }
                } label: {
                    HStack(spacing: 4) {
                        Text("Why now?")
                        Image(systemName: "chevron.down")
                            .imageScale(.small)
                            .rotationEffect(.degrees(showsReason ? 180 : 0))
                    }
                    .font(.footnote.weight(.medium))
                    .foregroundStyle(.secondary)
                }
                .buttonStyle(.plain)

                if showsReason {
                    Text(suggestion.reason)
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                        .fixedSize(horizontal: false, vertical: true)
                        .transition(.ableBlur)
                }
            }

            HStack(spacing: 10) {
                if let action = suggestion.action {
                    Button {
                        onAction(action)
                    } label: {
                        Text(action.buttonTitle)
                            .font(.body.weight(.semibold))
                            .frame(maxWidth: .infinity)
                    }
                    .buttonStyle(.glassProminent)
                    .tint(AbleColor.accent)
                    .controlSize(.large)
                }
                Button {
                    onDismiss()
                } label: {
                    Text("Not Now")
                        .font(.body.weight(.medium))
                        .frame(maxWidth: suggestion.action == nil ? .infinity : nil)
                        .padding(.horizontal, 6)
                }
                .buttonStyle(.glass)
                .controlSize(.large)
            }

            if let onRemindLater {
                Button {
                    onRemindLater()
                } label: {
                    Label("Remind me in 30 minutes", systemImage: "clock")
                        .font(.subheadline.weight(.medium))
                        .foregroundStyle(.secondary)
                        .frame(maxWidth: .infinity)
                }
                .buttonStyle(.plain)
                .padding(.top, -6)
            }
        }
        .padding(20)
        .transition(.ableBlur)
    }

    @ViewBuilder
    private func orb(_ state: OrbState) -> some View {
        if let orbNamespace {
            AbleOrb(state: state).matchedGeometryEffect(id: "able.orb", in: orbNamespace)
        } else {
            AbleOrb(state: state)
        }
    }
}
