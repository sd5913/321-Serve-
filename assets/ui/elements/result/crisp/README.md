# Crisp result lettering

`percentages.js` contains standalone transparent SVG assets for every percentage 000–100. `result-type.js` selects the matching asset from the visible percentage, retaining the existing game calculations. `092.svg` and `092.png` are preview samples.

The original cream foreground contours were simplified to straight polygon edges (3.2 source-unit tolerance), then rebuilt with continuous diagonal extrusion. Digit and percent-sign positions, spacing, canvas size and viewBox are retained from the previously uploaded SVG assets; no glyph translations are applied. The outline is 24 source units, 80% of the previous 30-unit local review. The NICE CUTS outline is scaled at display time to match the percentage outline in screen pixels.

No gameplay, music, chart or judgment logic is changed. Alternative result layouts remain local previews.
