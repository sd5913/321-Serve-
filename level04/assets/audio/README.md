# Prerecorded grill audio

The game plays the separate background MP3 at `../Kitchen Party-90bpm.mp3` and
these WAV files using `audio-web.js`. MUSIC controls the MP3, four practice bars
and practice ending; SFX controls all other clips. Neither depends on the other.

The four practice bars retain the original 93 BPM Cmaj7 / Am7 / Fmaj7 / G7 groove.
Each includes its release tail; start each on the exact four-beat boundary rather
than waiting for the file to end. The ending chord is a separate file.

These files were exported from the existing `audio-supersonic.js` implementation
at base commit a8907e6942f904ba386c7933ae93271681936d1d. The eight torch variants
are the original deterministic mono PCM buffers, saved directly without recording.
Other clips are stereo captures of the original engine output at 48 kHz / 16 bit.
No new timbres or replacement songs were composed. Small differences in release
or stereo imaging can occur when replaying isolated recordings.

For development-only regeneration, with Playwright and Chromium installed:

    node scripts/export-roast-audio.cjs
    node level04/build-file-runtime.cjs

Optional `PLAYWRIGHT_MODULE` and `BROWSER_PATH` select local test dependencies.
The original SuperSonic sources remain in the repository only for regeneration;
they are excluded from the iOS package and from the direct-file runtime.
