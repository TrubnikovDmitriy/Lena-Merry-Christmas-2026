// Boot: title screen, toolbar buttons, debug shortcuts.
(function () {
  'use strict';
  const G = window.Game;
  const game = new G.Engine();
  G.game = game;

  const params = new URLSearchParams(window.location.search);
  // Dev shortcut: index.html?scene=apartment skips the title screen.
  const startScene = params.get('scene');

  const title = document.getElementById('title');
  const start = (sceneId, fromGesture) => {
    if (fromGesture) {
      G.audio.unlock();
      G.audio.click();
    }
    G.audio.startMusic(); // starts now, or on the first click if audio is still locked
    title.classList.add('hidden');
    game.paused = false;
    game.goto(G.scenes[sceneId] ? sceneId : 'apartment');
  };

  document.getElementById('btn-start').addEventListener('click', () => start('apartment', true));

  if (startScene && G.scenes[startScene]) start(startScene);

  const soundBtn = document.getElementById('btn-sound');
  soundBtn.addEventListener('click', () => {
    G.audio.unlock();
    G.audio.setSfxMuted(!G.audio.sfxMuted);
    soundBtn.textContent = G.audio.sfxMuted ? '\u{1F507}' : '\u{1F50A}';
    soundBtn.classList.toggle('off', G.audio.sfxMuted);
  });

  const musicBtn = document.getElementById('btn-music');
  musicBtn.addEventListener('click', () => {
    G.audio.unlock();
    G.audio.setMusicMuted(!G.audio.musicMuted);
    musicBtn.classList.toggle('off', G.audio.musicMuted);
  });

  const fsBtn = document.getElementById('btn-fullscreen');
  const root = document.documentElement;
  if (!root.requestFullscreen && !root.webkitRequestFullscreen) fsBtn.classList.add('hidden');
  fsBtn.addEventListener('click', () => {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    } else {
      const req = root.requestFullscreen || root.webkitRequestFullscreen;
      const p = req.call(root);
      // Lock landscape on phones where supported (ignored elsewhere).
      if (p && p.then && screen.orientation && screen.orientation.lock) {
        p.then(() => screen.orientation.lock('landscape').catch(() => {}));
      }
    }
  });
})();
