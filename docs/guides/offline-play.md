# Open the downloaded game locally

Download a new ZIP from GitHub, extract it to a new folder, and open its `index.html`. Existing extracted folders do not receive GitHub updates. Refreshing an old `file://` page still runs that old copy.

Level 2 and 3 now run in the same document as their UI, without an iframe or cross-document state reads. This supports Safari's local-file security model. They show 3, 2, 1 and red GO!, then start their original game. If the browser requires a sound gesture, tap the countdown screen once.

## Level 3 packaging

- The live entry is a small HTML document. CSS and the native engine are separate files instead of repeating artwork and music inside a roughly 3 MB HTML file.
- Nine runtime images use lossless WebP: 4,755,635 bytes of PNG sources become 2,939,816 bytes, about 38% smaller. Alpha and every visible RGB pixel are checked against the source PNGs. Original PNGs remain in the asset library.
- Online play loads the original MP3 directly. Local `file://` play loads `file-audio.js`, which contains exactly those same MP3 bytes as a data URI because local `fetch()` of MP3 files is restricted. It is loaded only for local files, and is not a different soundtrack or re-encoded audio.
- `native-game.js` is extracted from `index.source.html`; only image and soundtrack references differ. Its chart, hit windows, scoring and animation timings remain unchanged. Archived `index.game.html` and `assets/level3/index.html` keep the original standalone build for comparison; the selector uses the new `assets/sushi-making/index.html` entry.

## Checks

`tests/safari-file-entry.cjs` uses WebKit to check both `file://` and HTTP for both levels, including sound start, real key input and pause/resume. `tests/level3-package.cjs` verifies the unchanged native engine, exact original audio bytes and lossless runtime images.
