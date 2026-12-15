import SwiftUI

/// Minimal charts. No axes, no gridlines: just enough to see the shape.
struct InsightChartView: View {
    var chart: InsightChart
    @State private var appeared = false

    var body: some View {
        Group {
            switch chart {
            case .hourly(let startHour, let values, let highlight):
                hourly(startHour: startHour, values: values, highlight: highlight)
            case .comparison(let bars):
                comparison(bars)
            case .daily(let labels, let values):
                daily(labels: labels, values: values)
            }
        }
        .onAppear { withAnimation(.able.delay(0.1)) { appeared = true } }
        .accessibilityElement(children: .combine)
    }

    private func hourly(startHour: Int, values: [Double], highlight: ClosedRange<Int>) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack(alignment: .bottom, spacing: 3) {
                ForEach(Array(values.enumerated()), id: \.offset) { i, v in
                    let hour = startHour + i
                    let on = highlight.contains(hour)
                    RoundedRectangle(cornerRadius: 3, style: .continuous)
                        .fill(on ? AnyShapeStyle(AbleColor.gradient) : AnyShapeStyle(Color.primary.opacity(0.12)))
                        .frame(height: max(4, 64 * (appeared ? v : 0.05)))
                        .frame(maxWidth: .infinity)
                }
            }
            .frame(height: 64, alignment: .bottom)
            HStack {
                Text(label(startHour))
                Spacer()
                Text("12:00")
                Spacer()
                Text(label(startHour + values.count - 1))
            }
            .font(.caption2.monospacedDigit())
            .foregroundStyle(.tertiary)
        }
    }

    private func comparison(_ bars: [ChartBar]) -> some View {
        let maxValue = bars.map(\.value).max() ?? 1
        return VStack(spacing: 10) {
            ForEach(bars) { bar in
                VStack(alignment: .leading, spacing: 5) {
                    HStack {
                        Text(bar.label).font(.footnote).foregroundStyle(.secondary)
                        Spacer()
                        Text(bar.display).font(.footnote.weight(.semibold).monospacedDigit())
                    }
                    GeometryReader { proxy in
                        ZStack(alignment: .leading) {
                            Capsule().fill(Color.primary.opacity(0.07))
                            Capsule()
                                .fill(bar.emphasised ? AnyShapeStyle(AbleColor.gradient) : AnyShapeStyle(Color.primary.opacity(0.28)))
                                .frame(width: proxy.size.width * (appeared ? bar.value / maxValue : 0.02))
                        }
                    }
                    .frame(height: 6)
                }
            }
        }
    }

    private func daily(labels: [String], values: [Double]) -> some View {
        let maxValue = values.max() ?? 1
        return HStack(alignment: .bottom, spacing: 8) {
            ForEach(Array(values.enumerated()), id: \.offset) { i, v in
                VStack(spacing: 5) {
                    RoundedRectangle(cornerRadius: 4, style: .continuous)
                        .fill(i == values.count - 1 ? AnyShapeStyle(AbleColor.gradient) : AnyShapeStyle(Color.primary.opacity(0.14)))
                        .frame(height: max(4, 48 * (appeared ? v / maxValue : 0.05)))
                    Text(i < labels.count ? labels[i] : "")
                        .font(.caption2)
                        .foregroundStyle(.tertiary)
                }
                .frame(maxWidth: .infinity)
            }
        }
        .frame(height: 68, alignment: .bottom)
    }

    private func label(_ hour: Int) -> String { String(format: "%02d:00", hour) }
}
