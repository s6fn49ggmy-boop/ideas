import SwiftUI

/// Four native tabs underneath; Able's own layer floats above them.
/// Everything Able does proactively (nudges, the expanded surface, focus)
/// lives in that layer, so it can appear over any screen and travel between states.
struct RootView: View {
    @Environment(AbleStore.self) private var store
    @Namespace private var orbNamespace
    @Environment(\.scenePhase) private var scenePhase

    var body: some View {
        @Bindable var store = store

        ZStack(alignment: .top) {
            TabView(selection: $store.selectedTab) {
                Tab("Today", systemImage: "sun.max", value: AppTab.today) {
                    TodayView()
                }
                Tab("Insights", systemImage: "point.3.connected.trianglepath.dotted", value: AppTab.insights) {
                    InsightsView()
                }
                Tab("Chat", systemImage: "bubble.left", value: AppTab.chat) {
                    ChatView()
                }
                Tab("You", systemImage: "person.crop.circle", value: AppTab.you) {
                    YouView()
                }
            }
            .tabBarMinimizeBehavior(.onScrollDown)

            ableLayer

            if store.isIntroVisible {
                LaunchIntroView {
                    withAnimation(.easeInOut(duration: 0.7)) { store.isIntroVisible = false }
                }
                .transition(.ableBlur)
                .zIndex(10)
            }
        }
        .environment(\.orbNamespace, orbNamespace)
        .sheet(item: $store.presentedProject) { project in
            ProjectSheet(project: project)
                .presentationDetents([.medium, .large])
                .presentationDragIndicator(.visible)
        }
        .task {
            store.notificationService = LocalNotificationService.shared
            NotificationRouter.shouldHold = { store.shouldHoldNotification(timeSensitive: $0) }
            await store.load()
            #if DEBUG
            await store.applyLaunchOptions()
            #endif
            // Control Center buttons and Siri phrases arrive here.
            AbleIntentInbox.handler = { request in
                withAnimation(.ableSurface) {
                    switch request {
                    case .handsFree: store.handle(.handsFree)
                    case .focus(let minutes): store.handle(.focus(minutes: minutes))
                    }
                }
            }
            // Taps on Able's notifications, including ones that launched the app.
            NotificationRouter.handler = { response in
                withAnimation(.ableSurface) { store.handle(response) }
            }
        }
        .onChange(of: store.briefing) { _, _ in
            ScreenTimeController.shared.update(store.limitContext)
        }
        .onChange(of: scenePhase) { _, phase in
            switch phase {
            case .background: store.appDidEnterBackground()
            case .active: store.appDidBecomeActive()
            default: break
            }
        }
        .animation(.ableSurface, value: store.isNudgeVisible)
        .animation(.ableSurface, value: store.isSurfaceOpen)
        .animation(.ableSurface, value: store.focus)
        .animation(.ableSurface, value: store.isFocusMinimized)
        .animation(.ableSurface, value: store.isHandsFreeOpen)
        .animation(.able, value: store.completedFocus)
        .animation(.able, value: store.toast)
        .onChange(of: store.toast) { _, toast in
            guard toast != nil else { return }
            Task {
                try? await Task.sleep(for: .seconds(1.8))
                store.toast = nil
            }
        }
    }

    @ViewBuilder
    private var ableLayer: some View {
        @Bindable var store = store

        // Nudge
        if store.isNudgeVisible, let suggestion = store.suggestion, store.focus == nil {
            ProactiveNudge(suggestion: suggestion,
                           isExpanded: $store.isNudgeExpanded,
                           onAction: { action in withAnimation(.ableSurface) { store.perform(action) } },
                           onDismiss: { withAnimation(.ableSurface) { store.dismissNudge() } },
                           onRemindLater: { withAnimation(.ableSurface) { store.remindLaterFromNudge() } })
                .padding(.horizontal, 12)
                .padding(.top, 6)
                .transition(.ableDrop)
                .zIndex(2)
        }

        // Orb tapped
        if store.isSurfaceOpen {
            AbleSurfaceView()
                .zIndex(3)
        }

        // Focus
        if let focus = store.focus {
            if store.isFocusMinimized {
                FocusPill(session: focus) {
                    withAnimation(.ableSurface) { store.isFocusMinimized = false }
                }
                .padding(.top, 6)
                .transition(.ableDrop)
                .zIndex(4)
            } else {
                FocusSessionView(session: focus,
                                 onMinimize: { withAnimation(.ableSurface) { store.isFocusMinimized = true } },
                                 onEnd: { withAnimation(.ableSurface) { store.endFocus() } })
                    .transition(.opacity)
                    .zIndex(5)
            }
        }

        // Hands-free
        if store.isHandsFreeOpen {
            HandsFreeView(startsListening: !Self.micDisabledAtLaunch)
                .transition(.opacity)
                .zIndex(5.5)
        }

        if let result = store.completedFocus {
            ZStack {
                Color.black.opacity(0.25).ignoresSafeArea()
                    .onTapGesture { store.completedFocus = nil }
                FocusCompleteCard(result: result) { store.completedFocus = nil }
            }
            .transition(.ableBlur)
            .zIndex(6)
        }

        if let toast = store.toast {
            VStack {
                Spacer()
                ToastView(text: toast)
                    .padding(.bottom, 110)
            }
            .transition(.ableBlur)
            .allowsHitTesting(false)
            .zIndex(7)
        }
    }
}

extension RootView {
    /// Debug screenshots open hands-free without a permission prompt.
    static var micDisabledAtLaunch: Bool {
        #if DEBUG
        ProcessInfo.processInfo.arguments.contains("-noMic")
        #else
        false
        #endif
    }
}

/// The orb's state anywhere in the app, derived from what Able is doing.
extension AbleStore {
    var headerOrbState: OrbState {
        if isPaused { return .paused }
        if isThinking { return .thinking }
        if presence.level == .nudge && !isNudgeVisible { return .insight }
        return .idle
    }

    func openSurface() {
        withAnimation(.ableSurface) {
            isNudgeVisible = false
            isSurfaceOpen = true
            isHandsFreeOpen = false
        }
    }
}
