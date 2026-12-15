import SwiftUI

/// Not the main way to use Able: the place to ask it about yourself.
struct ChatView: View {
    @Environment(AbleStore.self) private var store
    @State private var draft = ""
    @FocusState private var inputFocused: Bool

    var body: some View {
        NavigationStack {
            ScrollViewReader { proxy in
                ScrollView {
                    VStack(alignment: .leading, spacing: 26) {
                        if store.chat.isEmpty {
                            EmptyChat(prompts: store.suggestedPrompts, send: send)
                                .transition(.ableBlur)
                        } else {
                            ForEach(store.chat) { message in
                                MessageView(message: message,
                                            isLast: message.id == store.chat.last?.id,
                                            send: send,
                                            perform: { action in withAnimation(.ableSurface) { store.perform(action) } })
                                    .id(message.id)
                                    .transition(.ableBlur)
                            }
                            if store.isThinking {
                                ThinkingRow().id("thinking").transition(.ableBlur)
                            }
                        }
                        Color.clear.frame(height: 1).id("bottom")
                    }
                    .padding(.horizontal, AbleSpacing.screen)
                    .padding(.top, 8)
                    .padding(.bottom, 16)
                    .animation(.able, value: store.chat.count)
                    .animation(.able, value: store.isThinking)
                }
                .scrollDismissesKeyboard(.interactively)
                .onChange(of: store.chat.last?.text) { _, _ in
                    proxy.scrollTo("bottom", anchor: .bottom)
                }
                .onChange(of: store.isThinking) { _, _ in
                    withAnimation(.able) { proxy.scrollTo("bottom", anchor: .bottom) }
                }
            }
            .background(AbleBackground())
            .safeAreaInset(edge: .bottom) { composer }
            .navigationTitle("Able")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                if !store.chat.isEmpty {
                    ToolbarItem(placement: .topBarTrailing) {
                        Button {
                            withAnimation(.able) { store.clearChat() }
                        } label: {
                            Image(systemName: "square.and.pencil")
                        }
                        .accessibilityLabel("New conversation")
                    }
                }
            }
        }
    }

    private var composer: some View {
        HStack(alignment: .bottom, spacing: 10) {
            TextField("Ask about yourself", text: $draft, axis: .vertical)
                .lineLimit(1...5)
                .focused($inputFocused)
                .submitLabel(.send)
                .onSubmit { send(draft) }
                .padding(.horizontal, 18)
                .padding(.vertical, 13)
                .glassEffect(.regular.interactive(), in: .rect(cornerRadius: 24, style: .continuous))

            Button {
                send(draft)
            } label: {
                Image(systemName: "arrow.up")
                    .font(.body.weight(.semibold))
                    .frame(width: 26, height: 26)
            }
            .buttonStyle(.glassProminent)
            .buttonBorderShape(.circle)
            .tint(AbleColor.accent)
            .controlSize(.large)
            .disabled(draft.trimmingCharacters(in: .whitespaces).isEmpty || store.isThinking)
            .accessibilityLabel("Send")
        }
        .padding(.horizontal, 14)
        .padding(.bottom, 8)
    }

    private func send(_ text: String) {
        let question = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !question.isEmpty else { return }
        draft = ""
        Task { await store.ask(question) }
    }
}

private struct EmptyChat: View {
    var prompts: [String]
    var send: (String) -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 28) {
            VStack(alignment: .leading, spacing: 14) {
                AbleOrb(state: .idle).frame(width: 52, height: 52)
                Text("Ask me about you.")
                    .font(.ableDisplay)
                Text("I answer from what I've learned, and I'll tell you when I don't know.")
                    .font(.callout)
                    .foregroundStyle(.secondary)
                    .fixedSize(horizontal: false, vertical: true)
            }
            .padding(.top, 24)

            VStack(alignment: .leading, spacing: 10) {
                ForEach(prompts, id: \.self) { prompt in
                    Button {
                        send(prompt)
                    } label: {
                        HStack {
                            Text(prompt)
                                .font(.callout)
                                .foregroundStyle(.primary)
                                .multilineTextAlignment(.leading)
                            Spacer(minLength: 8)
                            Image(systemName: "arrow.up.right")
                                .font(.caption.weight(.semibold))
                                .foregroundStyle(.tertiary)
                        }
                        .padding(.horizontal, 16)
                        .padding(.vertical, 14)
                        .ableSurface(cornerRadius: 18)
                    }
                    .buttonStyle(PressableStyle())
                }
            }
        }
    }
}

private struct MessageView: View {
    var message: ChatMessage
    var isLast: Bool
    var send: (String) -> Void
    var perform: (SuggestionAction) -> Void

    var body: some View {
        switch message.role {
        case .user:
            HStack {
                Spacer(minLength: 56)
                Text(message.text)
                    .font(.body)
                    .padding(.horizontal, 16)
                    .padding(.vertical, 11)
                    .background(RoundedRectangle(cornerRadius: 20, style: .continuous).fill(AbleColor.faint))
                    .overlay(RoundedRectangle(cornerRadius: 20, style: .continuous).strokeBorder(AbleColor.hairline, lineWidth: 0.5))
            }
        case .able:
            HStack(alignment: .top, spacing: 12) {
                AbleOrb(state: message.isStreaming ? .thinking : .idle)
                    .frame(width: 22, height: 22)
                    .padding(.top, 1)
                VStack(alignment: .leading, spacing: 14) {
                    Text(message.text)
                        .font(.body)
                        .lineSpacing(3)
                        .fixedSize(horizontal: false, vertical: true)
                        .textSelection(.enabled)

                    if !message.isStreaming {
                        if !message.basedOn.isEmpty {
                            Label("Based on " + message.basedOn.joined(separator: " · "), systemImage: "checkmark.seal")
                                .font(.caption)
                                .foregroundStyle(.tertiary)
                                .transition(.ableBlur)
                        }
                        if let action = message.action, isLast {
                            Button(action.buttonTitle + (actionSuffix(action))) { perform(action) }
                                .font(.subheadline.weight(.semibold))
                                .buttonStyle(.glassProminent)
                                .tint(AbleColor.accent)
                                .transition(.ableBlur)
                        }
                        if isLast && !message.followUps.isEmpty {
                            FlowLayout(spacing: 8) {
                                ForEach(message.followUps, id: \.self) { followUp in
                                    Button(followUp) { send(followUp) }
                                        .font(.footnote)
                                        .buttonStyle(.glass)
                                }
                            }
                            .transition(.ableBlur)
                        }
                    }
                }
                .animation(.able, value: message.isStreaming)
            }
        }
    }

    private func actionSuffix(_ action: SuggestionAction) -> String {
        if case .startFocus(let minutes, _) = action { return " · \(minutes) min" }
        return ""
    }
}

private struct ThinkingRow: View {
    var body: some View {
        HStack(spacing: 12) {
            AbleOrb(state: .thinking).frame(width: 22, height: 22)
            Text("Looking at what I know")
                .font(.callout)
                .foregroundStyle(.secondary)
                .phaseAnimator([0.45, 1]) { content, phase in
                    content.opacity(phase)
                } animation: { _ in .easeInOut(duration: 0.9) }
        }
    }
}
