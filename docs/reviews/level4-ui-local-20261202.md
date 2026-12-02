> Approved for GitHub synchronisation on 3 December 2026. Local-only notes below describe the review stage.

# Level 4 UI alignment — local review, 2 December 2026

Based on GitHub main 7b23c523637d50552c134e907e9b9035f2459d48. The prior local Level 4 and shared dependencies are retained at previews/level4-before-ui-review-20261202 (workspace path).

- Use the same solid navy italic tutorial heading as Levels 1–3 instead of the smaller outlined selector title.
- Use the shared cream panel/navy border/coral shadow. Remove the Level 4 gold shadow override.
- Keep the #FDE880 Level 4 theme; reduce contrast between flat yellow background blocks, including explanation/turn/count-in backgrounds. Export a matching PNG.
- Use concise screen-half instructions and the shared italic renderer for every small line, including gesture captions. Red flame: tap left for plain fish. Blue flame: tap right for buttered fish. Each lesson uses the existing four cues/four sides; keyboard controls remain available.
- Retain shared BACK/SKIP/CONTINUE, top/bottom/left/right insets, dot HUD, DEMO stamp, pause, Settings and confirmation components. Keep BACK visible during demonstration/practice as in the other tutorials.

Validation at 1358×650 and 844×390: all explanation text converted, no overflow, symmetric footer margins, common bottom baseline and equal top/bottom insets. Pause→Settings→Back and Restart→Cancel pass. Real Playwright touch taps pass all four red and all four blue cues and reach tutorial completion. Native game.js and audio-supersonic.js remain identical to the downloaded commit. These are browser/emulation checks, not a physical-phone test.

Local only; not uploaded.

## Follow-up: approved soft gold and title spacing

Applied the approved #FBE272 dark yellow block locally; the base remains #FDE880. Removed the grey cast while retaining low contrast. Re-exported the matching PNG background.

The title now preserves the original glyph paths with explicit 10-unit letter tracking, 52-unit word spaces and optical MA/AY adjustments. The A–Y pair previously left an oversized diagonal white gap in MAYBE. Inspected an enlarged title screenshot and checked GRILL ME MAYBE, RED FLAME and BLUE FLAME at desktop/phone sizes; body and gesture captions remain converted with no overflow. No gameplay changes or GitHub upload.

## Approved scene placement

The grill/fish/bubble drawing group is translated upward by 125 design units. Torches and their YOU labels are rotated -12 degrees relative to the original and shifted upward by 76 design units; torch scale is 0.828 of the original (8% reduction, then a further 10%). Native flame size remains unchanged; its origin follows the smaller nozzle. Gameplay, chart, timing, scoring and music code outside render() remain identical to GitHub 7b23c523.
