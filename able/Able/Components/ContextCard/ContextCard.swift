import SwiftUI

/// The primary "what matters now" card. One per screen, at most.
struct PrimaryContextCard: View {
    var card: TodayBriefing.Card
    var onAction: (SuggestionAction) -> Void

    var body: some View {
        GlassCard(padding: 22) {
            VStack(alignment: .leading, spacing: 16) {
                HStack {
                    Eyebrow(card.eyebrow)
                    Spacer()
                    Image(systemName: card.symbol)
                        .font(.subheadline.weight(.medium))
                        .foregroundStyle(.secondary)
                }

                VStack(alignment: .leading, spacing: 4) {
                    Text(card.title)
                        .font(.ableTitle)
                        .fixedSize(horizontal: false, vertical: true)
                    if let value = card.value {
                        Text(value)
                            .font(.ableLargeMetric)
                            .foregroundStyle(AbleColor.gradient)
                            .contentTransition(.numericText())
                    }
                }

                HStack(alignment: .top, spacing: 10) {
                    AbleOrb(state: .idle).frame(width: 16, height: 16).padding(.top, 2)
                    Text(card.detail)
                        .font(.callout)
                        .foregroundStyle(.secondary)
                        .fixedSize(horizontal: false, vertical: true)
                }

                if let action = card.action {
                    Button {
                        onAction(action)
                    } label: {
                        Text(action.buttonTitle)
                            .font(.body.weight(.semibold))
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 4)
                    }
                    .buttonStyle(.glassProminent)
                    .tint(AbleColor.accent)
                    .controlSize(.large)
                }
            }
        }
    }
}

/// Smaller supporting card, laid out two-up.
struct CompactContextCard: View {
    var card: TodayBriefing.Card
    var onAction: (SuggestionAction) -> Void

    var body: some View {
        Button {
            if let action = card.action { onAction(action) }
        } label: {
            VStack(alignment: .leading, spacing: 10) {
                HStack {
                    Eyebrow(card.eyebrow)
                    Spacer(minLength: 4)
                    Image(systemName: card.symbol)
                        .font(.footnote.weight(.medium))
                        .foregroundStyle(.secondary)
                }
                Spacer(minLength: 0)
                Text(card.title)
                    .font(.headline)
                    .foregroundStyle(.primary)
                    .lineLimit(2)
                    .minimumScaleFactor(0.85)
                if let value = card.value {
                    Text(value)
                        .font(.ableMetric)
                        .foregroundStyle(.primary)
                }
                HStack(spacing: 4) {
                    Text(card.detail)
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                        .lineLimit(2)
                        .multilineTextAlignment(.leading)
                    if card.action != nil {
                        Image(systemName: "chevron.right")
                            .font(.caption2.weight(.bold))
                            .foregroundStyle(.tertiary)
                    }
                }
            }
            .padding(18)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .ableSurface(cornerRadius: 24)
        }
        .buttonStyle(PressableStyle())
    }
}
