# Verification

## Current browser verifier — 2026-11-30

Updated `verify.cjs` for the current level selector, phone-oriented tutorial, KitchenSoundtrack audio engine and chart-derived A/D inputs. This supersedes the old verifier's GOT IT, idle media-element seeking and fixed SQUISH/end timestamps. The historical results below are retained as dated records.

Full local Chromium run passed against gameplay source `ceb3b4c`:

- Home settings → level selection → Rice Rice Baby → all four explanation/demo/practice lessons; failed practice replays the demonstration.
- Real keyboard inputs and real touch gestures in practice and formal play; an actual missed note; current slim four-slot formal HUD.
- The 800 ms 3/2/1/GO steps occur after tutorial completion; count-in ignores gameplay input. Skip also enters the current count-in.
- The current KitchenSoundtrack music buffer starts without looping; BPM, chart and judgment windows are unchanged by verification.
- Foreground AudioContext suspension for 850 ms freezes both game and audio time while the document remains visible.
- 45 real-time clock samples over 45.12 seconds; maximum absolute game/audio drift was below 0.001 ms in this run. The verifier allows less than 10 ms per sample for browser sampling variation. This measures clocks, not physical input/output latency.
- Pause freezes time; Settings, quit cancellation and resume work. Both pause/Home and results/Home return to the home screen.
- Completion advances to the current `END`, not a fixed timestamp. Retry returns to the current lesson explanation; the new round resets score and judgments when its demonstration starts.
- Simulated audio-resume rejection at initial startup and while resuming a pause is recoverable on the next button press.
- Desktop/landscape-phone geometry, circular HUD dots, high-DPI rendering, result-control bounds, no missing assets and no JavaScript page errors.

Follow-up: after merging `517a647` (level-selection typography/entry asset versions), the complete flow also passed with an external HTTP entry and the two-sample smoke setting. Gameplay/audio sources were unchanged from the full-run baseline above.

Current chart reported by the verifier: **140 BPM, 90 notes, 76.852 s**, Perfect ±102.857 ms and Good ±171.429 ms. These are read from the current engine rather than restoring old issue-era chart values.

Run with Playwright and its Chromium installed:

```sh
node verify.cjs
```

By default the verifier serves this checkout over an ephemeral loopback HTTP port and closes the server/browser on completion. To test an already served checkout or use a system Chrome/Edge executable:

```sh
ENTRY_URL=http://127.0.0.1:8000/index.html BROWSER_PATH=/path/to/browser node verify.cjs
```

`GAME_URL` is accepted as an alternative entry setting; `PLAYWRIGHT_MODULE` can identify an existing Playwright module. The default clock check takes 45 one-second samples. `VERIFY_CLOCK_SAMPLES=2` is a short development smoke run and must not be reported as a full 45-sample check. Screenshots and `report.json` are written to `test-output/verify/` (Git-ignored).

Scope: only the verifier and these notes changed. Test-only clock repositioning accelerates round boundaries and aligns input to live chart notes; the drift section uses uninterrupted real time. No game, music, artwork, scoring or judgment code is changed. These checks do **not** replace player-comprehension tests or phone/speaker/headphone timing measurements requested in issue #1.

## Historical verification — 2026-11-12

Passed using Playwright with local Microsoft Edge (headless), against the actual file:// entry point.

- All required local PNG assets loaded.
- Space on a note increments Perfect and score.
- An off-beat press produces the wrong-beat feedback.
- Escape pauses; elapsed level time remains frozen.
- Resume continues the audio timeline.
- The yellow squish segment renders during play.
- The level ends with the result panel.
- Retry resets score and note judgments.
- 375 × 812 viewport has no horizontal overflow; start control visible.
- Pointer input hits the first note.
- No JavaScript page errors.

Screenshots are stored alongside this document. These automated checks validate state and rendering, not subjective audio/visual synchronization or game feel on physical devices.


## UI integration — 2026-11-16

Passed:

- `node --check game.js`, `node --check ui-state.js`, `node --check verify.cjs`.
- `node tests/ui-regression.cjs`: six-note pages, actual judgment mapping, input offset, partial last page, dynamic percentage, English runtime, asset paths and circular CSS constraints.
- Native Canvas integration of the actual game code: loaded all assets and local font, high-DPI backing buffer, tutorial/start, timed keyboard hit, missed note, pause/frozen clock, settings, cancel/confirm quit, resume, SQUISH, results and retry reset.
- Original soundtrack and sound-effect files have identical SHA-256 checksums. Chart and hit-judgment function are unchanged.

Optional integration command (requires @napi-rs/canvas, not needed to play):

```sh
CANVAS_MODULE=/absolute/path/to/@napi-rs/canvas node tests/ui-regression.cjs
```

The native Canvas integration supplies a minimal DOM/audio test harness; it does not validate actual browser CSS layout or hardware audio latency. `verify.cjs` has been updated for the new screens but could not be executed here because the available browser could not access the local project. The 12 November browser results above describe the earlier version, not a browser verification of this UI update.

Manual retest: START → GOT IT → count-in → successful hit / intentional miss → pause → settings/back → resume → result percentage → retry → pause/home/quit. Also check landscape phone sizing and hardware timing with the existing music.

### Phone frame and pause panel follow-up — 2026-11-16

All screen states now use 19.5:9. Gameplay keeps its original logical coordinates and uses a uniform centered drawing scale, with the background and conveyor extended to the sides. The pause panel is scaled to two-thirds of its previous size; the Settings link sits beneath Home. Fullscreen retains the same aspect ratio. Native Canvas regression passed at a 1300 × 600 CSS viewport and 2× pixel density, including equal X/Y scales and a centered target. Browser layout checks were added to `verify.cjs` for frame consistency, panel size/centering and non-overlapping controls; they still require a browser-enabled machine. Gameplay and audio logic were not changed.

### Static pre-roll and result layout — 2026-11-16

A separate two-second visual 3/2/1/GO prefix runs before music playback. During this state the scene time is frozen at zero, notes are not judged and presses are ignored. The original soundtrack then plays from zero with its original lead-in, chart and hit windows. Pausing the prefix freezes its wall-clock timer; resuming continues the remaining prefix. Retry also uses this flow.

Results use bounded grid rows so both controls fit within the phone frame. Retry/Home share a narrower centered width, and the live percentage now has thicker cream glyphs, a heavier navy outline and a solid offset base.

Native Canvas integration passed static scenery comparison, ignored prefix input, no premature music play, prefix pause/resume, music starting at zero, ordinary hits/misses and retry. The generated percentage SVG was rendered and checked for visible pixels. Browser checks now include result-control bounds; those CSS checks remain pending a browser-enabled machine.
