# Shared tutorial backgrounds

All four versions use identical Level 1 path geometry and 9/11/8/10-second motion. Only colors change. Each folder includes a full 1950 × 900 SVG and four transparent SVG layers. Level 2 is connected to its existing tutorial. Levels 3 and 4 are ready for future tutorial integration.

Load `tutorial-backgrounds.css`, then insert:

```html
<div class="tutorial-theme-bg" data-tutorial-theme="3" aria-hidden="true">
  <i class="block-left"></i><i class="block-right"></i>
  <i class="block-bottom"></i><i class="block-top"></i>
</div>
```

Change the theme number to 1–4. Keep the background behind tutorial content. Hide it during gameplay demonstrations if the live game scene is visible. System reduced-motion preferences stop the animation.
