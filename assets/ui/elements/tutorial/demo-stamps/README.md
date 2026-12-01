# Circular demonstration stamp

Approved mono navy SVG and transparent PNG stamps for levels 1–4. Existing tutorials in levels 1 and 2 use them; levels 3 and 4 assets are prepared for future tutorials.

The 450ms animation approaches at 1.65x scale, contacts at 190ms, briefly compresses and rebounds, then holds. Each demo chooses among six upper/middle anchor regions with position jitter and either clockwise or counterclockwise 5–15 degree rotation. Pause/resume preserves the placement; practice hides the stamp. The previous demonstration banner is replaced by the stamp.

Future sound hook: listen on window for `demo-stamp-impact`. One event is emitted per contact with level, anchor, x, y, angle, impactCount, expectedTime and time. No new sound is played. Reduced motion shortens the animation.
