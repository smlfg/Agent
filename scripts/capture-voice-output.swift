// macOS 13+. Record only the system-output audio of the isolated benchmark browser.
// No microphone input and no screen-frame output are registered.
import AVFoundation
import CoreGraphics
import Foundation
import ScreenCaptureKit

enum CaptureError: Error { case arguments, permission, missingBrowser, missingDisplay, missingAudio }

final class Output: NSObject, SCStreamOutput, @unchecked Sendable {
    let path: URL
    var file: AVAudioFile?
    var failure: Error?
    init(_ path: URL) { self.path = path }
    func stream(_ stream: SCStream, didOutputSampleBuffer sample: CMSampleBuffer, of type: SCStreamOutputType) {
        guard failure == nil, type == .audio, sample.isValid,
              let desc = sample.formatDescription else { return }
        let format = AVAudioFormat(cmAudioFormatDescription: desc)
        guard let buffer = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: AVAudioFrameCount(sample.numSamples)) else { return }
        buffer.frameLength = buffer.frameCapacity
        guard CMSampleBufferCopyPCMDataIntoAudioBufferList(sample, at: 0, frameCount: Int32(buffer.frameLength),
                    into: buffer.mutableAudioBufferList) == noErr else { return }
        do {
            if file == nil {
                let settings: [String: Any] = [AVFormatIDKey:kAudioFormatLinearPCM,
                    AVSampleRateKey:format.sampleRate, AVNumberOfChannelsKey:format.channelCount,
                    AVLinearPCMBitDepthKey:16, AVLinearPCMIsFloatKey:false,
                    AVLinearPCMIsBigEndianKey:false, AVLinearPCMIsNonInterleaved:false]
                file = try AVAudioFile(forWriting:path, settings:settings,
                                       commonFormat:format.commonFormat, interleaved:format.isInterleaved)
            }
            try file?.write(from:buffer)
        } catch { failure = error }
    }
}

@main struct CaptureVoiceOutput {
    static func main() async throws {
        guard CommandLine.arguments.count == 3, let pid = Int32(CommandLine.arguments[1]) else { throw CaptureError.arguments }
        guard CGPreflightScreenCaptureAccess() else { throw CaptureError.permission }
        let content = try await SCShareableContent.excludingDesktopWindows(true, onScreenWindowsOnly:false)
        guard let app = content.applications.first(where: { $0.processID == pid }) else { throw CaptureError.missingBrowser }
        guard let display = content.displays.first else { throw CaptureError.missingDisplay }
        let config = SCStreamConfiguration()
        config.capturesAudio = true
        config.sampleRate = 48000
        config.channelCount = 1
        config.width = 2
        config.height = 2
        config.minimumFrameInterval = CMTime(value:1,timescale:1)
        let filter = SCContentFilter(display:display, including:[app], exceptingWindows:[])
        let stream = SCStream(filter:filter, configuration:config, delegate:nil)
        let output = Output(URL(fileURLWithPath:CommandLine.arguments[2]))
        let queue = DispatchQueue(label:"agentfaehig.audio-reference")
        try stream.addStreamOutput(output,type:.audio,sampleHandlerQueue:queue)
        try await stream.startCapture()
        print("READY"); fflush(stdout)
        _ = await Task.detached { readLine() }.value
        try await stream.stopCapture()
        try queue.sync {
            if let error = output.failure { throw error }
            guard output.file != nil else { throw CaptureError.missingAudio }
            output.file = nil
        }
    }
}
