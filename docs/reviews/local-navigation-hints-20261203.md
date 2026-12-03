> Approved for GitHub synchronisation on 3 December 2026. Local-only notes below describe the review stage.

# Local follow-up · 3 December 2026

- Removed Level 1 tutorial practice's small corner input icon/cue text. Explanation cards, practice, timing and scoring stay unchanged.
- Opening SELECT LEVEL from the homepage starts at Level 1. BACK from Levels 2/3/4 preserves the originating level through the existing return hash; the hash is consumed after entry. Updated preference: HOME and confirmed quit return to the originating level in the selector, just like BACK. Only selector BACK opens the start page; SELECT LEVEL from there resets to Level 1. Tutorial and formal controls follow the same distinction.
- Selector animations are invalidated when navigating away, preventing a pending switch from changing the reset selection later.
- Integrated the approved Level 2 gray foreground board locally: right-down 3° tilt, thinner side, left-shifted and extending beyond the frame's bottom. COMBO remains at its original horizontal position, size and angle. The board is visible in formal play and tutorial demonstration/practice scenes; it stays behind the explanation/count-in/result backgrounds and does not intercept input.

Checks: actual BACK navigation from Levels 2/3/4 selects 2/3/4 respectively, then homepage→SELECT LEVEL selects 1. Leaving mid-switch stays on 1. Level 1 practice rendering emits no corner hint text/icons. Tutorial HOME confirmation for Levels 2/3/4 and formal HOME were exercised, along with board visibility/layering. Browser and emulated touch evidence only. No upload.

Final local verification: tutorial HOME for Levels 2/3/4 returns to selector 2/3/4; formal HOME and result HOME handlers use the same route. Level 1 HOME/BACK returns to selector 1. Starting SELECT LEVEL again from the start page resets to 1. No upload.
