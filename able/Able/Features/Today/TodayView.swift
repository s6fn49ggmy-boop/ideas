import SwiftUI

/// "What matters right now?" Calm, short and specific to this moment.
struct TodayView: View {
    @Environment(AbleStore.self) private var store

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: AbleSpacing.section) {
                    ScreenHeader(eyebrow: eyebrow,
                                 title: greetingTitle,
                                 subtitle: "Here's what matters right now.",
                                 orbState: store.headerOrbState,
                                 onOrb: { store.openSurface() })

                    if store.isPaused {
                        PausedNotice()
                    }

                    if let briefing = store.briefing {
                        VStack(spacing: 12) {
                            if let primary = briefing.primary {
                                PrimaryContextCard(card: primary, onAction: perform)
                            }
                            if !briefing.secondary.isEmpty {
                                HStack(alignment: .top, spacing: 12) {
                                    ForEach(briefing.secondary) { card in
                                        CompactContextCard(card: card, onAction: perform)
                                    }
                                }
                                .fixedSize(horizontal: false, vertical: true)
                            }
                        }
                        .transition(.ableBlur)

                        if let noticed = store.noticed, !store.isPaused {
                            AbleNoticedCard(insight: noticed) {
                                if let action = noticed.action { store.perform(action) }
                            }
                            .transition(.ableBlur)
                        }

                        if !store.reminders.isEmpty {
                            VStack(alignment: .leading, spacing: 10) {
                                SectionHeader(title: "Reminders")
                                RemindersCard()
                            }
                            .transition(.ableBlur)
                        }

                        ProgressSection(items: briefing.progress)
                    } else if store.isLoaded {
                        EmptyModelNotice()
                    }
                }
                .padding(.horizontal, AbleSpacing.screen)
                .padding(.top, 12)
                .padding(.bottom, 48)
                .animation(.able, value: store.briefing)
                .animation(.able, value: store.reminders)
            }
            .scrollIndicators(.hidden)
            .background(AbleBackground())
            .toolbar(.hidden, for: .navigationBar)
        }
        .onAppear { store.todayDidAppear() }
    }

    private var greetingTitle: String {
        guard let name = store.profile?.name, !store.isModelDeleted else { return store.greeting }
        return "\(store.greeting), \(name)"
    }

    private var eyebrow: String? {
        guard let state = store.state else { return nil }
        let time = state.now.formatted(date: .omitted, time: .shortened)
        if state.isTrainingDay { return "\(time) · Training day" }
        if state.isSchoolDay { return "\(time) · School day" }
        return time
    }

    private func perform(_ action: SuggestionAction) {
        withAnimation(.ableSurface) { store.perform(action) }
    }
}

/// Able's one observation for today.
private struct AbleNoticedCard: View {
    var insight: Insight
    var onOpen: () -> Void

    var body: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: 14) {
                HStack(spacing: 8) {
                    AbleOrb(state: .insight).frame(width: 18, height: 18)
                    Eyebrow("Able noticed", color: AbleColor.accent)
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
                Button(action: onOpen) {
                    Text("Show me what I've learned")
                        .font(.subheadline.weight(.semibold))
                }
                .buttonStyle(.glass)
            }
        }
    }
}

private struct ProgressSection: View {
    var items: [TodayBriefing.Progress]

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            SectionHeader(title: "Today's progress")
            GlassCard(padding: 18) {
                HStack(alignment: .top, spacing: 0) {
                    ForEach(Array(items.enumerated()), id: \.element.id) { index, item in
                        if index > 0 {
                            Rectangle().fill(AbleColor.hairline).frame(width: 0.5).padding(.vertical, 4)
                        }
                        VStack(alignment: .leading, spacing: 6) {
                            Text(item.label)
                                .font(.footnote)
                                .foregroundStyle(.secondary)
                            Text(item.value)
                                .font(.system(.title3, design: .rounded, weight: .semibold))
                                .lineLimit(1)
                                .minimumScaleFactor(0.7)
                                .contentTransition(.numericText())
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(.leading, index > 0 ? 14 : 2)
                        .accessibilityElement(children: .combine)
                    }
                }
                .fixedSize(horizontal: false, vertical: true)
            }
        }
    }
}

private struct PausedNotice: View {
    @Environment(AbleStore.self) private var store

    var body: some View {
        GlassCard(padding: 16) {
            HStack(spacing: 12) {
                Image(systemName: "pause.circle").font(.title3).foregroundStyle(.secondary)
                VStack(alignment: .leading, spacing: 2) {
                    Text("Able is paused").font(.subheadline.weight(.semibold))
                    Text("Not learning, and won't interrupt you.").font(.footnote).foregroundStyle(.secondary)
                }
                Spacer()
                Button("Resume") { store.setPaused(false) }
                    .buttonStyle(.glass)
                    .font(.subheadline.weight(.medium))
            }
        }
    }
}

private struct EmptyModelNotice: View {
    @Environment(AbleStore.self) private var store

    var body: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: 12) {
                Text("A clean slate.")
                    .font(.ableCardTitle)
                Text("Your personal model was deleted. Able will start learning again, slowly, from only what you allow.")
                    .font(.callout)
                    .foregroundStyle(.secondary)
                Button("Restore demo data") { Task { await store.restoreDemoData() } }
                    .buttonStyle(.glass)
            }
        }
    }
}
