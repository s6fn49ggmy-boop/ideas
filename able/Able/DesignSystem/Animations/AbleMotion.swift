import SwiftUI

/// Motion vocabulary. Springs are critically-damped-ish: things settle, they don't bounce.
extension Animation {
    /// Default for layout and state changes.
    static let able = Animation.spring(response: 0.5, dampingFraction: 0.88)
    /// Small, quick responses to touch.
    static let ableSnappy = Animation.spring(response: 0.32, dampingFraction: 0.86)
    /// Large surfaces arriving or leaving.
    static let ableSurface = Animation.spring(response: 0.62, dampingFraction: 0.9)
    /// Orb state changes: slow, like light changing.
    static let ableOrb = Animation.easeInOut(duration: 0.9)
}

private struct BlurFade: ViewModifier {
    var active: Bool
    var scale: CGFloat

    func body(content: Content) -> some View {
        content
            .blur(radius: active ? 10 : 0)
            .opacity(active ? 0 : 1)
            .scaleEffect(active ? scale : 1)
    }
}

extension AnyTransition {
    /// Content dissolving through blur. Able's default way to appear.
    static var ableBlur: AnyTransition {
        .modifier(active: BlurFade(active: true, scale: 0.97), identity: BlurFade(active: false, scale: 1))
    }

    /// A floating element arriving from the top edge.
    static var ableDrop: AnyTransition {
        .asymmetric(insertion: .modifier(active: BlurFade(active: true, scale: 0.9), identity: BlurFade(active: false, scale: 1))
                        .combined(with: .offset(y: -24)),
                    removal: .modifier(active: BlurFade(active: true, scale: 0.94), identity: BlurFade(active: false, scale: 1))
                        .combined(with: .offset(y: -16)))
    }
}

/// Pressable feel for custom tappable surfaces.
struct PressableStyle: ButtonStyle {
    var scale: CGFloat = 0.97

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed ? scale : 1)
            .opacity(configuration.isPressed ? 0.9 : 1)
            .animation(.ableSnappy, value: configuration.isPressed)
    }
}

extension EnvironmentValues {
    /// Shared namespace so the orb can travel between surfaces
    /// (nudge → focus session → minimised pill).
    @Entry var orbNamespace: Namespace.ID? = nil
}
