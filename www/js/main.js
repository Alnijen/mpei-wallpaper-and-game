'use strict';

/* =====================================================================
   ЗАПУСК СЦЕНЫ МЭИ И ИНТЕГРАЦИЯ С ELECTRON / CAPACITOR / PWA (iOS)
   ===================================================================== */
function initWallpaper() {
  const scene = new MpeiDesktopWallpaper();
  window.__mpeiScene = scene;

  // Поддержка системной кнопки «Назад» на Android (Capacitor)
  document.addEventListener('backbutton', (e) => {
    if (!scene.settingsOverlay.classList.contains('is-hidden')) {
      e.preventDefault();
      scene.toggleSettings(false);
      return;
    }
    if (scene.appMode === 'game' && scene.state === 'playing') {
      e.preventDefault();
      scene.togglePause(true);
    } else if (scene.appMode === 'game' && scene.state === 'paused') {
      e.preventDefault();
      scene.togglePause(false);
    }
  });

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    scene.update(dt);
    scene.render();
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initWallpaper);
} else {
  initWallpaper();
}

// Регистрация офлайн-воркера для веб-приложения (iPhone / мобильный браузер по http/https)
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
