# Mobile tutorials — Levels 1 and 2

## Player controls

The tutorial explains phone controls only. Existing computer keyboard controls remain available for testing.

| Level | Phone gesture | Existing action | Retained computer key |
| --- | --- | --- | --- |
| 1 | Tap anywhere in the play area | Shape rice | A |
| 1 | Swipe down in the play area | Send rice / sponge away | D |
| 2 | Tap the left half | Jump left | A |
| 2 | Tap the right half | Jump right | D |
| 2 | Swipe up | Jump up | W |

Mobile gestures apply to both practice and formal play. Mouse behavior and keyboard handlers are retained. A swipe fires once when it crosses the vertical threshold; releasing it does not also send a tap. Cancelled touches and gestures on buttons do not generate gameplay actions.

## Teaching flow

Level 1 retains the four original lessons, original demonstration and practice charts, pass criteria, retry behavior and post-tutorial countdown. The instruction panels and in-scene tutorial hints now show tap / downward-swipe artwork instead of keyboard keys or left/right input zones.

Level 2 starts with a phone-control introduction and explains the TV's role in formal play. It has two lessons: left/right triple jumps, then upward jumps. Each follows explanation → automatic demonstration → NOW IT'S YOUR TURN → practice. A missed, wrong or extra action repeats the demonstration before another attempt. All notes must be correct to advance. The left/right lesson displays three slots at a time: a completed triple stays visible until the next triple receives its first result. The upward lesson displays two slots. This pagination only changes the display, not the six left/right practice notes or their pass conditions. Skip, demonstration labels, bar geometry and pause artwork match Level 1. Each round has a pause/resume option. Skip Tutorial enters the original formal count-in.

The tutorial uses the existing Level 2 cue clips and motion renderer. Its temporary notes and progress are independent from the formal run. Formal play still creates the original run and starts the original audio schedule after the count-in. The original rhythm module, soundtrack files, scoring, timing windows, formal charts and level audio remain unchanged.

## Source files

- `assets/ui/tutorial/mobile-gestures.js`: touch-only gesture mapper.
- `assets/ui/tutorial/mobile-tutorial.css`: shared landscape-phone panels.
- `assets/ui/tutorial/mobile/`: title and gesture SVG/PNG assets.
- `scripts/build-mobile-tutorial.cjs`: reproducible asset builder, using the approved title glyphs.
- `tutorial-flow.js`, `game.js`: Level 1 descriptions and gesture hookup.
- `assets/fish-beat-kitchen/fish-tutorial.js` and `.css`: independent Level 2 teaching flow.
- `assets/ui/shared-level/shell.js`: tutorial gate before the original count-in, only for Level 2.

## Verification

`tests/mobile-gestures.cjs` exercises both Level 2 lessons, a failed practice and full demonstration replay in each, real Chrome touch input, keyboard input, skip, formal handoff, pause blocking, unchanged formal chart/windows, Level 1 tap/down-swipe and A/D, and touch cancellation. `tests/tutorial-flow.cjs` covers the complete four-lesson Level 1 flow. `tests/fish-rhythm.cjs` covers the original Level 2 timing and motion.
