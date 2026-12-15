import SwiftUI
import FamilyControls

/// Keeps the Screen Time settings the extensions read, and starts monitoring.
@MainActor
@Observable
final class ScreenTimeController {
    static let shared = ScreenTimeController()

    var settings = ScreenTimeShared.load()
    var isAuthorized = AuthorizationCenter.shared.authorizationStatus == .approved
    var problem: String?

    func requestAccess() async {
        do {
            try await AuthorizationCenter.shared.requestAuthorization(for: .individual)
            isAuthorized = AuthorizationCenter.shared.authorizationStatus == .approved
            problem = nil
        } catch {
            isAuthorized = false
            problem = "Screen Time access isn't available in this build. It needs Apple's Family Controls capability, which needs a paid Apple Developer account. The README explains how to turn it on."
        }
    }

    func apply() {
        ScreenTimeShared.save(settings)
        do {
            try ScreenTimeShared.startMonitoring(settings)
            problem = nil
        } catch let failure {
            problem = "Couldn't start watching: \(failure.localizedDescription)"
        }
    }

    /// The shield and notifications say what matters right now, so keep it current.
    func update(_ context: AbleStore.LimitContext) {
        settings.contextLine = context.line
        settings.focusMinutes = context.focusMinutes
        settings.focusTitle = context.focusTitle
        ScreenTimeShared.save(settings)
    }
}

/// Choose the apps where you lose time. When you've been in them longer than
/// your limit, Able steps in, over the top of the app.
struct ScreenTimeView: View {
    @State private var controller = ScreenTimeController.shared
    @State private var isPicking = false

    var body: some View {
        @Bindable var c = controller

        ScrollView {
            VStack(alignment: .leading, spacing: AbleSpacing.section) {
                GlassCard {
                    VStack(alignment: .leading, spacing: 8) {
                        Text("Pick the apps where you lose time, like TikTok. Once you've spent longer than your limit in them, Able steps in and helps you get back to what you said matters.")
                            .font(.callout)
                            .fixedSize(horizontal: false, vertical: true)
                        Text("You choose apps in Apple's own Screen Time picker. Able never sees what you do inside them, only that your limit was reached.")
                            .font(.footnote)
                            .foregroundStyle(.secondary)
                            .fixedSize(horizontal: false, vertical: true)
                    }
                }

                if !c.isAuthorized {
                    Button {
                        Task { await c.requestAccess() }
                    } label: {
                        Text("Allow Screen Time access")
                            .font(.body.weight(.semibold))
                            .frame(maxWidth: .infinity)
                    }
                    .buttonStyle(.glassProminent)
                    .tint(AbleColor.accent)
                    .controlSize(.large)
                } else {
                    settingsSections(c)
                }

                if let problem = c.problem {
                    Text(problem)
                        .font(.footnote)
                        .foregroundStyle(.red)
                        .fixedSize(horizontal: false, vertical: true)
                        .padding(.horizontal, 4)
                }
            }
            .padding(.horizontal, AbleSpacing.screen)
            .padding(.top, 8)
            .padding(.bottom, 48)
        }
        .background(AbleBackground())
        .navigationTitle("Apps Able watches")
        .navigationBarTitleDisplayMode(.inline)
        .familyActivityPicker(isPresented: $isPicking, selection: $c.settings.selection)
        .onChange(of: isPicking) { _, picking in
            if !picking {
                if !ScreenTimeShared.isEmpty(c.settings.selection) { c.settings.isOn = true }
                c.apply()
            }
        }
        .onChange(of: c.settings.isOn) { _, _ in c.apply() }
        .onChange(of: c.settings.thresholdMinutes) { _, _ in c.apply() }
        .onChange(of: c.settings.style) { _, _ in c.apply() }
    }

    @ViewBuilder
    private func settingsSections(_ c: ScreenTimeController) -> some View {
        @Bindable var c = c

        VStack(alignment: .leading, spacing: 10) {
            SectionHeader(title: "Apps")
            GlassCard(padding: 6) {
                VStack(spacing: 0) {
                    Toggle(isOn: $c.settings.isOn) {
                        Text("Watch these apps")
                    }
                    .padding(.vertical, 10)
                    .padding(.horizontal, 14)
                    ForEach(Array(c.settings.selection.applicationTokens), id: \.self) { token in
                        RowDivider(inset: 14)
                        Label(token)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .padding(.vertical, 10)
                            .padding(.horizontal, 14)
                    }
                    if !c.settings.selection.categoryTokens.isEmpty {
                        RowDivider(inset: 14)
                        Text("\(c.settings.selection.categoryTokens.count) categor\(c.settings.selection.categoryTokens.count == 1 ? "y" : "ies")")
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .padding(.vertical, 10)
                            .padding(.horizontal, 14)
                    }
                    RowDivider(inset: 14)
                    Button {
                        isPicking = true
                    } label: {
                        Text(ScreenTimeShared.isEmpty(c.settings.selection) ? "Choose apps" : "Change apps")
                            .font(.body.weight(.semibold))
                            .foregroundStyle(AbleColor.accent)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .padding(.vertical, 12)
                            .padding(.horizontal, 14)
                    }
                    .buttonStyle(.plain)
                }
            }
        }

        VStack(alignment: .leading, spacing: 10) {
            SectionHeader(title: "Step in after")
            Picker("Step in after", selection: $c.settings.thresholdMinutes) {
                ForEach([10, 15, 20, 30, 45], id: \.self) { Text("\($0) min").tag($0) }
            }
            .pickerStyle(.segmented)
        }

        VStack(alignment: .leading, spacing: 10) {
            SectionHeader(title: "How Able steps in")
            GlassCard(padding: 6) {
                VStack(spacing: 0) {
                    styleRow(.pause, title: "Pause the app",
                             detail: "An Able screen covers the app, with what you could do instead, or 5 more minutes.", c: c)
                    RowDivider(inset: 14)
                    styleRow(.notify, title: "Notification",
                             detail: "A banner on top of the app. Easy to ignore.", c: c)
                }
            }
            Text("Right now Able would say: \u{201C}\(c.settings.contextLine)\u{201D}")
                .font(.footnote)
                .foregroundStyle(.secondary)
                .padding(.horizontal, 4)
        }
    }

    private func styleRow(_ style: ScreenTimeShared.Style, title: String, detail: String, c: ScreenTimeController) -> some View {
        Button {
            c.settings.style = style
        } label: {
            HStack(spacing: 12) {
                VStack(alignment: .leading, spacing: 2) {
                    Text(title)
                    Text(detail).font(.footnote).foregroundStyle(.secondary)
                        .fixedSize(horizontal: false, vertical: true)
                }
                Spacer()
                if c.settings.style == style {
                    Image(systemName: "checkmark").foregroundStyle(AbleColor.accent).fontWeight(.semibold)
                }
            }
            .padding(.vertical, 10)
            .padding(.horizontal, 14)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
    }
}
