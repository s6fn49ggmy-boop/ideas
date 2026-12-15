import SwiftUI

/// "What I'm learning about you." Every claim is labelled by how sure Able is,
/// and every claim can show its evidence.
struct InsightsView: View {
    @Environment(AbleStore.self) private var store
    @State private var filter: Filter = .all

    enum Filter: String, CaseIterable, Identifiable {
        case all = "All", observed = "Observed", pattern = "Patterns", hypothesis = "Hypotheses"
        var id: String { rawValue }

        var level: EvidenceLevel? {
            switch self {
            case .all: nil
            case .observed: .observed
            case .pattern: .pattern
            case .hypothesis: .hypothesis
            }
        }
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 22) {
                    ScreenHeader(title: "What I'm learning about you.",
                                 orbState: store.headerOrbState,
                                 onOrb: { store.openSurface() })

                    LevelLegend()

                    Picker("Filter", selection: $filter.animation(.able)) {
                        ForEach(Filter.allCases) { Text($0.rawValue).tag($0) }
                    }
                    .pickerStyle(.segmented)

                    if visible.isEmpty {
                        emptyState
                    } else {
                        LazyVStack(spacing: 14) {
                            ForEach(visible) { insight in
                                InsightCard(insight: insight,
                                            onAction: { action in withAnimation(.ableSurface) { store.perform(action) } },
                                            onDismiss: { withAnimation(.able) { store.dismissInsight(insight.id) } },
                                            showsWhy: Self.showsWhyAtLaunch && insight.id == visible.first?.id)
                                    .transition(.ableBlur)
                            }
                        }
                    }

                    Text("Able learns only from the sources you've allowed. You can correct or delete anything in You.")
                        .font(.footnote)
                        .foregroundStyle(.tertiary)
                        .padding(.horizontal, 4)
                }
                .padding(.horizontal, AbleSpacing.screen)
                .padding(.top, 12)
                .padding(.bottom, 48)
            }
            .scrollIndicators(.hidden)
            .background(AbleBackground())
            .toolbar(.hidden, for: .navigationBar)
        }
    }

    private static var showsWhyAtLaunch: Bool {
        #if DEBUG
        AbleStore.launchShowsWhy
        #else
        false
        #endif
    }

    private var visible: [Insight] {
        guard let level = filter.level else { return store.insights }
        return store.insights.filter { $0.level == level }
    }

    private var emptyState: some View {
        VStack(spacing: 14) {
            AbleOrb(state: .idle).frame(width: 44, height: 44)
            Text(store.isModelDeleted ? "Nothing learned yet." : "Nothing here yet.")
                .font(.headline)
            Text("Insights appear once Able has seen something enough times to be confident about it.")
                .font(.footnote)
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 48)
    }
}

/// Explains the three levels of certainty, once, at the top.
private struct LevelLegend: View {
    var body: some View {
        GlassCard(padding: 16, cornerRadius: 22) {
            VStack(alignment: .leading, spacing: 12) {
                ForEach(EvidenceLevel.allCases, id: \.self) { level in
                    HStack(alignment: .firstTextBaseline, spacing: 12) {
                        EvidenceBadge(level: level)
                            .frame(width: 112, alignment: .leading)
                        Text(level.explanation)
                            .font(.footnote)
                            .foregroundStyle(.secondary)
                            .fixedSize(horizontal: false, vertical: true)
                    }
                }
            }
        }
    }
}
