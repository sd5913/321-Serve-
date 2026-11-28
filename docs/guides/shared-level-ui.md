# Shared level 2 and level 3 UI

The live entry pages for How to Catch a Fish and Sashimi, Baby! use the same 19.5:9 (13:6) frame, 1600 px maximum width, cream/navy palette, score/pause alignment, four-slot slim judgment HUD, pause artwork, and result artwork as Rice Rice Baby. Feedback uses the existing outlined SVGs; successful input displays ON BEAT without a secondary Perfect/Good line. The result background follows each level's accent color.

## Files and boundaries

- `assets/ui/shared-level/shell.css` and `shell.js`: shared presentation and navigation.
- `fish-adapter.js` and `sushi-adapter.js`: read the native score, resolved notes and completion state; forward the existing controls; freeze/resume the native clock and animations for the new pause menu.
- Archived `index.game.html` files preserve the previous embedded builds for native-engine regression testing. The live entries now run without iframes; level 3 loads extracted CSS/JS and lossless runtime artwork. See `offline-play.md`.
- `fish.js`, `rhythm.js`, the sushi source HTML, charts, scoring, hit windows and music files are unchanged. Level 1 is unchanged apart from returning to a selected level through the menu hash.

The sushi world retains its 960x540 interaction coordinates and original travel time. It scales uniformly by height within the wider frame; background and countertop extend to the sides. Landing-effect rectangles are converted to world coordinates so scaling does not displace the effects. No gameplay sprite is stretched.

The slim bar displays four resolved native judgments per page. It holds a completed page until the next judgment, and does not reset on every press. Inputs ignored by a native engine remain ignored; the UI does not add judgments. Native Perfect and Good both display ON BEAT, native missed notes display TOO LATE, and native wrong/empty input feedback displays OFF BEAT. An engine without an early/late classification is not given a new one.

Tutorial content is retained in the native pages and has not been redesigned. The shared entry shows 3, 2, 1 and red GO!, each for 0.8 seconds, then calls the native start function. There is no second START button. Fish retains its three directional controls, including the up input; sushi retains left/right touch and keyboard control.

## Pause and sound

Pausing suspends the existing AudioContext and freezes animation. Sushi's performance-based timestamps and remaining completion timers move forward by the paused duration on resume. The original soundtrack, mix and default gain are retained. Settings exposes the native mix's SOUND ON/OFF control; it does not pretend these levels have separate music/SFX buses or input-offset settings. Unmuting restores the original gain values.

## Verification

Serve the repository locally and run `tests/shared-level-ui.cjs` with `ENTRY_URL` set to the served root, `BROWSER_PATH` set to Chromium and `playwright` available. It checks desktop, landscape and portrait sizes, native hit feedback, score/pause alignment, pause/resume, four-slot paging, result assets and native restart. Timing tests may move native timestamps only inside the test fixture; production charts are unchanged.


## Count-in and cached entry initialization

The shell polls actual native engine readiness in the same document. It does not require iframe access or wait for unrelated resources to finish loading. A per-document guard installs exactly one adapter. This fixes the race where a cached native page completed before the deferred shell script registered its load listener, leaving the former START button disabled.

Count-in images use image load events, with a timeout and retry prompt. Level 3 artwork reports load failures to the shell, so it cannot silently leave entry readiness false. AudioContext resume is attempted before count-in without starting the soundtrack or game clock. If browser audio policy requires a gesture, the 3 screen displays “Tap anywhere to enable sound”; a screen tap or Enter/Space retries resume. It never adds a START button. Once audio is available, count-in runs automatically and native gameplay/music starts afterward with its original timing. Restart and Retry use the same count-in path.

`tests/level-count-in.cjs` covers delayed shell initialization, cached reload, the four 0.8-second count-in frames, restart and recoverable blocked audio.

`tests/level-loading.cjs` holds a nonessential native image request open and verifies both engines still start before the window load event. It also checks failed HD artwork produces a visible retry prompt and can recover.
