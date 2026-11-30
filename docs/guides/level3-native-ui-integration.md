# Level 3 native UI integration

Source: today’s `fe1437806f33b66e93ac6280ced872cc2eff259f` native build (`assets/sushi-making/index.game.html`).

The standalone approved local preview remains unchanged. The integrated entry uses the original native script and markup, with embedded images/audio externalized to byte-identical existing files. `original-runtime-manifest.json` records their hashes. `tests/level3-package.cjs` verifies engine equivalence and MP3 bytes.

The shared adapter no longer swaps fish, hands, plate or board artwork, and retains TODAY’S ORDERS and its five plate groups. Shared UI adds count-in, score, judgment, four-dot feedback, pause/settings and results. The board extends horizontally to fill the shared 1950:900 viewport; native world positions and sizes remain 960:540. Landing coordinates are converted back to native coordinates under scaling.

Timing, chart, scoring, fish placement and native animation remain from the approved build. Default input offset is zero; the existing settings offset remains available. Pause freezes audio/animations and shifts native deadlines by the paused duration.

Run `tests/level3-native-parity.cjs` with ENTRY_URL set to the local served project root to compare chart, timing constants, native geometry, five order groups, keyboard judgments and pause/settings/resume between the native and integrated entries.
