# English voice — implementation and measurements

Stand: 01.12.2026. Branch `codex/english-voice-latency`, based on `spatial_depth_embodiment` at `1ee5ff2`. The separate spatial worktree has uncommitted changes that still need reconciliation.

## Implementation

- A waits for the full MiniMax answer. B starts after the first stable sentence. C starts after ten complete words, then groups 10–20 words with punctuation boundaries when available. Any final short tail is flushed.
- A session-only opt-in opens `/api/agent/voice`. English audio uses Aura-2 Andromeda and falls back to a locally provided English voice.
- Samuel confirmed Workers Free on 01.12. The receipt is valid for 24 hours, after which the Worker uses device speech until refreshed. The receipt is not a continuous verification of the account's billing plan.
- Local preview uses `http://127.0.0.1:18487/?voice-compare=A`, B or C.

## Observations

Raw browser records are in `tech/english-voice-2026-12-01/`. Times are from submission to first network audio packet, not measured acoustic output.

| Question | Variant | First packet | Status |
| --- | --- | --- | --- |
| Who built this site? | A | 4171 ms | MiniMax + Andromeda |
| Who built this site? | B | 3729 ms | MiniMax + Andromeda |
| What can I do here? | C | 5406 ms | MiniMax + Andromeda |
| What can I do here? | B | 4493 ms | MiniMax + Andromeda |
| What can I do here? | A | — | Worker connection closed during comparison |

The two successful records for the second question had separately generated, different answers. They do not establish which method is faster overall.

The app-specific ScreenCaptureKit recording produced a valid but silent WAV. A 1.2 kHz test tone generated in the same isolated browser also produced a WAV with peak sample 0. First audible word, cut-off words and chunk transitions remain unverified. No automatic selection is supported by these measurements. The planned 20 paired questions and listening tests by two people remain outstanding.

## Verification and release

- Full suite: 383 passed, 0 failed on 01.12.
- Automated Chrome UI checks passed at 1280 and 390 px with simulated audio and recognition. These tests cover stop before audio, text continuation, superseded turns, device fallback and microphone interruption.
- The Free confirmation receipt expires. Before any real call after expiry, recheck the account plan and refresh the receipt.
- Variant A remains the default. B and C are available in local preview only. No version has been selected for production.
- Complete output capture and the 20-pair comparison, conduct two-person listening and R3 tests, reconcile the other spatial worktree, then seek Samuel's release approval.
