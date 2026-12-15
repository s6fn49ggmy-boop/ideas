import SwiftUI

/// Everything Able remembers, grouped by kind. Swipe to forget or correct.
struct MemoryView: View {
    @Environment(AbleStore.self) private var store
    @State private var editing: Memory?

    var body: some View {
        List {
            Section {
                Text("Able uses these to understand what matters to you. If something's wrong, correct it, because your corrections always outrank Able's guesses.")
                    .font(.footnote)
                    .foregroundStyle(.secondary)
                    .listRowBackground(Color.clear)
                    .listRowInsets(EdgeInsets(top: 0, leading: 4, bottom: 0, trailing: 4))
            }

            ForEach(Memory.Kind.allCases, id: \.self) { kind in
                let items = store.memories.filter { $0.kind == kind }
                if !items.isEmpty {
                    Section(kind.label) {
                        ForEach(items) { memory in
                            MemoryRow(memory: memory)
                                .swipeActions(edge: .trailing, allowsFullSwipe: true) {
                                    Button(role: .destructive) {
                                        withAnimation { store.deleteMemory(memory.id) }
                                    } label: {
                                        Label("Forget", systemImage: "trash")
                                    }
                                    Button {
                                        editing = memory
                                    } label: {
                                        Label("Correct", systemImage: "pencil")
                                    }
                                    .tint(AbleColor.accent)
                                }
                                .contextMenu {
                                    Button { editing = memory } label: { Label("Correct", systemImage: "pencil") }
                                    Button(role: .destructive) { store.deleteMemory(memory.id) } label: { Label("Forget", systemImage: "trash") }
                                }
                        }
                    }
                }
            }
        }
        .overlay {
            if store.memories.isEmpty {
                ContentUnavailableView("Nothing remembered",
                                       systemImage: "brain",
                                       description: Text("Able hasn't kept any memories. It will only remember what you allow."))
            }
        }
        .navigationTitle("Memory")
        .navigationBarTitleDisplayMode(.inline)
        .sheet(item: $editing) { memory in
            CorrectMemorySheet(memory: memory) { text in
                store.correctMemory(memory.id, text: text)
            }
            .presentationDetents([.medium])
        }
    }
}

private struct MemoryRow: View {
    var memory: Memory

    var body: some View {
        VStack(alignment: .leading, spacing: 5) {
            Text(memory.text)
                .font(.body)
                .fixedSize(horizontal: false, vertical: true)
            HStack(spacing: 6) {
                Text(memory.source)
                Text("·")
                Text(memory.createdAt.formatted(.relative(presentation: .named)))
                if memory.correctedByUser {
                    Text("·")
                    Label("Corrected by you", systemImage: "checkmark")
                        .labelStyle(.titleAndIcon)
                        .foregroundStyle(AbleColor.accent)
                }
            }
            .font(.caption)
            .foregroundStyle(.secondary)
            .lineLimit(1)
            .minimumScaleFactor(0.85)
        }
        .padding(.vertical, 4)
        .accessibilityElement(children: .combine)
        .accessibilityHint("Swipe left to correct or forget")
    }
}

private struct CorrectMemorySheet: View {
    var memory: Memory
    var onSave: (String) -> Void

    @Environment(\.dismiss) private var dismiss
    @State private var text: String = ""
    @FocusState private var focused: Bool

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    TextField("Memory", text: $text, axis: .vertical)
                        .lineLimit(2...6)
                        .focused($focused)
                } footer: {
                    Text("Learned from: \(memory.source). Able will use your version from now on.")
                }
            }
            .navigationTitle("Correct memory")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save") {
                        onSave(text.trimmingCharacters(in: .whitespacesAndNewlines))
                        dismiss()
                    }
                    .disabled(text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || text == memory.text)
                }
            }
            .onAppear {
                text = memory.text
                focused = true
            }
        }
    }
}
