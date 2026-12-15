# Able: iPhone prototype

**A personal AI that learns how you live.**
It doesn't demand your attention. It understands when to stay quiet.
And when it has something worth saying, it appears.

This is the first working prototype: a native SwiftUI app for iOS 26 that
demonstrates the Able experience using simulated behavioural data for a
fictional user (Tom). There is no backend, no account and no real phone
monitoring.

## Run it

**Simulator:** open `able/Able.xcodeproj` in Xcode 26 or later, pick an
iPhone simulator, and press Run.

**Your own iPhone** (iOS 26, a Mac with Xcode 26, and a free Apple ID):

1. On the iPhone, turn on Settings › Privacy & Security › **Developer Mode**
   and restart when asked.
2. In Xcode: Settings › Accounts › **+** › sign in with your Apple ID.
3. Click the blue **Able** project at the top of the file list. Under
   *Build Settings*, search for `ABLE_BUNDLE_ID` and change
   `com.example.able` to something unique, like `com.yourname.able`.
   The Control Center extension picks it up automatically.
4. For **both** targets, *Able* and *AbleControls*: open *Signing &
   Capabilities* and choose your Personal Team.
5. Plug in the iPhone, choose it as the run destination, and press Run.
6. The first time, the iPhone will refuse to open the app. Go to Settings ›
   General › **VPN & Device Management**, tap your Apple ID, then **Trust**.

With a free Apple ID the app stops opening after 7 days. Press Run again to
reinstall it.

No packages, no configuration. Every file under `Able/` is part of the
target automatically (synchronized folder groups).

## The demo, in two minutes

1. **Launch.** A point of light, then the name, then Today.
2. **Today.** *Here's what matters right now.* One focus suggestion grounded in
   the moment ("You've got 52 minutes before training…"), training, a project
   to pick up, one thing Able noticed, and three progress numbers.
3. **Insights.** *What I'm learning about you.* Every claim is labelled
   **Observed**, **Pattern** or **Hypothesis**, and tapping **Why?** shows the
   evidence.
4. **Chat.** Tap *What have you learned about me?* The answer is composed
   from the personal model, with what it was based on.
5. **Back to Today.** About a second later Able speaks up: *You've been
   scrolling for a while.* Tap it and it expands into a full thought with a reason.
6. **Start Focus.** The orb travels from the nudge into the centre of a
   focus session and becomes the interface. Minimise it to a pill, or end it.

Tap the orb in any screen header to open Able directly.

## Hands-free and Control Center

- **Control Center.** The `AbleControls` extension adds two controls: **Talk to
  Able** (opens Able already listening) and **Focus with Able**. To add them,
  swipe down from the top right, tap **+**, then **Add a Control**, and choose Able.
- **Siri.** "Hey Siri, talk to Able" or "Focus with Able". These are App
  Shortcuts, so they also show up in Shortcuts and can go on the Action button.
- **Hands-free mode.** Speak and Able answers out loud. Recognition runs on
  device where supported. It understands things like "What's next?" (then
  "yes" to accept), "Start a 25-minute focus", "End focus", "Pause Able",
  "Open insights", "Thanks", and any question about yourself.

An honest limit: iOS doesn't let third-party apps operate other apps or
change system settings, so Able only acts on its own things. For full
hands-free control of the phone, iOS has Voice Control (Settings ›
Accessibility), and the app says so.

## Notifications, interruptions and reminders

Outside the app, Able reaches you the only way an iPhone app can: ordinary
notifications that you allow.

- **When you leave Able**, it decides whether anything is worth interrupting
  you for. If the current moment calls for a nudge, it sends that as a
  notification after a few seconds, with **Start focus**, **Remind me in 15
  minutes** and **Not now** buttons. Before training it also sends a
  **Time Sensitive** "time to get ready" alert. Come back before then, and
  nothing is sent. To try it, open Today, then lock the phone or switch apps.
- **Three levels.** Quiet (Notification Center only), Banner, and Time
  Sensitive (breaks through a Focus, only for leaving on time). There's a
  limit of three interruptions a day; after that, Able delivers quietly.
- **Reminders.** Say or type them the way you'd say them: "Remind me to email
  the suppliers at 7pm", "remind me to stretch in 10 minutes", "call Grandma
  tomorrow". They work in Chat, hands-free, in You → Reminders and
  interruptions, and from a nudge ("Remind me in 30 minutes"). Parsing is
  local and deterministic.
- **Focus stays focused.** Notifications that arrive during a focus session
  wait in Notification Center. Time-sensitive alerts still come through.
- **Demo timing** (on by default) delivers reminders after about 10 seconds,
  so you can see them without waiting. Turn it off in You → Reminders and
  interruptions to use real times.

### Stepping in on apps like TikTok (Screen Time)

You → Apps Able watches. Pick the apps where you lose time in Apple's own
Screen Time picker, choose a limit (10 to 45 minutes) and how Able steps in:

- **Pause the app**: once you've used the apps for your limit, an Able screen
  covers the app: "You've been on TikTok for 20 minutes. Basketball is at
  18:30. Still time for 45 minutes on Able first." with **Start 45-minute
  focus**, **5 more minutes** and **Close app**. Start focus sends a
  notification that opens Able straight into the session.
- **Notification**: a banner on top of the app, with the same choices.

How it works, using Apple's Screen Time APIs: `AbleMonitor` (a DeviceActivity
monitor) is woken when the limit is reached, `AbleShield` draws the Able
screen over the app, and `AbleShieldAction` handles its buttons. They share
settings with the app through an App Group. Able only holds opaque tokens
for the apps you chose: it can't see which apps they are or anything inside
them, only that your limit was reached.

**This needs a paid Apple Developer account.** Screen Time access needs
Apple's Family Controls capability, which free accounts can't sign. It's
off by default, so the app still installs with a free account (the screen
explains that access isn't available). To turn it on:

1. In Xcode, select the project, then the **Able** target's Build Settings,
   and set `ABLE_SCREEN_TIME` to `YES`. This signs the app and the three
   extensions with `Entitlements/ScreenTime.entitlements`: Family Controls,
   plus an App Group `group.<your bundle id>`.
2. Make sure your team is set for all five targets, then build to your
   iPhone. The simulator can't show Screen Time shields.
3. To publish on the App Store, you also need to request the Family Controls
   (Distribution) entitlement from Apple.

The web demo shows the same flow with a simulated app.

Honest limits: Able can't draw over other apps (the Screen Time shield is
Apple's own screen, which Able only fills in), and it doesn't know what
you're doing in other apps. Time-sensitive alerts need
the Time Sensitive Notifications capability to break through a Focus; without
it, iOS delivers them as normal notifications.

### Prototype controls (You → Prototype)

- **Simulated moment** switches between five moments in Tom's day: scrolling
  before training, just out of school, a free hour, a free evening, watching
  a video. Everything downstream is recomputed: what Today shows, whether Able
  speaks, and what it says.
- **Presence modes** demonstrates Media → Ambient → Nudge → Expanded on a
  simulated phone. It's clearly labelled as prototype behaviour: iOS doesn't let
  apps draw over other apps, so a shipping version would map these states onto
  notifications, Live Activities and widgets the user enables.

## Architecture

```
Able/
  App/                 Entry point, root view (tabs + Able's floating layer), intro, Siri phrases
  Core/
    Models/            UserProfile, Goal, Routine, Project, ActivityEvent,
                       ActivitySummary, BehaviourPattern, Insight, Memory,
                       ProactiveSuggestion, DailySummary, WeeklySummary,
                       ContextState, UserContext, AIResponse, PrivacySettings
    Services/          Protocols + pipeline:
                         ActivityService, PersonalModelService, AIService
                         PrivacyFilter → ActivityAggregator → ContextEngine
                         BriefingComposer, MockAIService
    State/             AbleStore: the single @Observable source of truth
  Features/            Today, Insights, Chat, You, HandsFree, Presence (demo)
  Components/          AbleOrb, GlassCard, InsightCard, ContextCard,
                       ProactiveNudge, FocusSession
  Data/MockData/       Tom's personal model, demo scenarios, mock services
  DesignSystem/        Colours, typography, materials, motion
Shared/                App Intents used by both the app and the extension
AbleControls/          Control Center extension (WidgetKit controls)
```

The pipeline is shaped like the eventual product:

```
Phone activity (ActivityService)
  ↓  PrivacyFilter        drops anything the user hasn't allowed; everything if paused
  ↓  ActivityAggregator   "TikTok 19:02, 19:09, 19:14" → "31 min of short-form video this evening"
  ↓  UserContext          profile, patterns, memories, summaries; no raw events
  ↓  AIService            reasoning (MockAIService now, a real model later)
  ↓  ContextEngine        decides whether Able should be visible at all
  ↓  UI
```

Raw events never reach the reasoning layer. To replace the mocks, implement
`ActivityService`, `PersonalModelService` and `AIService` and pass them to
`AbleStore(modelService:aiService:activityServiceFactory:)`. Nothing in the
views refers to Tom.

## Design notes

- **Native first.** System typography, the iOS 26 tab bar, and Liquid Glass
  (`glassEffect`, `.glass` / `.glassProminent` buttons) for things that float:
  the nudge, the orb surface, the chat composer, controls. Content sits on
  quieter translucent cards.
- **Colour belongs to Able.** The interface is greyscale; blue and violet
  appear around the orb and Able's own actions.
- **The orb** is drawn entirely in SwiftUI (no assets): layered gradients,
  two drifting lights, a specular highlight and a rim. Its states (idle,
  thinking, insight, nudge, listening, active, paused) are continuous
  parameters interpolated through `Animatable`, so changes blend like light
  rather than cut. It respects Reduce Motion.
- **Honesty.** Insights carry their evidence level and sources. Hypotheses
  are visibly provisional (dashed outline) and can be dismissed. Chat says
  when it doesn't know.
- **Privacy is a feature.** Pause, per-source switches, "What Able actually
  sees" (aggregates vs raw event count), memory correction and deletion, and
  deleting the whole personal model.

## Checking the logic without a Mac

`Core/` and `Data/` are Foundation-only, so they compile on Linux. That's how
the pipeline, mock AI and every scenario were exercised while building this.
The CI workflow `.github/workflows/able-ios.yml` builds the full app with
`xcodebuild` on a macOS runner.
