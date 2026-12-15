import SwiftUI

/// Prototype control: choose the simulated moment Able is reasoning about.
struct ScenarioView: View {
    @Environment(AbleStore.self) private var store
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        List {
            Section {
                ForEach(DemoScenario.allCases) { scenario in
                    Button {
                        Task {
                            await store.setScenario(scenario)
                            store.selectedTab = .today
                            dismiss()
                            store.showNudgeNow()
                        }
                    } label: {
                        HStack(spacing: 14) {
                            Image(systemName: scenario.symbol)
                                .foregroundStyle(AbleColor.accent)
                                .frame(width: 28)
                            VStack(alignment: .leading, spacing: 2) {
                                Text(scenario.title).foregroundStyle(.primary)
                                Text(scenario.subtitle).font(.footnote).foregroundStyle(.secondary)
                            }
                            Spacer()
                            if store.scenario == scenario {
                                Image(systemName: "checkmark").foregroundStyle(AbleColor.accent)
                            }
                        }
                    }
                }
            } footer: {
                Text("Each moment produces simulated phone activity. Everything else — what matters, whether Able speaks, and what it says — is worked out by the same pipeline a real version would use.")
            }
        }
        .navigationTitle("Simulated moment")
        .navigationBarTitleDisplayMode(.inline)
    }
}
