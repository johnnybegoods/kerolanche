/* Kero Delivery — abertura temporária de Réveillon 2027. */
(() => {
  'use strict';
  const START = Date.parse('2026-12-29T00:00:00-03:00');
  const END = Date.parse('2027-01-02T00:00:00-03:00');
  const KEY = 'kero:reveillon:2027:seen';
  const SRC = '/assets/kero-reveillon-2027.mp4';
  function start() {
    const now = Date.now();
    if (now < START || now >= END || document.hidden) return;
    if (!['/', '/index.html'].includes(location.pathname) || location.hash) return;
    const params = new URLSearchParams(location.search);
    if (['testeKero','keroAtualizacao','keroRecarga'].some(k => params.has(k))) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (navigator.connection && navigator.connection.saveData) return;
    if (document.querySelector('dialog[open]')) return;
    const replay = params.get('reveillon') === '1';
    const day = new Date(now - 3 * 3600000).toISOString().slice(0,10);
    let storage;
    try {
      storage = window.localStorage;
      if (!replay && storage.getItem(KEY) === day) return;
      if (storage.getItem('kero-direct-order-v1')) return;
    } catch (_) { return; }
    const dlg = document.createElement('dialog');
    if (typeof dlg.showModal !== 'function') return;
    dlg.id = 'kero-reveillon-2027';
    dlg.setAttribute('aria-label','Abertura de Réveillon do Kero Delivery');
    const style = document.createElement('style');
    style.textContent = 'html:has(#kero-reveillon-2027[open]),body:has(#kero-reveillon-2027[open]){overflow:hidden!important}#kero-reveillon-2027{position:fixed;inset:0;margin:0;padding:0;border:0;width:100%;max-width:none;height:100%;height:100dvh;max-height:none;background:#07101e;color:#fff;overflow:hidden;z-index:2147483647}#kero-reveillon-2027::backdrop{background:#07101e}#kero-reveillon-2027 .kr-stage{position:relative;height:100%;width:100%;display:block;overflow:hidden;background:radial-gradient(ellipse,#1c3454,#07101e 72%)}#kero-reveillon-2027 video{display:block;position:absolute;inset:0;width:100%!important;height:100%!important;object-fit:contain!important;max-width:100%!important;max-height:100%!important}#kero-reveillon-2027 .kr-actions{position:absolute;display:flex;justify-content:space-between;gap:8px;left:max(12px,env(safe-area-inset-left));right:max(12px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));z-index:1}#kero-reveillon-2027 button{font:600 14px system-ui,sans-serif;min-height:44px;min-width:44px;padding:10px 15px;border:1px solid #ffffff65;border-radius:24px;background:#07101ee8;color:#fff;cursor:pointer;touch-action:manipulation;box-shadow:0 2px 12px #0005}#kero-reveillon-2027 button:focus-visible{outline:3px solid #ffd16b;outline-offset:2px}';
    dlg.innerHTML = '<div class="kr-stage"><video playsinline webkit-playsinline muted preload="auto" aria-label="Animação de Feliz 2027"></video><div class="kr-actions"><button type="button" data-kr-sound aria-label="Ativar som" aria-pressed="false">🔇 Som</button><button type="button" data-kr-skip autofocus>Pular ×</button></div></div>';
    const video = dlg.querySelector('video');
    const sound = dlg.querySelector('[data-kr-sound]');
    const skip = dlg.querySelector('[data-kr-skip]');
    video.muted = true; video.defaultMuted = true; video.playsInline = true;
    let finished = false, opened = false, loadTimer, stallTimer, hardTimer;
    function removeLoadingListeners() {
      document.removeEventListener('pointerdown', cancelBeforeOpen, true);
      document.removeEventListener('keydown', cancelBeforeOpen, true);
      document.removeEventListener('visibilitychange', cancelBeforeOpen);
    }
    function finish() {
      if (finished) return; finished = true;
      clearTimeout(loadTimer); clearTimeout(stallTimer); clearTimeout(hardTimer);
      removeLoadingListeners();
      try { video.pause(); video.removeAttribute('src'); video.load(); } catch (_) {}
      if (dlg.open) dlg.close();
      dlg.remove(); style.remove();
    }
    function cancelBeforeOpen() { if (!opened) finish(); }
    function onReady() {
      if (finished || opened) return;
      if (document.hidden || document.querySelector('dialog[open]') || Date.now() >= END) return finish();
      // Re-check after loading: another tab may already have opened the same greeting.
      try { if (!replay && storage.getItem(KEY) === day) return finish(); } catch (_) { return finish(); }
      clearTimeout(loadTimer); removeLoadingListeners();
      try { dlg.showModal(); opened = true; } catch (_) { return finish(); }
      if (!replay) { try { storage.setItem(KEY, day); } catch (_) {} }
      hardTimer = setTimeout(finish, 27000);
      try { const play = video.play(); if (play && typeof play.catch === 'function') play.catch(finish); }
      catch (_) { finish(); }
    }
    skip.addEventListener('click', finish);
    sound.addEventListener('click', () => {
      video.muted = !video.muted;
      sound.textContent = video.muted ? '🔇 Som' : '🔊 Som';
      sound.setAttribute('aria-label',video.muted?'Ativar som':'Silenciar');
      sound.setAttribute('aria-pressed',String(!video.muted));
    });
    dlg.addEventListener('cancel', e => { e.preventDefault(); finish(); });
    dlg.addEventListener('close', finish);
    video.addEventListener('ended', finish);
    video.addEventListener('error', finish);
    video.addEventListener('canplay', onReady);
    video.addEventListener('loadeddata', onReady);
    video.addEventListener('playing', () => clearTimeout(stallTimer));
    video.addEventListener('waiting', () => { if (opened && !finished) { clearTimeout(stallTimer); stallTimer = setTimeout(finish, 4000); } });
    document.addEventListener('pointerdown', cancelBeforeOpen, true);
    document.addEventListener('keydown', cancelBeforeOpen, true);
    document.addEventListener('visibilitychange', cancelBeforeOpen);
    document.head.append(style); document.body.append(dlg);
    loadTimer = setTimeout(finish, 5000);
    video.src = SRC;
    try { video.load(); } catch (_) { finish(); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once:true });
  else start();
})();
