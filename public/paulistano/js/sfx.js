/* ==========================================================================
   Efeitos sonoros gerados pelo navegador (Web Audio), sem arquivos de áudio.
   O navegador só libera som depois de um clique/tecla: chame SFX.unlock()
   dentro do clique em "Entrar". Botão [data-sfx-toggle] liga/desliga.
   ========================================================================== */
(() => {
  'use strict';
  let ctx = null, master = null, noiseBuf = null;
  let on = true;
  try { on = localStorage.getItem('sfx') !== 'off'; } catch (_) { /* sem armazenamento */ }
  const phone = window.matchMedia && matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600;

  function init() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = .55; master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return true;
  }
  const ok = () => on && !phone && ctx && ctx.state === 'running';
  function noise(t, dur, f0, f1, q, vol, type = 'bandpass') {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.012, dur * .2)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
  }
  function tone(t, dur, f0, f1, vol, type = 'sine') {
    const o = ctx.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .02);
  }

  const SFX = {
    unlock() { if (!init()) return; if (ctx.state !== 'running') ctx.resume().catch(() => {}); },
    // obturador de câmera: dois cliques secos (abre e fecha a cortina)
    shutter(v = 1) {
      if (!ok()) return; const t = ctx.currentTime;
      noise(t, .035, 5200, 2600, 1.2, .5 * v); tone(t, .02, 1900, 900, .12 * v, 'square');
      noise(t + .055, .045, 3800, 1800, 1.4, .38 * v); tone(t + .055, .025, 1500, 700, .09 * v, 'square');
    },
    // passagem de ar
    whoosh(dur = .7, v = 1) {
      if (!ok()) return; const t = ctx.currentTime;
      noise(t, dur, 320, 2600, .9, .35 * v);
    },
    swish(v = 1) {
      if (!ok()) return; const t = ctx.currentTime;
      noise(t, .45, 2400, 500, 1.1, .3 * v);
    },
    // bola de beach tennis batendo na areia/raquete: "ploc" curto e grave
    ploc(v = 1) {
      if (!ok()) return; const t = ctx.currentTime;
      tone(t, .14, 520, 150, .55 * v); tone(t, .05, 1400, 600, .12 * v, 'triangle');
      noise(t, .06, 1200, 400, 1.5, .25 * v);
    },
    toggle() {
      on = !on;
      try { localStorage.setItem('sfx', on ? 'on' : 'off'); } catch (_) { /* */ }
      if (on) SFX.unlock();
      document.querySelectorAll('[data-sfx-toggle]').forEach(b => b.classList.toggle('mute', !on));
      return on;
    },
    get on() { return on; },
  };
  window.SFX = SFX;
  // qualquer primeiro clique/tecla libera o áudio (passador de slides, setas)
  ['pointerdown', 'keydown', 'touchend'].forEach(ev => addEventListener(ev, () => SFX.unlock(), { capture: true, passive: true }));
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-sfx-toggle]').forEach(b => {
      b.classList.toggle('mute', !on);
      if (phone) b.style.display = 'none';
      b.addEventListener('click', e => { e.stopPropagation(); SFX.toggle(); });
    });
  });
})();
