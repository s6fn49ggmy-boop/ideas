import SwiftUI

/// Reminders, and how Able is allowed to interrupt.
struct NotificationsView: View {
    @Environment(AbleStore.self) private var store
    @State private var draft = ""
    @FocusState private var isTyping: Bool

    var body: some View {
        @Bindable var store = store

        ScrollView {
            VStack(alignment: .leading, spacing: AbleSpacing.section) {
                VStack(alignment: .leading, spacing: 10) {
                    SectionHeader(title: "Reminders")
                    HStack(spacing: 10) {
                        TextField("Remind me to…", text: $draft)
                            .focused($isTyping)
                            .submitLabel(.done)
                            .onSubmit(add)
                            .padding(.horizontal, 16)
                            .frame(minHeight: 48)
                            .glassEffect(.regular.interactive(), in: .capsule)
                        Button("Add", action: add)
                            .buttonStyle(.glassProminent)
                            .tint(AbleColor.accent)
                            .controlSize(.large)
                            .disabled(draft.trimmingCharacters(in: .whitespaces).isEmpty)
                    }
                    Text("Write it the way you'd say it: \u{201C}email the suppliers at 7pm\u{201D}, \u{201C}stretch in 10 minutes\u{201D}, \u{201C}call Grandma tomorrow\u{201D}. You can also ask in Chat or hands-free.")
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                        .padding(.horizontal, 4)

                    if !store.reminders.isEmpty {
                        RemindersCard()
                    }
                }

                VStack(alignment: .leading, spacing: 10) {
                    SectionHeader(title: "Interruptions today")
                    GlassCard {
                        VStack(alignment: .leading, spacing: 6) {
                            Text("\(store.interruptionsToday) of \(AbleStore.maxInterruptionsPerDay)")
                                .font(.system(size: 34, weight: .semibold, design: .rounded))
                                .foregroundStyle(AbleColor.accent)
                                .contentTransition(.numericText())
                            Text("Able is quiet by default and has a daily limit. After that, it delivers quietly to Notification Center, with no sound or banner.")
                                .font(.callout)
                                .foregroundStyle(.secondary)
                                .fixedSize(horizontal: false, vertical: true)
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                    }
                }

                VStack(alignment: .leading, spacing: 10) {
                    SectionHeader(title: "Three levels")
                    GlassCard(padding: 6) {
                        VStack(spacing: 0) {
                            ModelRow(symbol: "tray", title: "Quiet",
                                     detail: "Notification Center only. Things that can wait.")
                                .padding(.horizontal, 14)
                            RowDivider(inset: 56)
                            ModelRow(symbol: "bell", title: "Banner",
                                     detail: "Nudges tied to this moment, and reminders you set.")
                                .padding(.horizontal, 14)
                            RowDivider(inset: 56)
                            ModelRow(symbol: "exclamationmark.circle", title: "Time Sensitive",
                                     detail: "Breaks through a Focus. Only for leaving on time, and only if you allow it.")
                                .padding(.horizontal, 14)
                        }
                    }
                }

                VStack(alignment: .leading, spacing: 10) {
                    SectionHeader(title: "You decide")
                    GlassCard(padding: 6) {
                        VStack(spacing: 0) {
                            toggle("Nudges", "Able suggests something when the moment fits.", isOn: $store.notificationPrefs.nudges)
                            RowDivider(inset: 14)
                            toggle("Time-sensitive alerts", "Getting you out the door on time.", isOn: $store.notificationPrefs.timeSensitive)
                            RowDivider(inset: 14)
                            toggle("Hold during focus", "Notifications wait in Notification Center until the session ends.", isOn: $store.notificationPrefs.holdDuringFocus)
                            RowDivider(inset: 14)
                            toggle("Demo timing", "Prototype only: reminders arrive after about 10 seconds.", isOn: $store.notificationPrefs.demoTiming)
                        }
                    }
                    if store.notificationsAllowed == false {
                        Text("Notifications are off for Able. Turn them on in Settings, Notifications, Able.")
                            .font(.footnote)
                            .foregroundStyle(.red)
                            .padding(.horizontal, 4)
                    }
                }

                VStack(alignment: .leading, spacing: 10) {
                    SectionHeader(title: "Try it")
                    GlassCard {
                        Text("Go to Today and leave Able: lock your phone, or open another app. A few seconds later, Able sends the nudge it would have shown you, and a time-sensitive alert before training. Come back before then, and nothing is sent.")
                            .font(.callout)
                            .fixedSize(horizontal: false, vertical: true)
                    }
                    Text("On iPhone, apps reach you outside the app only through notifications you allow. Able can't draw over other apps. Noticing a long scrolling session would use Screen Time limits that you set up and approve.")
                        .font(.footnote)
                        .foregroundStyle(.tertiary)
                        .padding(.horizontal, 4)
                }
            }
            .padding(.horizontal, AbleSpacing.screen)
            .padding(.top, 8)
            .padding(.bottom, 48)
            .animation(.able, value: store.reminders)
        }
        .scrollDismissesKeyboard(.interactively)
        .background(AbleBackground())
        .navigationTitle("Notifications")
        .navigationBarTitleDisplayMode(.inline)
    }

    private func toggle(_ title: String, _ detail: String, isOn: Binding<Bool>) -> some View {
        Toggle(isOn: isOn) {
            VStack(alignment: .leading, spacing: 2) {
                Text(title)
                Text(detail).font(.footnote).foregroundStyle(.secondary)
                    .fixedSize(horizontal: false, vertical: true)
            }
        }
        .padding(.vertical, 10)
        .padding(.horizontal, 14)
    }

    private func add() {
        var text = draft.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty else { return }
        if ReminderParser().parse(text, now: store.now) == nil { text = "remind me to " + text }
        guard let parsed = ReminderParser().parse(text, now: store.now) else { return }
        let reminder = store.addReminder(parsed)
        store.toast = "Set for \(ReminderParser.clock(store.minutesOfDay(reminder.due)))"
        draft = ""
        isTyping = false
    }
}

/// Upcoming reminders, used on Today and in Notifications.
struct RemindersCard: View {
    @Environment(AbleStore.self) private var store

    var body: some View {
        GlassCard(padding: 6) {
            VStack(spacing: 0) {
                ForEach(Array(store.reminders.enumerated()), id: \.element.id) { index, reminder in
                    if index > 0 { RowDivider(inset: 56) }
                    HStack(spacing: 14) {
                        Image(systemName: "bell")
                            .font(.body.weight(.medium))
                            .foregroundStyle(.secondary)
                            .frame(width: 28)
                        VStack(alignment: .leading, spacing: 2) {
                            Text(reminder.text)
                            Text(reminder.label.prefix(1).uppercased() + reminder.label.dropFirst())
                                .font(.footnote).foregroundStyle(.secondary)
                        }
                        Spacer(minLength: 8)
                        Button {
                            withAnimation(.able) { store.cancelReminder(reminder.id) }
                        } label: {
                            Image(systemName: "xmark")
                                .font(.footnote.weight(.semibold))
                                .foregroundStyle(.secondary)
                                .frame(width: 32, height: 32)
                        }
                        .buttonStyle(.plain)
                        .accessibilityLabel("Delete reminder")
                    }
                    .padding(.vertical, 10)
                    .padding(.horizontal, 14)
                    .transition(.ableBlur)
                }
            }
        }
    }
}
