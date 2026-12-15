import SwiftUI

enum OrbState: String, CaseIterable, Identifiable {
    case idle, thinking, insight, nudge, listening, active, paused

    var id: String { rawValue }

    /// Continuous parameters per state. Every visual difference between states
    /// is one of these numbers, so transitions interpolate instead of cutting.
    fileprivate var parameters: OrbParameters {
        switch self {
        case .idle: OrbParameters(glow: 0.35, energy: 0.2, shimmer: 0, pulse: 0, scale: 1, brightness: 0, mute: 0)
        case .thinking: OrbParameters(glow: 0.5, energy: 0.65, shimmer: 1, pulse: 0, scale: 0.97, brightness: 0.05, mute: 0)
        case .insight: OrbParameters(glow: 0.8, energy: 0.35, shimmer: 0, pulse: 0, scale: 1.03, brightness: 0.3, mute: 0)
        case .nudge: OrbParameters(glow: 0.6, energy: 0.35, shimmer: 0, pulse: 1, scale: 1, brightness: 0.12, mute: 0)
        case .listening: OrbParameters(glow: 0.65, energy: 0.5, shimmer: 0.25, pulse: 0, scale: 1.12, brightness: 0.15, mute: 0)
        case .active: OrbParameters(glow: 0.85, energy: 0.4, shimmer: 0, pulse: 0, scale: 1, brightness: 0.2, mute: 0)
        case .paused: OrbParameters(glow: 0.08, energy: 0.05, shimmer: 0, pulse: 0, scale: 0.92, brightness: 0, mute: 1)
        }
    }
}

fileprivate struct OrbParameters {
    var glow: Double
    var energy: Double
    var shimmer: Double
    var pulse: Double
    var scale: Double
    var brightness: Double
    var mute: Double
}

/// A small piece of intelligent light.
///
/// The orb fills the space it's given: size it with `.frame`. That lets it
/// morph smoothly with `matchedGeometryEffect` between surfaces.
struct AbleOrb: View {
    var state: OrbState = .idle

    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        TimelineView(.animation(minimumInterval: 1.0 / 60.0, paused: reduceMotion || state == .paused)) { timeline in
            let p = state.parameters
            OrbRender(time: timeline.date.timeIntervalSinceReferenceDate,
                      glow: p.glow, energy: p.energy, shimmer: p.shimmer, pulse: p.pulse,
                      scale: p.scale, brightness: p.brightness, mute: p.mute)
                .animation(.ableOrb, value: state)
        }
        .aspectRatio(1, contentMode: .fit)
        .accessibilityElement()
        .accessibilityLabel("Able")
        .accessibilityValue(state == .paused ? "Paused" : "")
    }
}

/// The drawing. Conforms to `Animatable` so state changes blend smoothly
/// while `time` keeps the internal light moving.
private struct OrbRender: View, Animatable {
    var time: Double
    var glow: Double
    var energy: Double
    var shimmer: Double
    var pulse: Double
    var scale: Double
    var brightness: Double
    var mute: Double

    var animatableData: AnimatablePair<AnimatablePair<AnimatablePair<Double, Double>, AnimatablePair<Double, Double>>,
                                       AnimatablePair<AnimatablePair<Double, Double>, Double>> {
        get {
            AnimatablePair(AnimatablePair(AnimatablePair(glow, energy), AnimatablePair(shimmer, pulse)),
                           AnimatablePair(AnimatablePair(scale, brightness), mute))
        }
        set {
            glow = newValue.first.first.first
            energy = newValue.first.first.second
            shimmer = newValue.first.second.first
            pulse = newValue.first.second.second
            scale = newValue.second.first.first
            brightness = newValue.second.first.second
            mute = newValue.second.second
        }
    }

    var body: some View {
        GeometryReader { proxy in
            let s = min(proxy.size.width, proxy.size.height)
            let t = CGFloat(time)
            let e = CGFloat(energy)
            let g = CGFloat(glow)
            let breathe: CGFloat = 1 + sin(t * 1.15) * (0.018 + e * 0.02)

            ZStack {
                // Halo
                Circle()
                    .fill(RadialGradient(colors: [AbleColor.violet.opacity(0.55 * glow),
                                                  AbleColor.blue.opacity(0.28 * glow),
                                                  .clear],
                                         center: .center, startRadius: s * 0.2, endRadius: s * 0.95))
                    .frame(width: s * 2.1, height: s * 2.1)
                    .blur(radius: s * 0.08)
                    .scaleEffect(1 + sin(t * 0.9) * 0.04 * g)

                // Nudge pulse: a ring of light leaving the orb, then gone.
                if pulse > 0.01 {
                    let phase: CGFloat = (t * 0.55).truncatingRemainder(dividingBy: 1)
                    Circle()
                        .strokeBorder(AbleColor.softWhite.opacity(Double(1 - phase) * 0.7 * pulse), lineWidth: max(0.75, s * 0.03))
                        .frame(width: s, height: s)
                        .scaleEffect(1 + phase * 0.75)
                        .blur(radius: s * 0.02)
                }

                // Body
                core(size: s, t: t, e: e)
                    .frame(width: s, height: s)
                    .scaleEffect(breathe)

                // Specular highlight
                Ellipse()
                    .fill(LinearGradient(colors: [.white.opacity(0.75), .white.opacity(0)], startPoint: .top, endPoint: .bottom))
                    .frame(width: s * 0.46, height: s * 0.26)
                    .offset(x: -s * 0.1, y: -s * 0.26)
                    .blur(radius: s * 0.025)
                    .scaleEffect(breathe)

                // Rim
                Circle()
                    .strokeBorder(LinearGradient(colors: [.white.opacity(0.75), .white.opacity(0.05), .white.opacity(0.3)],
                                                 startPoint: .topLeading, endPoint: .bottomTrailing),
                                  lineWidth: max(0.5, s * 0.022))
                    .frame(width: s, height: s)
                    .scaleEffect(breathe)
            }
            .frame(width: s, height: s)
            .scaleEffect(scale)
            .saturation(1 - mute * 0.9)
            .opacity(1 - mute * 0.45)
            .position(x: proxy.size.width / 2, y: proxy.size.height / 2)
        }
    }

    private func core(size s: CGFloat, t: CGFloat, e: CGFloat) -> some View {
        let drift: CGFloat = 0.12 + e * 0.12
        return ZStack {
            // Deep base: gives the sphere volume.
            Circle()
                .fill(RadialGradient(colors: [Color(red: 0.62, green: 0.68, blue: 1.0),
                                              Color(red: 0.36, green: 0.36, blue: 0.96),
                                              AbleColor.deep],
                                     center: UnitPoint(x: 0.38, y: 0.32), startRadius: 0, endRadius: s * 0.78))

            // Slow internal current.
            Circle()
                .fill(AngularGradient(colors: [AbleColor.blue, AbleColor.violet, Color(red: 0.55, green: 0.85, blue: 1.0), AbleColor.blue],
                                      center: .center, angle: .degrees(Double(t * (18 + e * 40)))))
                .blur(radius: s * 0.14)
                .opacity(0.55)
                .blendMode(.screen)

            // Two moving lights.
            Circle()
                .fill(Color.white.opacity(0.55 + brightness * 0.4))
                .frame(width: s * 0.42, height: s * 0.42)
                .offset(x: cos(t * 0.83) * s * drift, y: sin(t * 1.21) * s * drift)
                .blur(radius: s * 0.13)
                .blendMode(.plusLighter)
            Circle()
                .fill(Color(red: 0.78, green: 0.55, blue: 1.0).opacity(0.7))
                .frame(width: s * 0.5, height: s * 0.5)
                .offset(x: sin(t * 0.67 + 1.3) * s * drift * 1.2, y: cos(t * 0.94 + 0.4) * s * drift)
                .blur(radius: s * 0.15)
                .blendMode(.plusLighter)

            // Thinking: a faster band of light sweeping through.
            if shimmer > 0.01 {
                Capsule()
                    .fill(Color.white.opacity(0.6 * shimmer))
                    .frame(width: s * 1.2, height: s * 0.14)
                    .rotationEffect(.degrees(-28))
                    .offset(y: sin(t * 3.1) * s * 0.38)
                    .blur(radius: s * 0.09)
                    .blendMode(.plusLighter)
            }

            // Shade on the lower edge for depth.
            Circle()
                .fill(RadialGradient(colors: [.clear, AbleColor.deep.opacity(0.55)],
                                     center: UnitPoint(x: 0.4, y: 0.35), startRadius: s * 0.3, endRadius: s * 0.62))
        }
        .clipShape(Circle())
        .brightness(brightness * 0.12)
        .compositingGroup()
    }
}

/// The orb as a control: responds to touch, then expands Able.
struct AbleOrbButton: View {
    var state: OrbState
    var size: CGFloat = 34
    var action: () -> Void

    @State private var taps = 0

    var body: some View {
        Button {
            taps += 1
            action()
        } label: {
            AbleOrb(state: state)
                .frame(width: size, height: size)
                .padding(10)
                .contentShape(Circle())
        }
        .buttonStyle(PressableStyle(scale: 0.88))
        .sensoryFeedback(.impact(weight: .light), trigger: taps)
        .accessibilityLabel("Open Able")
    }
}

#Preview("Orb states") {
    ScrollView {
        VStack(spacing: 28) {
            ForEach(OrbState.allCases) { state in
                HStack(spacing: 24) {
                    AbleOrb(state: state).frame(width: 28, height: 28)
                    AbleOrb(state: state).frame(width: 72, height: 72)
                    Text(state.rawValue.capitalized).frame(maxWidth: .infinity, alignment: .leading)
                }
            }
        }
        .padding(32)
    }
}
