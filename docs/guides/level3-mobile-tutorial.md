# Local Level 3 mobile tutorial

One combined left/right lesson, not three separate lessons. Explanation → demonstration → player turn → practice → completion → existing 321 GO → original formal level. Tap left half for salmon; right half for squid. All tutorial small text, including gesture captions, uses the shared italic renderer.

The demo/practice use the first four whooshes from the original track and alternating salmon/squid. Original spawnFishEl, judge, miss, flyFish and the original 1400ms travel / 150ms grading window are reused. The native catch window retains its own broader acceptance logic. Failed practice or extra input replays the demo. Demo input is blocked. The original formal 50-note chart, soundtrack and native-game.js are unchanged.

Separate module sushi-tutorial.js owns tutorial state and resets it before the existing formal adapter starts. The original native checkPlate completion is gated only while this tutorial is active. Native keyboard/click paths are isolated during tutorial operation, restored for formal play. Touch uses screen-half mapping. Pause keeps remaining timings and animations; Settings and confirmation dialogs reuse the shared controls. Skip goes through the existing countdown. Original sound buffer is reused; no added synthesized rhythm cues.

Validation: full demo/practice completion, stamp contact, pause/settings/Restart confirmation, four real touchscreen taps on landscape emulator, Skip and original 50-note formal entry passed. Physical-phone performance/audio latency still needs review.

Approved for direct-main synchronisation on 1 December 2026.
