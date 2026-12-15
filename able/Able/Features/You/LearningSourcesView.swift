import SwiftUI

/// Every source Able may learn from, each one a switch, plus an honest view
/// of what Able actually keeps.
struct LearningSourcesView: View {
    @Environment(AbleStore.self) private var store

    var body: some View {
        List {
            Section {
                ForEach(store.privacy.sources) { source in
                    Toggle(isOn: Binding(get: { source.isEnabled },
                                         set: { store.setSource(source.id, enabled: $0) })) {
                        HStack(alignment: .top, spacing: 12) {
                            Image(systemName: source.symbol)
                                .foregroundStyle(.secondary)
                                .frame(width: 24)
                                .padding(.top, 2)
                            VStack(alignment: .leading, spacing: 3) {
                                Text(source.name)
                                Text(source.detail)
                                    .font(.footnote)
                                    .foregroundStyle(.secondary)
                                    .fixedSize(horizontal: false, vertical: true)
                            }
                        }
                    }
                    .disabled(store.isPaused)
                }
            } header: {
                Text("Able can learn from")
            } footer: {
                Text(store.isPaused ? "Able is paused. Nothing is being learned." : "Turning a source off stops it immediately. Nothing from it is used again.")
            }

            Section {
                if store.aggregatedPreview.isEmpty {
                    Text("Nothing today.").foregroundStyle(.secondary)
                } else {
                    ForEach(store.aggregatedPreview) { summary in
                        Label {
                            Text(summary.sentence).font(.subheadline)
                        } icon: {
                            Image(systemName: summary.category.symbol).foregroundStyle(.secondary)
                        }
                    }
                }
            } header: {
                Text("What Able actually sees")
            } footer: {
                Text("Today, \(store.rawEventCount) individual app events stayed on this phone. Able only reasons over summaries like these, never a timeline of what you did.")
            }

            Section("Never") {
                Label("What's on your screen", systemImage: "eye.slash")
                Label("The contents of your messages", systemImage: "bubble.left.and.exclamationmark.bubble.right")
                Label("Passwords, payments or health records", systemImage: "lock")
                Label("Anything, while Able is paused", systemImage: "pause.circle")
            }
            .foregroundStyle(.secondary)
        }
        .navigationTitle("What Able can learn")
        .navigationBarTitleDisplayMode(.inline)
        .animation(.able, value: store.privacy)
    }
}
