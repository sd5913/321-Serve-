# Level 3 artwork refresh

The shared Sashimi Shimmy entry loads lossless WebP copies of the uploaded high-resolution artwork through `assets/ui/shared-level/sushi-adapter.js`. The archived native HTML and source HTML are preserved. The active engine is extracted into `native-game.js`; only asset/audio references change. Audio bytes, whoosh chart, hit windows, scoring, sprite boxes and animation durations are unchanged.

| Runtime role | Asset under `assets/level3/` |
| --- | --- |
| Resting / pinching hand | `hand-chopsticks-pinch.png` |
| Successful catch hand | `hand-chopsticks-flick-small.png` |
| Wrong/empty input hand | `hand-chopsticks-flick-large.png` |
| Normal salmon | `salmon-character-style-1-front.png` |
| Failed squid | `squid-character-frightened.png` |
| Plated salmon slice | `salmon-slice-set-b-5.png` |
| Plated squid slice | `squid-slice-curved.png` |
| Plate | `plate-round.png` |
| Cutting board | `cutting-board-1.png` |

The board and plate use the native elements' existing boxes. Native sprite images keep their existing CSS dimensions and animations. All replacement images are decoded before the Start button is enabled.

The three canonical hand PNGs are matte edits of the uploaded poses: skin, cuff and chopstick specular highlights are removed, and the large flick's outer haze is removed. They retain transparent backgrounds. Original highlighted PNGs are preserved under `assets/level3/source/highlighted/`. `hand-matte-manifest.json` records final PNG sizes; `manifest.json` retains source provenance and original dimensions alongside the edited sizes.

The existing smiling normal squid and surprised salmon are deliberately retained: the uploaded high-resolution set does not contain those same expressions. The normal squid must not be replaced by the frightened failure sprite, nor the failure salmon by a smiling sprite. These retained sprites are not represented as newly upgraded artwork.

Only the actual shared level entry is refreshed. Archived standalone builds retain their embedded originals for comparison and regression testing. No music is re-encoded, replaced or retimed.
