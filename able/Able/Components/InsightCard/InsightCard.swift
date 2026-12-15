import SwiftUI

/// One thing Able has learned, with its evidence one tap away.
struct InsightCard: View {
    var insight: Insight
    var onAction: (InsightAction) -> Void
    var onDismiss: (() -> Void)? = nil

    @State private var showsWhy = false

    init(insight: Insight, onAction: @escaping (InsightAction) -> Void, onDismiss: (() -> Void)? = nil, showsWhy: Bool = false) {
        self.insight = insight
        self.onAction = onAction
        self.onDismiss = onDismiss
        self._showsWhy = State(initialValue: showsWhy)
    }

    var body: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: 14) {
                HStack {
                    Eyebrow(insight.type.label)
                    Spacer()
                    EvidenceBadge(level: insight.level)
                }

                VStack(alignment: .leading, spacing: 6) {
                    Text(insight.title)
                        .font(.ableCardTitle)
                        .fixedSize(horizontal: false, vertical: true)
                    Text(insight.description)
                        .font(.callout)
                        .foregroundStyle(.secondary)
                        .fixedSize(horizontal: false, vertical: true)
                }

                if let chart = insight.chart {
                    InsightChartView(chart: chart)
                        .padding(.top, 4)
                }

                if showsWhy {
                    EvidenceView(evidence: insight.evidence, confidence: insight.confidence, level: insight.level)
                        .transition(.ableBlur)
                }

                HStack(spacing: 10) {
                    Button {
                        withAnimation(.able) { showsWhy.toggle() }
                    } label: {
                        Label(showsWhy ? "Hide" : "Why?", systemImage: showsWhy ? "chevron.up" : "info.circle")
                            .font(.subheadline.weight(.medium))
                    }
                    .buttonStyle(.glass)

                    if let action = insight.action {
                        Button(action.title) { onAction(action) }
                            .font(.subheadline.weight(.medium))
                            .buttonStyle(.glass)
                    }

                    Spacer(minLength: 0)

                    if insight.level == .hypothesis, let onDismiss {
                        Button("Not right", role: .destructive, action: onDismiss)
                            .font(.subheadline)
                            .buttonStyle(.borderless)
                            .foregroundStyle(.secondary)
                    }
                }
            }
        }
    }
}

struct EvidenceView: View {
    var evidence: Evidence
    var confidence: Double
    var level: EvidenceLevel

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text(evidence.summary)
                .font(.subheadline.weight(.semibold))
            VStack(alignment: .leading, spacing: 6) {
                ForEach(evidence.points, id: \.self) { point in
                    HStack(alignment: .firstTextBaseline, spacing: 8) {
                        Circle().fill(Color.secondary.opacity(0.6)).frame(width: 4, height: 4).offset(y: -2)
                        Text(point)
                            .font(.footnote)
                            .foregroundStyle(.secondary)
                            .fixedSize(horizontal: false, vertical: true)
                    }
                }
            }
            HStack {
                ConfidenceLabel(confidence: confidence)
                Spacer()
            }
            Text("From: " + evidence.sources.joined(separator: " · "))
                .font(.caption)
                .foregroundStyle(.tertiary)
            if level == .hypothesis {
                Text(level.explanation)
                    .font(.caption)
                    .foregroundStyle(AbleColor.violet)
            }
        }
        .padding(14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(RoundedRectangle(cornerRadius: AbleRadius.inner, style: .continuous).fill(AbleColor.faint))
    }
}
