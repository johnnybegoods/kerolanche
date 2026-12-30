/* Kero Delivery — abertura temporária de Réveillon 2027. */
(() => {
  'use strict';
  const START = Date.parse('2026-12-29T00:00:00-03:00');
  const END = Date.parse('2027-01-02T00:00:00-03:00');
  const KEY = 'kero:reveillon:2027:played:v2';
  const SRC = '/assets/kero-reveillon-2027.mp4?v=2';
  function start() {
    const now = Date.now();
    if (now < START || now >= END || document.hidden) return;
    if (!['/', '/index.html'].includes(location.pathname) || location.hash) return;
    const params = new URLSearchParams(location.search);
    if (['testeKero','keroAtualizacao','keroRecarga'].some(k => params.has(k))) return;
    if (document.querySelector('dialog[open]')) return;
    const replay = params.get('reveillon') === '1';
    const reduced = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const saveData = Boolean(navigator.connection && navigator.connection.saveData);
    if (!replay && (reduced || saveData)) return;
    const day = new Date(now - 3 * 3600000).toISOString().slice(0,10);
    let storage = null;
    try {
      storage = window.localStorage;
      if (!replay && (storage.getItem(KEY) === day || storage.getItem('kero-direct-order-v1'))) return;
    } catch (_) {
      if (!replay) {
        try { storage = window.sessionStorage; if (storage.getItem(KEY) === day) return; }
        catch (_) { return; }
      }
    }
    const dlg = document.createElement('dialog');
    if (typeof dlg.showModal !== 'function') return;
    dlg.id = 'kero-reveillon-2027';
    dlg.setAttribute('aria-label','Abertura de Réveillon do Kero Delivery');
    const style = document.createElement('style');
    style.textContent = 'html:has(#kero-reveillon-2027[open]),body:has(#kero-reveillon-2027[open]){overflow:hidden!important}#kero-reveillon-2027{position:fixed;inset:0;margin:0;padding:0;border:0;width:100%;max-width:none;height:100%;height:100dvh;max-height:none;background:#07101e;color:#fff;overflow:hidden;z-index:2147483647}#kero-reveillon-2027::backdrop{background:#07101e}#kero-reveillon-2027 .kr-stage{position:relative;height:100%;width:100%;display:block;overflow:hidden;background:radial-gradient(ellipse,#1c3454,#07101e 72%)}#kero-reveillon-2027 video{display:block;position:absolute;inset:0;width:100%!important;height:100%!important;object-fit:contain!important;max-width:100%!important;max-height:100%!important}#kero-reveillon-2027 .kr-actions{position:absolute;display:flex;justify-content:space-between;gap:8px;left:max(12px,env(safe-area-inset-left));right:max(12px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));z-index:1}#kero-reveillon-2027 button{font:600 14px system-ui,sans-serif;min-height:44px;min-width:44px;padding:10px 15px;border:1px solid #ffffff65;border-radius:24px;background:#07101ee8;color:#fff;cursor:pointer;touch-action:manipulation;box-shadow:0 2px 12px #0005}#kero-reveillon-2027 button:focus-visible{outline:3px solid #ffd16b;outline-offset:2px}#kero-reveillon-2027 .kr-play{position:absolute;z-index:2;left:50%;top:50%;transform:translate(-50%,-50%);white-space:nowrap;background:#07101ef0;padding:14px 22px;font-size:16px}#kero-reveillon-2027 .kr-play[hidden]{display:none!important}';
    dlg.innerHTML = '<div class="kr-stage"><video playsinline webkit-playsinline muted preload="auto" poster="/assets/kero-reveillon-2027-poster.jpg?v=2" aria-label="Animação de Feliz 2027"></video><div class="kr-actions"><button type="button" data-kr-sound aria-label="Ativar som" aria-pressed="false">🔇 Som</button><button type="button" data-kr-skip autofocus>Pular ×</button></div><button class="kr-play" type="button" data-kr-play>▶ Assistir</button></div>';
    const video = dlg.querySelector('video');
    const sound = dlg.querySelector('[data-kr-sound]');
    const skip = dlg.querySelector('[data-kr-skip]');
    const playButton = dlg.querySelector('[data-kr-play]');
    video.defaultMuted = true; video.muted = true; video.playsInline = true;
    let finished = false, started = false, loadTimer, stallTimer, hardTimer;
    function remember() {
      if (!replay) { try { storage?.setItem(KEY, day); } catch (_) {} }
    }
    function finish(mark) {
      if (finished) return; finished = true;
      if (mark === true) remember();
      clearTimeout(loadTimer); clearTimeout(stallTimer); clearTimeout(hardTimer);
      try { video.pause(); video.removeAttribute('src'); video.load(); } catch (_) {}
      if (dlg.open) dlg.close();
      dlg.remove(); style.remove();
    }
    function offerPlay() {
      if (finished || started) return;
      playButton.hidden = false;
      clearTimeout(loadTimer);
      loadTimer = setTimeout(() => finish(false), replay ? 60000 : 15000);
    }
    function tryPlay() {
      if (finished) return;
      clearTimeout(loadTimer);
      loadTimer = setTimeout(offerPlay, 5000);
      try {
        const p = video.play();
        if (p && typeof p.catch === 'function') p.catch(offerPlay);
      } catch (_) { offerPlay(); }
    }
    skip.addEventListener('click', () => finish(true));
    playButton.addEventListener('click', tryPlay);
    sound.addEventListener('click', () => {
      video.muted = !video.muted;
      sound.textContent = video.muted ? '🔇 Som' : '🔊 Som';
      sound.setAttribute('aria-label',video.muted?'Ativar som':'Silenciar');
      sound.setAttribute('aria-pressed',String(!video.muted));
      if (video.paused) tryPlay();
    });
    dlg.addEventListener('cancel', e => { e.preventDefault(); finish(true); });
    dlg.addEventListener('close', () => finish(false));
    video.addEventListener('ended', () => finish(true));
    video.addEventListener('error', () => finish(false));
    video.addEventListener('playing', () => {
      if (finished) return;
      clearTimeout(loadTimer); clearTimeout(stallTimer);
      playButton.hidden = true;
      if (!started) {
        started = true;
        remember();
        hardTimer = setTimeout(() => finish(false), 29000);
      }
    });
    video.addEventListener('waiting', () => {
      if (started && !finished) {
        clearTimeout(stallTimer);
        stallTimer = setTimeout(() => finish(false), 5000);
      }
    });
    // Safari no iPhone pode não carregar/reproduzir vídeo oculto. A janela
    // precisa estar visível primeiro, com saída imediata e reprodução manual.
    document.head.append(style); document.body.append(dlg);
    try { dlg.showModal(); } catch (_) { return finish(false); }
    video.src = SRC;
    try { video.load(); } catch (_) { return finish(false); }
    if (reduced || saveData) offerPlay(); else tryPlay();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once:true });
  else start();
})();
