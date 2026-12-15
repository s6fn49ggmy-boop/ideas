import SwiftUI

/// Able's palette is almost entirely the system's. Colour is reserved for
/// Able itself: the orb, and the few moments it speaks.
enum AbleColor {
    static let blue = Color(red: 0.36, green: 0.56, blue: 1.0)
    static let violet = Color(red: 0.56, green: 0.43, blue: 1.0)
    static let softWhite = Color(red: 0.86, green: 0.89, blue: 1.0)
    static let deep = Color(red: 0.13, green: 0.11, blue: 0.42)

    /// The single accent used for Able's own actions.
    static let accent = Color(red: 0.42, green: 0.48, blue: 1.0)

    static let gradient = LinearGradient(colors: [blue, violet], startPoint: .topLeading, endPoint: .bottomTrailing)

    static let hairline = Color.primary.opacity(0.08)
    static let faint = Color.primary.opacity(0.05)
}
