(() => {
  'use strict';

  if (location.protocol !== 'file:') {
    import('./game.js?v=audio-loading-recovery').catch(error => {
      document.getElementById('nativeLayer').dataset.runtime = 'error';
      console.error('[Level 4 module error]', error);
    });
    return;
  }

  // Classic scripts can load from file://; packed modules and audio run from local blobs.
  const runtime=document.createElement('script');
  runtime.src='file-runtime.js?v=audio-loading-recovery';
  runtime.onerror=()=>{
    document.getElementById('nativeLayer').dataset.runtime='error';
    document.getElementById('uiEntryMessage').textContent='The local game package is incomplete. Please extract the whole downloaded folder.';
  };
  document.head.append(runtime);
})();
