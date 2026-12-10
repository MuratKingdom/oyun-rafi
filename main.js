// Kanal Payı — döngü, girdi, ses.
function bootstrap() {
  var DT = 1 / 60, TILE = 48, OY = 56, VW = 480, VH = 440;
  var canvas = document.getElementById('c');
  var ctx = canvas.getContext('2d');
  var L = window.GameLogic, R = window.GameRender;
  var state = L.createState((Date.now() & 0x7fffffff) || 7);
  var best = 0, muted = false, actx = null;
  try { best = parseInt(localStorage.getItem('kanal-payi-best'), 10) || 0; } catch (e) { best = 0; }
  var KEYS = ['left', 'right', 'up', 'down', 'action', 'restart', 'tool1', 'tool2', 'toggle', 'remove'];
  var held = {};
  KEYS.forEach(function (k) { held[k] = false; });
  var queue = []; // her adımda tek tuş işlenir, hızlı basışlar kaybolmaz
  var tap = null, shake = 0, particles = [];
  var view = { tile: TILE, ox: 0, oy: OY, w: VW, h: VH, shake: 0, particles: particles, best: 0, muted: false };

  function initAudio() {
    if (actx) return;
    try { var AC = window.AudioContext || window.webkitAudioContext; if (AC) actx = new AC(); } catch (e) { actx = null; }
  }
  function beep(freq, dur, type, vol) {
    if (muted || !actx) return;
    try {
      var o = actx.createOscillator(), g = actx.createGain();
      o.type = type || 'square'; o.frequency.value = freq;
      g.gain.value = vol || 0.05;
      o.connect(g); g.connect(actx.destination);
      o.start(); g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
      o.stop(actx.currentTime + dur);
    } catch (e) { /* sessiz devam */ }
  }
  function burst(cx, cy, color, n) {
    for (var i = 0; i < n; i++) {
      var a = i * 2.4 + cx, sp = 40 + (i * 37) % 90;
      particles.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, life: 0.5, c: color });
    }
  }
  function handle(evs) {
    for (var i = 0; i < evs.length; i++) {
      var e = evs[i], px = state.cx * TILE + TILE / 2, py = OY + state.cy * TILE + TILE / 2;
      if (e === 'canal') { beep(420, 0.08, 'triangle'); burst(px, py, '#6ab8ff', 8); }
      else if (e === 'field') { beep(560, 0.1, 'square'); burst(px, py, '#7ad35a', 10); }
      else if (e === 'remove') beep(200, 0.08, 'square');
      else if (e === 'nope' || e === 'poor') { beep(120, 0.06, 'sawtooth'); shake = 0.08; }
      else if (e === 'tax') { beep(740, 0.2, 'sine'); burst(VW / 2, 16, '#d9a441', 14); }
      else if (e === 'lose') { beep(90, 0.4, 'sawtooth'); shake = 0.2; }
      else if (e === 'win') beep(880, 0.4, 'sine');
    }
  }
  function keyName(e) {
    var k = String(e.key || '').toLowerCase();
    if (k === 'arrowleft' || k === 'a') return 'left';
    if (k === 'arrowright' || k === 'd') return 'right';
    if (k === 'arrowup' || k === 'w') return 'up';
    if (k === 'arrowdown' || k === 's') return 'down';
    if (k === ' ' || k === 'spacebar' || k === 'enter' || k === 'x') return 'action';
    if (k === 'r') return 'restart';
    if (k === '1') return 'tool1';
    if (k === '2') return 'tool2';
    if (k === 'tab' || k === 'q') return 'toggle';
    if (k === 'backspace' || k === 'delete' || k === 'e') return 'remove';
    if (k === 'm') return 'mute';
    return null;
  }
  window.addEventListener('keydown', function (e) {
    var n = keyName(e);
    if (!n) return;
    if (e.preventDefault) e.preventDefault();
    initAudio();
    if (n === 'mute') { muted = !muted; return; }
    held[n] = true; if (queue.length < 12) queue.push(n);
  });
  window.addEventListener('keyup', function (e) {
    var n = keyName(e);
    if (n && n !== 'mute') held[n] = false;
  });
  canvas.addEventListener('pointerdown', function (e) {
    initAudio();
    var r = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : { left: 0, top: 0, width: VW, height: VH };
    var x = (e.clientX - r.left) * VW / (r.width || VW), y = (e.clientY - r.top) * VH / (r.height || VH);
    var ty = Math.floor((y - OY) / TILE);
    if (state.status !== 'playing') tap = { x: -1, y: -1 };
    else if (ty >= state.H) tap = { tool: x < VW / 2 ? 2 : 3 };
    else if (ty >= 0) tap = { x: Math.floor(x / TILE), y: ty };
    else tap = null;
  });

  var acc = 0, last = null;
  function frame(ts) {
    if (last === null) last = ts;
    acc += Math.min(0.25, (ts - last) / 1000); last = ts;
    var n = 0;
    while (acc >= DT && n < 5) {
      var inp = { tap: tap };
      if (queue.length) inp[queue.shift()] = true;
      L.step(state, inp, DT);
      tap = null;
      handle(state.events);
      acc -= DT; n++;
    }
    if (n === 5) acc = 0;
    if (state.score > best) {
      best = state.score;
      try { localStorage.setItem('kanal-payi-best', String(best)); } catch (e) { /* kayıt yok */ }
    }
    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i]; p.x += p.vx * DT * n; p.y += p.vy * DT * n; p.vy += 200 * DT * n; p.life -= DT * n;
      if (p.life <= 0) particles.splice(i, 1);
    }
    shake = Math.max(0, shake - DT * n);
    view.shake = shake; view.best = best; view.muted = muted;
    R.draw(ctx, state, view);
    window.requestAnimationFrame(frame);
  }
  window.requestAnimationFrame(frame);
  return { getState: function () { return state; } };
}
if (typeof window !== 'undefined') {
  window.GameMain = { bootstrap: bootstrap };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootstrap); else bootstrap();
}
if (typeof module !== 'undefined') module.exports = { bootstrap: bootstrap };
