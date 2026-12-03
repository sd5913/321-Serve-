(() => {
  'use strict';

  const base = new URL('../audio/ui-sounds/', document.currentScript.src);
  const clips = Object.fromEntries(['switch', 'pause', 'start', 'count', 'go', 'button', 'print', 'stamp'].map(name => {
    const clip = new Audio(new URL(name + '.wav', base).href);
    clip.preload = 'auto';
    return [name, clip];
  }));
  const navigationKey = '321-serve-ui-cue';

  function muted() {
    return !!document.querySelector('#sound[aria-pressed="true"], #uiSound[aria-pressed="true"]');
  }

  function play(name, { carry = false, offset = 0 } = {}) {
    const clip = clips[name];
    if (!clip || muted()) return;
    clip.volume = Number(document.getElementById('sfxVolume')?.value ?? 65) / 100;
    if (clip.volume === 0) return;
    if (carry) {
      // A full page navigation stops this document's audio. Continue any remaining tail on arrival.
      try {
        sessionStorage.setItem(navigationKey, JSON.stringify({ name, startedAt: Date.now() }));
      } catch { /* The sound still plays on the current page when storage is unavailable. */ }
    }
    clip.currentTime = offset;
    clip.play().catch(() => {});
  }

  function toggle() {
    if (muted()) Object.values(clips).forEach(clip => clip.pause());
    else play('button');
  }

  function stop(name) {
    clips[name]?.pause();
  }

  window.UISounds = Object.freeze({ play, stop, toggle });
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0) return;
    const control = event.target.closest('button, a[href], [role="button"]');
    if (!control || control.matches(':disabled, [aria-disabled="true"], [data-direction], [data-ui-sound="manual"]')) return;
    play(control.dataset.uiSound || 'button', {
      carry: control.hasAttribute('data-ui-carry') && !(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
    });
  }, true);

  try {
    const previous = JSON.parse(sessionStorage.getItem(navigationKey));
    sessionStorage.removeItem(navigationKey);
    if (previous) {
      const offset = (Date.now() - previous.startedAt) / 1000;
      if (offset >= 0 && offset < 0.39) play(previous.name, { offset });
    }
  } catch { /* The destination can play its own sounds even when storage is unavailable. */ }
})();
