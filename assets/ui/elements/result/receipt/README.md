# Receipt result UI

The same three flat color shapes from the approved local preview are exported as `background-1.svg` through `background-4.svg`, with matching PNGs. There are no gradient definitions. The standalone preview and all four integrated result screens reference these exact files.

The printer, slot, receipt edge and light italic labels are drawn using `assets/ui/receipt-results.css` and `receipt-results.js`, preserving resolution independence. Existing logo, title, level-name and bar-button SVG assets are reused.

Paper physically translates down through a clipped slot: bottom RETRY/HOME controls emerge first. The completed paper is scrollable. Controls retain the original game event handlers.

Breakdowns use each engine's actual resolved results; incorrect/extra inputs are shown as OFF BEAT when recorded, rather than being mislabeled as early/late. Existing large accuracy calculations and game rules are preserved.
