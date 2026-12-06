(function () {
  'use strict';

  const style = document.createElement('style');
  style.textContent =
    '.native-world #stage{width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;display:block;object-fit:contain;border-radius:0;outline:none;touch-action:none}';
  document.head.append(style);

  const game = () => window.__roastGame;
  const audioTimeoutMs = 12000;

  async function withAudioDeadline(g, startup, isCurrent = () => true) {
    let timer;
    try {
      return await Promise.race([
        startup,
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error('Grill audio loading timed out')), audioTimeoutMs);
        }),
      ]);
    } catch (error) {
      if (isCurrent()) g.stop();
      throw error;
    } finally {
      clearTimeout(timer);
    }
  }

  window.LevelUIAdapter = {
    settings(values) {
      game()?.applySettings(values);
      if (values && typeof values.music === 'number') {
        window.RoastTutorial?.volume?.(values.music / 100);
      }
    },
    ready() {
      return !!game()?.state.assetsReady;
    },
    error() {
      return game()?.state.assetError || null;
    },
    stop() {
      game()?.stop();
    },
    async prepare() {
      const g = game();
      if (!g) throw new Error('Level 4 engine not ready');
      await g.prepareAudio();
    },
    async start() {
      const g = game();
      if (!g) throw new Error('Grill engine not ready');
      await withAudioDeadline(g, g.start());
    },
    async startTutorial(lesson, mode, isCurrent) {
      const g = game();
      if (!g) throw new Error('Grill engine not ready');
      await withAudioDeadline(g, (async () => {
        await g.prepareAudio();
        if (isCurrent()) await g.startTutorialRound(lesson, mode);
      })(), isCurrent);
    },
    input(direction) {
      const g = game();
      if (!g) return;
      if (direction === 'left') g.pressA();
      else if (direction === 'right') g.pressD();
    },
    async pause() {
      await game()?.pause();
    },
    async resume() {
      await game()?.resume();
    },
    mute(value) {
      game()?.setMuted(!!value);
      window.RoastTutorial?.mute?.(!!value);
    },
    snapshot() {
      const g = game();
      if (!g) {
        return {
          score: 0,
          hits: 0,
          total: 0,
          combo: 0,
          results: [],
          progress: 0,
          finished: false,
          event: null,
        };
      }
      const s = g.getSnapshot();
      const labels = Array.isArray(s.judgmentLabels) && s.judgmentLabels.length === s.results.length
        ? [...s.judgmentLabels]
        : s.results.map((x) => (x === 'hit' ? 'on-beat' : 'too-late'));
      if (s.finished && s.total > labels.length) {
        while (labels.length < s.total) labels.push('too-late');
      }
      return { ...s, judgmentLabels: labels, offBeat: g.state.stats.receiptExtras };
    },
  };
})();
