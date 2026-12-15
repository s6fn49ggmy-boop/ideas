import SwiftUI

/// What Able has gathered from the person's own work on a project.
struct ProjectSheet: View {
    var project: Project

    @Environment(AbleStore.self) private var store
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 24) {
                    VStack(alignment: .leading, spacing: 8) {
                        Eyebrow(project.status.label)
                        Text(project.name).font(.ableDisplay)
                        Text(project.summary).font(.title3).foregroundStyle(.secondary)
                        Text("\(project.sessionsThisMonth) sessions this month · last worked on \(project.lastActive.formatted(.relative(presentation: .named)))")
                            .font(.footnote)
                            .foregroundStyle(.tertiary)
                    }

                    VStack(alignment: .leading, spacing: 10) {
                        SectionHeader(title: "What you've learned")
                        GlassCard {
                            VStack(alignment: .leading, spacing: 14) {
                                ForEach(Array(project.learnings.enumerated()), id: \.offset) { index, learning in
                                    HStack(alignment: .firstTextBaseline, spacing: 12) {
                                        Text("\(index + 1)")
                                            .font(.footnote.weight(.semibold).monospacedDigit())
                                            .foregroundStyle(AbleColor.accent)
                                            .frame(width: 16)
                                        Text(learning)
                                            .font(.callout)
                                            .fixedSize(horizontal: false, vertical: true)
                                    }
                                }
                            }
                        }
                        Text("Gathered from your notes and research. Able hasn't looked anywhere you haven't allowed.")
                            .font(.caption)
                            .foregroundStyle(.tertiary)
                            .padding(.horizontal, 4)
                    }

                    VStack(alignment: .leading, spacing: 10) {
                        SectionHeader(title: "Next step")
                        GlassCard {
                            VStack(alignment: .leading, spacing: 14) {
                                HStack(alignment: .top, spacing: 10) {
                                    AbleOrb(state: .insight).frame(width: 18, height: 18).padding(.top, 2)
                                    Text(nextStepText)
                                        .font(.callout)
                                        .fixedSize(horizontal: false, vertical: true)
                                }
                                Button {
                                    dismiss()
                                    Task {
                                        try? await Task.sleep(for: .milliseconds(350))
                                        withAnimation(.ableSurface) {
                                            store.startFocus(minutes: project.nextStep == nil ? 15 : 45, title: project.name)
                                        }
                                    }
                                } label: {
                                    Text(project.nextStep == nil ? "Start a 15-min focus" : "Start a 45-min focus")
                                        .font(.body.weight(.semibold))
                                        .frame(maxWidth: .infinity)
                                }
                                .buttonStyle(.glassProminent)
                                .controlSize(.large)
                            }
                        }
                    }
                }
                .padding(AbleSpacing.screen)
            }
            .background(AbleBackground())
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        dismiss()
                    } label: {
                        Image(systemName: "xmark")
                    }
                    .accessibilityLabel("Close")
                }
            }
        }
    }

    private var nextStepText: String {
        if let step = project.nextStep { return step + "." }
        let smallest = project.suggestedFirstStep ?? "Decide on one thing you could finish in 15 minutes."
        return "There isn't a next step yet, and that's usually what holds things up for you. The smallest useful one: \(smallest)"
    }
}
