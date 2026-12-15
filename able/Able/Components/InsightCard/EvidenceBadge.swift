import SwiftUI

/// Shows how sure Able is. Hypotheses get a dashed outline: visibly provisional.
struct EvidenceBadge: View {
    var level: EvidenceLevel

    var body: some View {
        HStack(spacing: 4) {
            Image(systemName: level.symbol).imageScale(.small)
            Text(level.label)
        }
        .font(.caption.weight(.semibold))
        .foregroundStyle(foreground)
        .padding(.horizontal, 9)
        .padding(.vertical, 4)
        .background(Capsule().fill(background))
        .overlay {
            if level == .hypothesis {
                Capsule().strokeBorder(AbleColor.violet.opacity(0.6), style: StrokeStyle(lineWidth: 1, dash: [3, 2.5]))
            }
        }
        .accessibilityLabel("\(level.label). \(level.explanation)")
    }

    private var foreground: Color {
        switch level {
        case .observed: .primary.opacity(0.75)
        case .pattern: AbleColor.blue
        case .hypothesis: AbleColor.violet
        }
    }

    private var background: Color {
        switch level {
        case .observed: AbleColor.faint
        case .pattern: AbleColor.blue.opacity(0.12)
        case .hypothesis: AbleColor.violet.opacity(0.08)
        }
    }
}

struct ConfidenceLabel: View {
    var confidence: Double

    var body: some View {
        HStack(spacing: 3) {
            ForEach(0..<4) { i in
                Capsule()
                    .fill(Double(i) < (confidence * 4).rounded() ? Color.primary.opacity(0.55) : Color.primary.opacity(0.12))
                    .frame(width: 10, height: 3)
            }
            Text(label).font(.caption).foregroundStyle(.secondary).padding(.leading, 4)
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Confidence \(label)")
    }

    private var label: String {
        switch confidence {
        case 0.95...: "Certain"
        case 0.75..<0.95: "High confidence"
        case 0.6..<0.75: "Fairly confident"
        default: "Tentative"
        }
    }
}
