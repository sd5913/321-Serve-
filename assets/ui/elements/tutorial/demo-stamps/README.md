# Local circular demonstration stamp study

Mono navy SVG and transparent PNG stamps for levels 1–4, derived from the approved circular level 1 mark. Only entries that currently have demo/practice tutorials consume them (level 1 and level 2). Production files and GitHub are unchanged.

The 607.5ms animation approaches at 1.65x scale, contacts at 256.5ms, compresses briefly and rebounds before holding steady. New demonstrations choose among four safe anchor regions with clockwise rotations from +5° to +15°. Pausing/resuming preserves the chosen position; practice hides the mark. The old top label is only hidden in this local clone.

Future SFX hook: listen on window for `demo-stamp-impact`. Exactly one event is emitted per contact. Detail includes level, anchor, x, y, angle, impactCount, expectedTime and time in performance.now() milliseconds. No new sound is played by this prototype. Reduced motion uses a shorter contact/settle animation.

Open `demo-stamp-preview.html` on the local server. Start the real demonstration, then use the repeat button to compare placements.
