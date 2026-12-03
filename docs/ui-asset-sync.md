# Shared UI asset sync check

Checked repository state: `c91bc6f51c4a942fe8fd9093437bb537e564060d`.

- 174 shared game/tutorial image references checked, including the dynamic 0–100% results, four level titles/icons and four lesson cards.
- All referenced files are present.
- All 186 SVGs in `assets/ui` have a PNG companion after this update.
- Added the approved `assets/ui/elements/tutorial/watch-the-demo-framed.svg` and transparent PNG.
- Added the missing `assets/ui/elements/buttons/pause.png`, exported from the runtime SVG at 4× resolution.

The demo label is displayed at the top center only during tutorial demonstrations, including replays after failed practice. It is hidden during explanation cards, player practice, turn transitions, count-in, formal gameplay, pause, results and Home, and returns when a paused demonstration resumes.

Existing original/reference PNGs are retained. Runtime uses vector sources where configured; this check verifies file completeness rather than replacing reference artwork. Dynamic text, the HUD dot results and the retained/disabled input ring remain code-rendered. The detailed file inventory is in `assets/ui/asset-sync-audit.json`.

Regenerate the new label and pause export with `node scripts/build-demo-label.cjs` (development dependency: sharp).

While the framed label is visible, the older duplicate demo phase line is visually hidden to prevent overlap on phones. It returns during practice; explanation-card text is unchanged.
