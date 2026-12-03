(() => {
  'use strict';

  if (location.protocol !== 'file:') {
    import('./game.js?v=local-integrated-20261203-4').catch(error => {
      document.getElementById('nativeLayer').dataset.runtime = 'error';
      console.error('[Level 4 module error]', error);
    });
    return;
  }

  // The engine needs an HTTP origin for modules and the SuperSonic AudioWorklet.
  const stage = document.getElementById('levelScreen');
  const message = document.getElementById('uiEntryMessage');
  const localGame = new URL('http://127.0.0.1:4104/level04/index.html');
  localGame.search = location.search;
  stage.dataset.entryState = 'checking-local-server';
  message.textContent = 'Connecting to the local game server…';

  async function connect() {
    const probe = new AbortController();
    const timeout = setTimeout(() => probe.abort(), 2500);
    try {
      const response = await fetch(new URL('_ready', localGame), {
        cache: 'no-store', credentials: 'omit', signal: probe.signal
      });
      if (response.ok && await response.text() === '321-serve-level04') {
        location.replace(localGame.href);
        return;
      }
    } catch {
      // A stopped or inaccessible local server is recoverable from this screen.
    } finally {
      clearTimeout(timeout);
    }

    const link = document.createElement('a');
    link.href = localGame.href;
    link.textContent = 'Open local Level 4';
    stage.dataset.entryState = 'local-server-required';
    message.replaceChildren('Level 4 needs the local server. Run ', 'node level04/server.cjs',
      ' from the game folder, then choose ', link, '.');
  }

  connect();
})();
