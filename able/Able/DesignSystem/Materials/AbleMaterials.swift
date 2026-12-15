import SwiftUI

/// Content surface: a quiet, translucent card. Used for content.
/// Liquid Glass (`ableGlass`) is reserved for things that float above content:
/// the nudge, the orb surface, the chat composer, controls.
struct AbleSurface: ViewModifier {
    var cornerRadius: CGFloat
    @Environment(\.colorScheme) private var scheme

    func body(content: Content) -> some View {
        content
            .background {
                RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                    .fill(.thinMaterial)
                    .overlay {
                        RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                            .strokeBorder(
                                LinearGradient(colors: [Color.white.opacity(scheme == .dark ? 0.12 : 0.7),
                                                        Color.primary.opacity(scheme == .dark ? 0.04 : 0.06)],
                                               startPoint: .top, endPoint: .bottom),
                                lineWidth: 0.75)
                    }
                    .shadow(color: .black.opacity(scheme == .dark ? 0 : 0.05), radius: 18, y: 8)
            }
    }
}

extension View {
    func ableSurface(cornerRadius: CGFloat = AbleRadius.card) -> some View {
        modifier(AbleSurface(cornerRadius: cornerRadius))
    }

    /// Native Liquid Glass for floating, interactive elements.
    func ableGlass(cornerRadius: CGFloat = AbleRadius.card, interactive: Bool = false) -> some View {
        glassEffect(interactive ? .regular.interactive() : .regular,
                    in: .rect(cornerRadius: cornerRadius, style: .continuous))
    }
}

/// The app's backdrop: the system background with a barely-there wash of
/// Able's light at the top, so translucent surfaces have something to pick up.
struct AbleBackground: View {
    @Environment(\.colorScheme) private var scheme

    var body: some View {
        ZStack(alignment: .top) {
            Color(uiColor: .systemGroupedBackground)
            GeometryReader { proxy in
                let w = proxy.size.width
                ZStack {
                    Circle()
                        .fill(AbleColor.blue.opacity(scheme == .dark ? 0.16 : 0.10))
                        .frame(width: w * 0.9)
                        .offset(x: w * 0.32, y: -w * 0.45)
                    Circle()
                        .fill(AbleColor.violet.opacity(scheme == .dark ? 0.12 : 0.07))
                        .frame(width: w * 0.8)
                        .offset(x: -w * 0.1, y: -w * 0.55)
                }
                .frame(width: w)
                .blur(radius: 70)
            }
        }
        .ignoresSafeArea()
        .allowsHitTesting(false)
    }
}
