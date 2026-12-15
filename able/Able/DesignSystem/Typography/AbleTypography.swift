import SwiftUI

/// Native system typography throughout; these name the roles.
extension Font {
    static let ableDisplay = Font.system(.largeTitle, design: .default, weight: .bold)
    static let ableTitle = Font.system(.title2, design: .default, weight: .semibold)
    static let ableCardTitle = Font.system(.title3, design: .default, weight: .semibold)
    static let ableBody = Font.system(.body)
    static let ableCallout = Font.system(.callout)
    static let ableMetric = Font.system(.title2, design: .rounded, weight: .semibold)
    static let ableLargeMetric = Font.system(size: 34, weight: .medium, design: .rounded)
    static let ableEyebrow = Font.system(.caption, design: .default, weight: .semibold)
}

/// Small uppercase label used to introduce a card or section.
struct Eyebrow: View {
    var text: String
    var color: Color = .secondary

    init(_ text: String, color: Color = .secondary) {
        self.text = text
        self.color = color
    }

    var body: some View {
        Text(text)
            .font(.ableEyebrow)
            .tracking(1.1)
            .textCase(.uppercase)
            .foregroundStyle(color)
    }
}

enum AbleSpacing {
    static let xs: CGFloat = 4
    static let s: CGFloat = 8
    static let m: CGFloat = 12
    static let l: CGFloat = 16
    static let xl: CGFloat = 24
    static let xxl: CGFloat = 32
    /// Horizontal screen margin.
    static let screen: CGFloat = 20
    /// Vertical rhythm between sections.
    static let section: CGFloat = 28
}

enum AbleRadius {
    static let card: CGFloat = 28
    static let inner: CGFloat = 18
    static let control: CGFloat = 14
}
