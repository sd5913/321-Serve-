# Shared receipt results

All four playable entries use `assets/ui/receipt-results.js` and `receipt-results.css`. The approved local printer animation translates the paper down through a clipped outlet: RETRY/HOME at the bottom emerge first, followed by the other content. Paper can scroll after printing.

Top-to-bottom content: logo, chapter name, NICE CUTS, original game accuracy, actual judgment breakdown, RETRY/HOME. The original buttons are moved into the paper, retaining their original game handlers. No synthetic scores are used in integrated results. The standalone `receipt-machine.html` prototype uses sample data and replays the printer.

The three flat color shapes are exported to shared SVG/PNG background assets for chapters 1–4, and referenced by both local prototype and real results. Level 3 gameplay/count-in retain the approved #FF786E theme. No gradients are present in the receipt backgrounds.

Accuracy formulas, charts, timing windows, scoring, native scripts and music files remain unchanged. Display-only result metadata distinguishes incorrect/extra input as OFF BEAT where available; it is not relabeled as early/late. Percent breakdown uses resolved judgments and preserves a total of 100% when judgments exist.

Number 1 uses a 19-unit SVG stroke with continuous diagonal extrusion. Its displayed stroke accounts for its narrower source canvas and matches numbers 2–4 in the fixed selector frame. Percent lettering uses the approved tighter kerning. Matching assets and samples live under `assets/ui/elements/result` and `assets/ui/level-select/order-sheets`.
