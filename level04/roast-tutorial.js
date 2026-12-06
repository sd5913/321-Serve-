(function () {
  'use strict';

  const stage = document.getElementById('levelScreen');
  if (!stage) return;

  const elementsBase = '../assets/ui/elements/';
  const mobileBase = '../assets/ui/tutorial/mobile/';
  const riceBase = elementsBase + 'tutorial/rice-rice-baby/';
  const controlsBase = elementsBase + 'tutorial/controls/';
  const levelTitleSrc = '../assets/ui/level-select/title-3.svg?v=level-order-final-20261203';

  const layer = document.createElement('section');
  layer.className = 'roast-tutorial fish-tutorial';
  layer.hidden = true;
  layer.setAttribute('aria-label', 'Grill Me Maybe tutorial');
  layer.innerHTML =
    `<div class="tutorial-theme-bg" data-tutorial-theme="4" aria-hidden="true">` +
      `<i class="block-left"></i><i class="block-right"></i><i class="block-bottom"></i><i class="block-top"></i>` +
    `</div>` +
    `<section class="mobile-lesson-panel" id="roastLessonCard"></section>` +
    `<button class="fish-tutorial-next" id="roastLessonNext"><img src="${controlsBase}continue.svg" alt="CONTINUE"></button>` +
    `<button class="tutorial-skip" id="roastLessonSkip" aria-label="Skip tutorial and start the level"><img src="${controlsBase}skip-tutorial.svg" alt="SKIP TUTORIAL"></button>` +
    `<button id="roastLessonBack" class="tutorial-back" aria-label="Back to levels"><img src="${controlsBase}back.svg" alt="BACK"></button>` +
    `<button class="fish-tutorial-pause" id="roastLessonPause" data-ui-sound="manual" aria-label="Pause tutorial" hidden><img src="${elementsBase}buttons/pause.svg" alt="Pause"></button>` +
    `<img class="tutorial-demo-label" id="roastLessonDemo" src="${controlsBase}demonstration.svg" alt="DEMONSTRATION" hidden>` +
    `<img class="fish-tutorial-turn" id="roastLessonTurn" src="${riceBase}now-its-your-turn.svg" alt="NOW IT'S YOUR TURN!" hidden>` +
    `<div class="fish-tutorial-dots tutorial-beat-hud" id="roastLessonDots" role="img" aria-label="Practice results" hidden></div>` +
    `<img class="fish-tutorial-feedback" id="roastLessonFeedback" alt="" hidden>` +
    `<div class="fish-tutorial-paused roast-tutorial-paused" id="roastLessonPaused" hidden>` +
      `<div class="tutorial-pause-panel" role="dialog" aria-modal="true" aria-label="Paused">` +
        `<img class="tutorial-pause-title" src="${elementsBase}titles/paused.svg?v=layout-review-1" alt="PAUSED">` +
        `<button id="roastLessonResume" class="tutorial-pause-resume" aria-label="Resume"><img src="${elementsBase}buttons/unified/resume.svg" alt="RESUME"></button>` +
        `<button id="roastLessonRestart" class="tutorial-pause-restart" aria-label="Restart demonstration"><img src="${elementsBase}buttons/unified/restart.svg" alt="RESTART"></button>` +
        `<button id="roastLessonHome" data-ui-sound="pause" data-ui-carry class="tutorial-pause-home" aria-label="Home"><img src="${elementsBase}buttons/unified/home-pause.svg" alt="HOME"></button>` +
        `<button id="roastLessonSettings" class="tutorial-pause-settings" aria-label="Settings"><img src="${elementsBase}buttons/unified/settings-pause.svg" alt="SETTINGS"></button>` +
      `</div>` +
    `</div>` +
    `<p id="roastLessonLoading" class="roast-audio-message" role="status" hidden>Loading game audio…</p>` +
    `<button type="button" id="roastLessonReload" class="roast-audio-message" hidden>Game audio could not load. Tap to reload.</button>` +
    `<span class="ui-sr-only" id="roastLessonStatus" role="status"></span>`;

  stage.append(layer);
  const $ = (id) => document.getElementById(id);
  const game = () => window.__roastGame;

  let active = false;
  let phase = 'intro'; // 'intro' | 'explain' | 'demo' | 'turn' | 'practice' | 'complete'
  let lesson = 0; // 0 = Red Flame (A), 1 = Blue Flame (D)
  let done = null;
  let raf = 0;
  let version = 0;
  let paused = false;
  let settingsOpen = false;
  let feedbackUntil = 0;
  let lastEventId = '';
  let roundToken = null;
  let turnOrigin = 0;
  let cardMusicVolume = 1;
  let cardMuted = false;

  function svgTitle(text) {
    if (window.SettingsType) {
      // Keep the approved glyphs, but set explicit title tracking and optical
      // kerning. A/Y's sloping sides otherwise leave an oversized white wedge.
      const doc = new DOMParser().parseFromString(window.SettingsType.svg(text), 'image/svg+xml');
      const svg = doc.documentElement;
      const paths = [...svg.querySelectorAll('path')];
      const kerning = { MA: -3, AY: -20 };
      let x = 0, previous = '', index = 0;
      for (const ch of text.toUpperCase()) {
        if (ch === ' ') { x += 52; previous = ''; continue; }
        const glyph = new DOMParser().parseFromString(window.SettingsType.svg(ch), 'image/svg+xml');
        const width = Number(glyph.documentElement.getAttribute('viewBox').split(' ')[2]) - 57;
        x += kerning[previous + ch] || 0;
        paths[index++].setAttribute('transform', `translate(${x} 0)`);
        x += width + 10;
        previous = ch;
      }
      svg.setAttribute('viewBox', `-25 -5 ${x + 50} 110`);
      return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
    }
    return levelTitleSrc;
  }

  function cancelLoop() {
    version++;
    cancelAnimationFrame(raf);
  }

  function panel(next) {
    cancelLoop();
    phase = next;
    layer.dataset.phase = next;
    stage.dataset.entryState = 'tutorial-' + next;
    layer.hidden = false;
    paused = false;
    $('roastLessonPaused').hidden = true;
    for (const id of [
      'roastLessonCard',
      'roastLessonNext',
      'roastLessonPause',
      'roastLessonDemo',
      'roastLessonTurn',
      'roastLessonDots',
      'roastLessonFeedback',
      'roastLessonLoading',
      'roastLessonReload',
    ]) {
      $(id).hidden = true;
    }
    $('roastLessonSkip').hidden = next === 'complete';
    $('roastLessonBack').hidden = false;
    if (next !== 'demo' && next !== 'practice') {
      game()?.stop?.();
    }
  }

  function card(titleSrc, alt, eyebrow, copy, gestures) {
    if (window.MobileGestures?.usesTouchControls() ?? !matchMedia('(pointer:fine)').matches) {
      copy=copy.replaceAll('Press A','Tap the left half').replaceAll('press A','tap the left half').replaceAll('Press D','Tap the right half').replaceAll('press D','tap the right half');
      gestures=gestures.map(([icon,label])=>[icon,label.replace('A / NO BUTTER','LEFT / NO BUTTER').replace('D / BUTTER','RIGHT / BUTTER')]);
    }
    const target = $('roastLessonCard');
    target.innerHTML =
      `<img class="mobile-lesson-title" src="${titleSrc}" alt="${alt}">` +
      `<p class="mobile-lesson-eyebrow">${eyebrow}</p>` +
      `<p class="mobile-lesson-copy">${copy}</p>` +
      (gestures.length
        ? `<div class="mobile-gesture-row">${gestures
            .map(
              ([icon, label]) =>
                `<div class="mobile-gesture"><img src="${mobileBase}${icon}.svg" alt=""><span>${label}</span></div>`
            )
            .join('')}</div>`
        : '');
    target.hidden = false;
  }

  function button(label, fn, demo = false) {
    const el = $('roastLessonNext');
    el.dataset.footerAction = demo ? 'watch-demo' : 'continue';
    el.querySelector('img').src = controlsBase + (demo ? 'watch-demo' : 'continue') + '.svg';
    el.querySelector('img').alt = label;
    el.setAttribute('aria-label', label);
    el.onclick = fn;
    el.disabled = false;
    el.hidden = false;
    el.focus({ preventScroll: true });
  }

  function feedback(label) {
    const el = $('roastLessonFeedback');
    el.src = elementsBase + 'feedback/' + label + '.svg';
    el.alt = label.replaceAll('-', ' ').toUpperCase();
    el.hidden = false;
    feedbackUntil = performance.now() + 600;
    $('roastLessonStatus').textContent = el.alt;
  }

  function renderDots(notes) {
    const hud = $('roastLessonDots');
    const children = [...hud.children];
    children.forEach((dot, i) => {
      const n = notes[i];
      dot.removeAttribute('data-result');
      if (n && n.result) {
        dot.dataset.result = n.result === 'seared' ? 'hit' : 'miss';
      }
    });
    hud.setAttribute(
      'aria-label',
      'Practice results: ' + notes.map((n) => n.result || 'pending').join(', ')
    );
  }

  function explain(index) {
    lesson = index;
    panel('explain');
    if (index === 0) {
      card(
        svgTitle('RED FLAME'),
        'Red Flame',
        'LESSON 01 / 02',
        'No butter on the fish means press A.<br>Press A on each sound cue to sear all four sides.',
        [['tap-left', 'A / NO BUTTER']]
      );
    } else {
      card(
        svgTitle('BLUE FLAME'),
        'Blue Flame',
        'LESSON 02 / 02',
        'Butter on top of the fish means press D.<br>Press D on each sound cue to sear all four sides.',
        [['tap-right', 'D / BUTTER']]
      );
    }
    button('Watch demonstration', () => begin('demo'), true);
    window.LevelUIAdapter?.prepare?.().catch(() => {});
  }

  async function begin(mode) {
    panel(mode);
    const current = version;
    const isCurrent = () => active && current === version;
    $('roastLessonLoading').hidden = false;
    const next = $('roastLessonNext');
    next.disabled = true;
    lastEventId = '';
    feedbackUntil = 0;
    roundToken = { lesson, mode, version: current };

    try {
      await window.LevelUIAdapter.startTutorial(lesson, mode, isCurrent);
      if (!isCurrent()) return;

      $('roastLessonLoading').hidden = true;
      $('roastLessonDemo').hidden = mode !== 'demo';
      $('roastLessonPause').hidden = false;
      const dotCount = 4;
      const hud = $('roastLessonDots');
      hud.style.setProperty('--tutorial-dot-count', dotCount);
      hud.dataset.count = String(dotCount);
      hud.dataset.page = '0';
      hud.innerHTML = '<i class="tutorial-beat-dot"></i>'.repeat(dotCount);
      hud.hidden = false;

      raf = requestAnimationFrame(tick);
    } catch {
      if (current === version && active) {
        explain(lesson);
        $('roastLessonReload').hidden = false;
      }
    }
  }

  function tick() {
    if (!active || paused) return;
    const g = game();
    const st = g?.getTutorialState?.();
    if (!st) {
      raf = requestAnimationFrame(tick);
      return;
    }

    renderDots(st.notes);

    if (phase === 'practice' && st.event && st.event.id !== lastEventId) {
      lastEventId = st.event.id;
      feedback(st.event.label);
    }
    if (performance.now() > feedbackUntil) {
      $('roastLessonFeedback').hidden = true;
    }

    if (st.finished) {
      if (phase === 'demo') {
        turn();
      } else {
        const allPassed = st.extra === 0 && st.notes.length > 0 && st.notes.every((n) => n.result === 'seared');
        if (allPassed) {
          if (lesson === 0) explain(1);
          else complete();
        } else {
          begin('demo');
        }
      }
      return;
    }

    raf = requestAnimationFrame(tick);
  }

  function turn() {
    panel('turn');
    $('roastLessonTurn').hidden = false;
    turnOrigin = performance.now();
    const current = version;
    function frame() {
      if (!active || current !== version) return;
      if (!document.hidden && performance.now() - turnOrigin >= 1400) {
        begin('practice');
        return;
      }
      if (document.hidden) turnOrigin = performance.now();
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
  }

  function inputFlame(flameAction) {
    if (!active || phase !== 'practice' || paused || window.HUDConfirm?.isOpen) return;
    const g = game();
    if (!g) return;
    g.tutorialInput(flameAction);
    const st = g.getTutorialState();
    if (st) {
      renderDots(st.notes);
      if (st.event && st.event.id !== lastEventId) {
        lastEventId = st.event.id;
        feedback(st.event.label);
      }
    }
  }

  function complete() {
    panel('complete');
    card(
      mobileBase + 'title-complete.svg',
      'Ready to serve!',
      'TUTORIAL COMPLETE',
      'Watch for butter, not the fish species.<br>No butter: A. Butter: D. Repeat the rhythm on the cues.',
      []
    );
    button('Continue to the full level', finish);
  }

  function finish() {
    if (!active) return;
    cancelLoop();
    active = false;
    paused = false;
    layer.hidden = true;
    window.LevelUIAdapter?.stop?.();
    if (typeof done === 'function') done();
  }

  function present(callback) {
    done = callback;
    active = true;
    paused = false;
    window.LevelUIAdapter?.stop?.();
    panel('intro');
    card(
      svgTitle('GRILL ME MAYBE'),
      'Grill Me Maybe',
      'HOW TO PLAY',
      'Look at the fish before you press: does it have butter?<br>Press A for no butter. Press D for butter. Follow the cues.',
      [
        ['tap-left', 'A / NO BUTTER'],
        ['tap-right', 'D / BUTTER'],
      ]
    );
    button('Continue to the first lesson', () => explain(0));
    window.LevelUIAdapter?.prepare?.().catch(() => {});
  }

  async function pause() {
    if (!active || !['demo', 'practice'].includes(phase) || paused) return;
    window.UISounds?.play?.('pause');
    paused = true;
    cancelAnimationFrame(raf);
    $('roastLessonPaused').hidden = false;
    $('roastLessonDemo').hidden = true;
    await game()?.pause?.();
  }

  async function resume() {
    if (!paused || SessionFlow.isCounting(stage)) return;
    $('roastLessonPaused').hidden = true;
    if (!await SessionFlow.countdown(stage) || !active) return;
    try {
      await game()?.resume?.();
      paused = false;
      $('roastLessonPaused').hidden = true;
      $('roastLessonDemo').hidden = phase !== 'demo';
      raf = requestAnimationFrame(tick);
    } catch {
      /* Wait for user gesture if browser suspended audio */
    }
  }

  function goHome(toLevels = true) {
    cancelLoop();
    active = false;
    game()?.stop?.();
    location.assign(new URL('../index.html?v=level-order-final-20261203' + (toLevels ? '#level-3' : ''), location.href));
  }

  $('roastLessonBack').onclick = () => goHome(true);
  $('roastLessonSkip').onclick = finish;
  $('roastLessonReload').onclick = () => location.reload();
  $('roastLessonPause').onclick = pause;
  $('roastLessonResume').onclick = resume;
  $('roastLessonRestart').onclick = finish;
  $('roastLessonHome').onclick = () => goHome();

  function closeTutorialSettings() {
    settingsOpen = false;
    $('uiSettingsPanel').hidden = true;
    $('roastLessonPaused').hidden = false;
    $('roastLessonSettings').focus({ preventScroll: true });
  }
  $('roastLessonSettings').onclick = () => {
    settingsOpen = true;
    $('roastLessonPaused').hidden = true;
    $('uiSettingsPanel').hidden = false;
    $('musicVolume').focus({ preventScroll: true });
  };
  function connectTutorialSettings() {
    const back = $('uiSettingsBack');
    if (!back) return false;
    const original = back.onclick;
    back.onclick = () => {
      if (settingsOpen) closeTutorialSettings();
      else if (original) original();
    };
    return true;
  }
  if (!connectTutorialSettings()) {
    const observer = new MutationObserver(() => {
      if (connectTutorialSettings()) observer.disconnect();
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }

  // Mobile touch tap during tutorial practice (isolated from formal run)
  if (window.MobileGestures) {
    window.MobileGestures.bind(stage, {
      active: () => active && phase === 'practice' && !paused && !window.HUDConfirm?.isOpen,
      onTap: (x) => {
        const b = stage.getBoundingClientRect();
        inputFlame(x < b.left + b.width / 2 ? 'red' : 'blue');
      },
    });
  }

  // Desktop mouse click during tutorial practice
  stage.addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType === 'touch' || e.button !== 0) return;
      if (!active || phase !== 'practice' || paused || window.HUDConfirm?.isOpen) return;
      if (e.target.closest('button,a,input')) return;
      e.preventDefault();
      const b = stage.getBoundingClientRect();
      inputFlame(e.clientX < b.left + b.width / 2 ? 'red' : 'blue');
    },
    true
  );

  // Keyboard controls during tutorial
  window.addEventListener(
    'keydown',
    (event) => {
      if (window.HUDConfirm?.isOpen) return;
      if (!active) return;
      if (settingsOpen) {
        if (event.code === 'Escape') {
          event.preventDefault();
          event.stopImmediatePropagation();
          closeTutorialSettings();
        }
        return;
      }
      if (event.code === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        paused ? resume() : pause();
        return;
      }
      if (event.repeat) return;
      if (event.code === 'KeyA' || event.code === 'ArrowLeft') {
        event.preventDefault();
        event.stopImmediatePropagation();
        inputFlame('red');
      } else if (event.code === 'KeyD' || event.code === 'ArrowRight') {
        event.preventDefault();
        event.stopImmediatePropagation();
        inputFlame('blue');
      }
    },
    true
  );

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
  window.addEventListener('pagehide', () => {
    cancelLoop();
    active = false;
  });

  window.RoastTutorial = {
    present,
    explain,
    begin,
    input: inputFlame,
    pause,
    resume,
    finish,
    volume: (v) => {
      cardMusicVolume = v;
    },
    mute: (v) => {
      cardMuted = !!v;
    },
    get active() {
      return active;
    },
    get phase() {
      return phase;
    },
    get lesson() {
      return lesson;
    },
    get notes() {
      return roundToken;
    },
    get paused() {
      return paused;
    },
  };
})();
