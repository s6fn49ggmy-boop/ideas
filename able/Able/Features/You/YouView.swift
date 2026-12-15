import SwiftUI

/// The personal model, in the open. What Able thinks it knows, and the controls over it.
struct YouView: View {
    @Environment(AbleStore.self) private var store
    @State private var confirmingDelete = false

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: AbleSpacing.section) {
                    ScreenHeader(eyebrow: "Your personal model",
                                 title: store.isModelDeleted ? "You" : (store.profile?.name ?? "You"),
                                 subtitle: "Everything Able knows about you, in one place.",
                                 orbState: store.headerOrbState,
                                 onOrb: { store.openSurface() })

                    PrivacyPromise()

                    if let profile = store.profile {
                        goals(profile)
                        routines(profile)
                        projects(profile)
                        preferences(profile)
                    }

                    memorySection
                    notificationsSection
                    controlsSection
                    privacySection
                    prototypeSection
                }
                .padding(.horizontal, AbleSpacing.screen)
                .padding(.top, 12)
                .padding(.bottom, 48)
            }
            .scrollIndicators(.hidden)
            .background(AbleBackground())
            .toolbar(.hidden, for: .navigationBar)
            .confirmationDialog("Delete your personal model?", isPresented: $confirmingDelete, titleVisibility: .visible) {
                Button("Delete Everything", role: .destructive) {
                    withAnimation(.able) { store.deleteAllData() }
                }
                Button("Cancel", role: .cancel) {}
            } message: {
                Text("Able will forget every memory, pattern and insight. This can't be undone.")
            }
        }
    }

    // MARK: Sections

    private func goals(_ profile: UserProfile) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            SectionHeader(title: "Goals")
            GlassCard(padding: 6) {
                VStack(spacing: 0) {
                    ForEach(Array(profile.goals.enumerated()), id: \.element.id) { index, goal in
                        if index > 0 { RowDivider(inset: 56) }
                        ModelRow(symbol: goal.symbol, title: goal.title, detail: goal.detail)
                            .padding(.horizontal, 14)
                    }
                }
            }
        }
    }

    private func routines(_ profile: UserProfile) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            SectionHeader(title: "Routines")
            GlassCard(padding: 6) {
                VStack(spacing: 0) {
                    ForEach(Array(profile.routines.enumerated()), id: \.element.id) { index, routine in
                        if index > 0 { RowDivider(inset: 56) }
                        ModelRow(symbol: routine.symbol, title: routine.title, detail: routine.schedule)
                            .padding(.horizontal, 14)
                    }
                }
            }
        }
    }

    private func projects(_ profile: UserProfile) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            SectionHeader(title: "Projects")
            GlassCard(padding: 6) {
                VStack(spacing: 0) {
                    ForEach(Array(profile.projects.enumerated()), id: \.element.id) { index, project in
                        if index > 0 { RowDivider(inset: 56) }
                        Button {
                            store.presentedProject = project
                        } label: {
                            ModelRow(symbol: symbol(for: project), title: project.name,
                                     detail: project.summary, value: project.status.label, showsChevron: true)
                                .foregroundStyle(.primary)
                        }
                        .buttonStyle(PressableStyle(scale: 0.99))
                        .padding(.horizontal, 14)
                    }
                }
            }
        }
    }

    private func preferences(_ profile: UserProfile) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            SectionHeader(title: "Interests")
            FlowLayout(spacing: 8) {
                ForEach(profile.preferences, id: \.self) { Chip(text: $0) }
            }
            .padding(.horizontal, 2)
        }
    }

    private var memorySection: some View {
        VStack(alignment: .leading, spacing: 10) {
            SectionHeader(title: "Memory")
            GlassCard(padding: 6) {
                NavigationLink {
                    MemoryView()
                } label: {
                    ModelRow(symbol: "brain", title: "What Able remembers",
                             detail: "See, correct or delete anything.",
                             value: "\(store.memories.count)", showsChevron: true)
                        .padding(.horizontal, 14)
                        .foregroundStyle(.primary)
                }
                .buttonStyle(PressableStyle(scale: 0.99))
            }
        }
    }

    private var notificationsSection: some View {
        VStack(alignment: .leading, spacing: 10) {
            SectionHeader(title: "Notifications and reminders")
            GlassCard(padding: 6) {
                NavigationLink {
                    NotificationsView()
                } label: {
                    ModelRow(symbol: "bell.badge", title: "Reminders and interruptions",
                             detail: store.reminders.isEmpty
                                ? "\(store.interruptionsToday) of \(AbleStore.maxInterruptionsPerDay) interruptions used today"
                                : "\(store.reminders.count) reminder\(store.reminders.count == 1 ? "" : "s") coming up",
                             showsChevron: true)
                        .padding(.horizontal, 14)
                        .foregroundStyle(.primary)
                }
                .buttonStyle(PressableStyle(scale: 0.99))
            }
            GlassCard(padding: 6) {
                NavigationLink {
                    ScreenTimeView()
                } label: {
                    ModelRow(symbol: "hourglass", title: "Apps Able watches",
                             detail: "Able steps in when you've been on apps like TikTok for too long.",
                             showsChevron: true)
                        .padding(.horizontal, 14)
                        .foregroundStyle(.primary)
                }
                .buttonStyle(PressableStyle(scale: 0.99))
            }
        }
    }

    private var controlsSection: some View {
        VStack(alignment: .leading, spacing: 10) {
            SectionHeader(title: "Hands-free")
            GlassCard(padding: 6) {
                VStack(spacing: 0) {
                    Button {
                        withAnimation(.ableSurface) { store.isHandsFreeOpen = true }
                    } label: {
                        ModelRow(symbol: "waveform", title: "Talk to Able",
                                 detail: "Speak, and Able answers out loud.", showsChevron: true)
                            .padding(.horizontal, 14)
                            .foregroundStyle(.primary)
                    }
                    .buttonStyle(PressableStyle(scale: 0.99))
                    RowDivider(inset: 56)
                    ModelRow(symbol: "switch.2", title: "Add to Control Center",
                             detail: "Swipe down from the top right, tap +, then Add a Control and choose Able.")
                        .padding(.horizontal, 14)
                    RowDivider(inset: 56)
                    ModelRow(symbol: "mic", title: "Siri",
                             detail: "\u{201C}Hey Siri, talk to Able\u{201D} or \u{201C}Focus with Able\u{201D}. Also available for the Action button.")
                        .padding(.horizontal, 14)
                }
            }
        }
    }

    private var privacySection: some View {
        VStack(alignment: .leading, spacing: 10) {
            SectionHeader(title: "Privacy")
            GlassCard(padding: 6) {
                VStack(spacing: 0) {
                    HStack(spacing: 14) {
                        Image(systemName: "pause.circle")
                            .font(.body.weight(.medium))
                            .foregroundStyle(.secondary)
                            .frame(width: 28)
                        VStack(alignment: .leading, spacing: 2) {
                            Text("Pause Able")
                            Text("Stops learning and interruptions.")
                                .font(.footnote).foregroundStyle(.secondary)
                        }
                        Spacer()
                        Toggle("Pause Able", isOn: Binding(get: { store.isPaused },
                                                           set: { value in withAnimation(.able) { store.setPaused(value) } }))
                            .labelsHidden()
                    }
                    .padding(.vertical, 10)
                    .padding(.horizontal, 14)

                    RowDivider(inset: 56)

                    NavigationLink {
                        LearningSourcesView()
                    } label: {
                        ModelRow(symbol: "hand.raised", title: "Manage what Able can learn",
                                 detail: "\(store.privacy.sources.filter(\.isEnabled).count) of \(store.privacy.sources.count) sources on",
                                 showsChevron: true)
                            .padding(.horizontal, 14)
                            .foregroundStyle(.primary)
                    }
                    .buttonStyle(PressableStyle(scale: 0.99))

                    RowDivider(inset: 56)

                    Button {
                        confirmingDelete = true
                    } label: {
                        HStack(spacing: 14) {
                            Image(systemName: "trash")
                                .font(.body.weight(.medium))
                                .frame(width: 28)
                            Text("Delete my data")
                            Spacer()
                        }
                        .foregroundStyle(.red)
                        .padding(.vertical, 14)
                        .padding(.horizontal, 14)
                        .contentShape(Rectangle())
                    }
                    .buttonStyle(PressableStyle(scale: 0.99))
                    .disabled(store.isModelDeleted)
                }
            }
        }
    }

    private var prototypeSection: some View {
        VStack(alignment: .leading, spacing: 10) {
            SectionHeader(title: "Prototype", trailing: "Simulated")
            GlassCard(padding: 6) {
                VStack(spacing: 0) {
                    NavigationLink {
                        ScenarioView()
                    } label: {
                        ModelRow(symbol: "clock.arrow.2.circlepath", title: "Simulated moment",
                                 detail: store.scenario.title, showsChevron: true)
                            .padding(.horizontal, 14)
                            .foregroundStyle(.primary)
                    }
                    .buttonStyle(PressableStyle(scale: 0.99))
                    RowDivider(inset: 56)
                    NavigationLink {
                        PresenceDemoView()
                    } label: {
                        ModelRow(symbol: "circle.dashed", title: "Presence modes",
                                 detail: "How Able behaves around media", showsChevron: true)
                            .padding(.horizontal, 14)
                            .foregroundStyle(.primary)
                    }
                    .buttonStyle(PressableStyle(scale: 0.99))
                    RowDivider(inset: 56)
                    Button {
                        withAnimation(.easeInOut(duration: 0.5)) { store.isIntroVisible = true }
                    } label: {
                        ModelRow(symbol: "play.circle", title: "Replay intro")
                            .padding(.horizontal, 14)
                            .foregroundStyle(.primary)
                    }
                    .buttonStyle(PressableStyle(scale: 0.99))
                }
            }
            Text("This prototype uses simulated behaviour for a fictional user. It doesn't read real activity from your phone.")
                .font(.footnote)
                .foregroundStyle(.tertiary)
                .padding(.horizontal, 4)
        }
    }

    private func symbol(for project: Project) -> String {
        switch project.status {
        case .active: "circle.inset.filled"
        case .exploring: "circle.dotted"
        case .paused: "pause.circle"
        }
    }
}

private struct PrivacyPromise: View {
    var body: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: 10) {
                HStack(spacing: 8) {
                    Image(systemName: "lock.fill").font(.footnote).foregroundStyle(AbleColor.accent)
                    Eyebrow("Private by design", color: AbleColor.accent)
                }
                Text("Your life belongs to you.")
                    .font(.ableCardTitle)
                Text("Able learns only from what you allow. Raw activity stays on your phone and is summarised before Able reasons about it. You can see, correct or delete anything.")
                    .font(.callout)
                    .foregroundStyle(.secondary)
                    .fixedSize(horizontal: false, vertical: true)
            }
        }
    }
}
