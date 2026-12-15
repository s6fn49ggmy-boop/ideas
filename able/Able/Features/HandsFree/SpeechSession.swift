import AVFoundation
import Observation
import Speech

/// Listens, hears the end of a sentence, hands it off, speaks the reply,
/// then listens again. Recognition runs on device where supported.
@MainActor
@Observable
final class SpeechSession: NSObject {
    enum Phase: Equatable {
        case idle
        case requestingPermission
        case listening
        case thinking
        case speaking
        case unavailable(String)
    }

    private(set) var phase: Phase = .idle
    private(set) var transcript = ""
    private(set) var level: Double = 0

    /// Called with each finished utterance. Returns what Able should say,
    /// and whether to stop listening afterwards.
    @ObservationIgnored var onUtterance: ((String) async -> VoiceReply)?
    @ObservationIgnored var onFinished: (() -> Void)?

    @ObservationIgnored private let recognizer = SFSpeechRecognizer(locale: Locale(identifier: "en-GB")) ?? SFSpeechRecognizer()
    @ObservationIgnored private let audioEngine = AVAudioEngine()
    @ObservationIgnored private var request: SFSpeechAudioBufferRecognitionRequest?
    @ObservationIgnored private var task: SFSpeechRecognitionTask?
    @ObservationIgnored private let synthesizer = AVSpeechSynthesizer()
    @ObservationIgnored private var silenceTimer: Task<Void, Never>?
    @ObservationIgnored private var endAfterSpeaking = false
    @ObservationIgnored private var lastReply: String = ""
    /// Only true once the microphone and recognizer have actually started.
    @ObservationIgnored private var micReady = false

    override init() {
        super.init()
        synthesizer.delegate = self
    }

    // MARK: Lifecycle

    func start() async {
        phase = .requestingPermission
        let speechOK = await withCheckedContinuation { (cont: CheckedContinuation<Bool, Never>) in
            SFSpeechRecognizer.requestAuthorization { status in cont.resume(returning: status == .authorized) }
        }
        guard speechOK else {
            phase = .unavailable("Speech recognition is off for Able. You can turn it on in Settings › Privacy & Security › Speech Recognition.")
            return
        }
        guard await AVAudioApplication.requestRecordPermission() else {
            phase = .unavailable("Able doesn't have microphone access. You can allow it in Settings › Privacy & Security › Microphone.")
            return
        }
        guard let recognizer, recognizer.isAvailable else {
            phase = .unavailable("Speech recognition isn't available right now.")
            return
        }
        do {
            let session = AVAudioSession.sharedInstance()
            try session.setCategory(.playAndRecord, mode: .default, options: [.defaultToSpeaker, .duckOthers, .allowBluetoothA2DP])
            try session.setActive(true, options: .notifyOthersOnDeactivation)
            try beginListening()
            micReady = true
        } catch {
            phase = .unavailable("The microphone couldn't start. \(error.localizedDescription)")
        }
    }

    func stop() {
        micReady = false
        silenceTimer?.cancel()
        stopListening()
        synthesizer.stopSpeaking(at: .immediate)
        try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
        phase = .idle
    }

    /// For typed or tapped input (and when the microphone isn't available).
    func submit(_ text: String) {
        transcript = text
        Task { await finish(utterance: text) }
    }

    // MARK: Listening

    private func beginListening() throws {
        stopListening()
        transcript = ""
        let request = SFSpeechAudioBufferRecognitionRequest()
        request.shouldReportPartialResults = true
        if recognizer?.supportsOnDeviceRecognition == true { request.requiresOnDeviceRecognition = true }
        request.taskHint = .dictation
        self.request = request

        let input = audioEngine.inputNode
        let format = input.outputFormat(forBus: 0)
        input.removeTap(onBus: 0)
        input.installTap(onBus: 0, bufferSize: 1024, format: format,
                         block: Self.makeTap(request: request) { [weak self] level in
                             Task { @MainActor in self?.level = level }
                         })
        audioEngine.prepare()
        try audioEngine.start()

        task = recognizer?.recognitionTask(with: request, resultHandler: Self.makeResultHandler { [weak self] text, isFinal, failed in
            Task { @MainActor in
                guard let self, self.phase == .listening else { return }
                if let text, !text.isEmpty {
                    self.transcript = text
                    self.armSilenceTimer()
                }
                if isFinal || (failed && !self.transcript.isEmpty) {
                    await self.finish(utterance: self.transcript)
                }
            }
        })
        phase = .listening
    }

    private func stopListening() {
        if audioEngine.isRunning {
            audioEngine.stop()
            audioEngine.inputNode.removeTap(onBus: 0)
        }
        request?.endAudio()
        task?.cancel()
        request = nil
        task = nil
        level = 0
    }

    /// The sentence is over when nothing new has been heard for a moment.
    private func armSilenceTimer() {
        silenceTimer?.cancel()
        silenceTimer = Task { [weak self] in
            try? await Task.sleep(for: .milliseconds(1300))
            guard !Task.isCancelled, let self, self.phase == .listening else { return }
            await self.finish(utterance: self.transcript)
        }
    }

    private func finish(utterance: String) async {
        let text = utterance.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty, phase != .thinking, phase != .speaking else { return }
        silenceTimer?.cancel()
        stopListening()
        phase = .thinking
        let reply = await onUtterance?(text) ?? VoiceReply(text: "")
        lastReply = reply.text
        endAfterSpeaking = reply.endsSession
        speak(reply.text)
    }

    // MARK: Speaking

    private(set) var spoken: String = ""

    private func speak(_ text: String) {
        spoken = text
        guard !text.isEmpty else { afterSpeaking(); return }
        phase = .speaking
        let utterance = AVSpeechUtterance(string: text)
        utterance.voice = AVSpeechSynthesisVoice(language: "en-GB")
        utterance.rate = AVSpeechUtteranceDefaultSpeechRate * 1.02
        utterance.pitchMultiplier = 0.98
        utterance.postUtteranceDelay = 0.1
        synthesizer.speak(utterance)
    }

    fileprivate func afterSpeaking() {
        if endAfterSpeaking {
            stop()
            onFinished?()
            return
        }
        guard micReady else { phase = .idle; return }
        do { try beginListening() } catch { phase = .unavailable("The microphone stopped.") }
    }

    // Built outside the main actor: these run on audio / recognition threads.
    private nonisolated static func makeTap(request: SFSpeechAudioBufferRecognitionRequest,
                                            onLevel: @escaping @Sendable (Double) -> Void) -> AVAudioNodeTapBlock {
        { buffer, _ in
            request.append(buffer)
            onLevel(rms(buffer))
        }
    }

    private nonisolated static func makeResultHandler(_ handle: @escaping @Sendable (String?, Bool, Bool) -> Void)
        -> (SFSpeechRecognitionResult?, Error?) -> Void {
        { result, error in
            handle(result?.bestTranscription.formattedString, result?.isFinal ?? false, error != nil)
        }
    }

    private nonisolated static func rms(_ buffer: AVAudioPCMBuffer) -> Double {
        guard let data = buffer.floatChannelData?[0], buffer.frameLength > 0 else { return 0 }
        var sum: Float = 0
        for i in 0..<Int(buffer.frameLength) { sum += data[i] * data[i] }
        let rms = sqrt(sum / Float(buffer.frameLength))
        return Double(min(1, rms * 12))
    }
}

extension SpeechSession: AVSpeechSynthesizerDelegate {
    nonisolated func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didFinish utterance: AVSpeechUtterance) {
        Task { @MainActor in self.afterSpeaking() }
    }
}
