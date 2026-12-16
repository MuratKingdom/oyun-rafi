'use strict';
// Döngü, girdi ve ses; logic + render'ı bağlar.
function bootstrap() {
  var DT = 1 / 60;
  var L = window.GameLogic, R = window.GameRender;
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var input = { left: false, right: false, up: false, down: false, action: false, restart: false, angle: null, power: null };
  var muted = false, actx = null, best = 0, last = null, acc = 0, dragging = false;
  try { best = Number(localStorage.getItem('tekatis-best')) || 0; } catch (e) { best = 0; }

  function newSeed() { return (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0; }
  var state = L.createState(newSeed());

  function audio() {
    if (actx || muted) return actx;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) actx = new AC();
    } catch (e) { actx = null; }
    return actx;
  }
  function beep(freq, dur, type) {
    if (muted) return;
    try {
      var a = audio();
      if (!a) return;
      var o = a.createOscillator(), g = a.createGain();
      o.type = type || 'square';
      o.frequency.value = freq;
      g.gain.value = 0.06;
      o.connect(g); g.connect(a.destination);
      o.start();
      o.stop(a.currentTime + dur);
    } catch (e) { /* sessiz devam */ }
  }
  function saveBest() {
    if (state.score > best) {
      best = state.score;
      try { localStorage.setItem('tekatis-best', String(best)); } catch (e) { /* kayıt yok */ }
    }
  }
  function reset() { state = L.createState(newSeed()); beep(500, 0.06); }

  function keyMap(e) {
    var k = e.key;
    if (k === 'ArrowUp' || k === 'w' || k === 'W') return 'up';
    if (k === 'ArrowDown' || k === 's' || k === 'S') return 'down';
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') return 'left';
    if (k === 'ArrowRight' || k === 'd' || k === 'D') return 'right';
    if (k === ' ' || k === 'Enter' || e.code === 'Space') return 'action';
    if (k === 'r' || k === 'R' || e.code === 'KeyR') return 'restart';
    if (k === 'm' || k === 'M') return 'mute';
    return null;
  }
  window.addEventListener('keydown', function (e) {
    var m = keyMap(e);
    if (!m) return;
    if (e.preventDefault) e.preventDefault();
    audio();
    setTouch(false);
    if (m === 'mute') { muted = !muted; return; }
    if (m === 'action' || m === 'restart') { if (!e.repeat) input[m] = true; return; }
    input[m] = true;
  });
  window.addEventListener('keyup', function (e) {
    var m = keyMap(e);
    if (m && m !== 'action' && m !== 'restart' && m !== 'mute') input[m] = false;
  });

  // Dokunma/fare: parmağın konumu değil, SÜRÜKLEME vektörü nişan alır (yön = açı, uzunluk = güç).
  // Eşikten kısa sürükleme ateş etmez; yanlışlıkla dokunuş tek hakkı yakmaz.
  var touch = false, drag = null, msg = '', msgT = 0;
  try { touch = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches); } catch (e) { touch = false; }
  var help = document.getElementById('yardim');
  function setHelp() {
    if (help) help.textContent = touch
      ? 'Sürükle ve bırak: yön = açı, uzunluk = güç · kısa dokunuş ateş etmez · tek atış hakkın var'
      : 'Yukarı/Aşağı: açı · Sol/Sağ: güç · Boşluk: ateş (ya da sürükle-bırak) · R: yeniden · M: ses · tek atış hakkın var';
  }
  setHelp();
  function setTouch(v) { if (v !== touch) { touch = v; setHelp(); } }
  function dragAim(e) {
    var r = L.aimFromDrag(e.clientX - drag.x, e.clientY - drag.y);
    drag.ok = !!r;
    if (r) { input.angle = r.angle; input.power = r.power; }
  }
  canvas.addEventListener('pointerdown', function (e) {
    audio();
    if (e.pointerType === 'touch') setTouch(true); else if (e.pointerType === 'mouse') setTouch(false);
    dragging = true; drag = { x: e.clientX, y: e.clientY, ok: false };
  });
  canvas.addEventListener('pointermove', function (e) { if (dragging) dragAim(e); });
  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    if (state.status !== 'playing') { input.action = true; return; }
    if (e && typeof e.clientX === 'number') dragAim(e);
    if (drag.ok) { input.action = true; return; } // açı/güç dragAim'den, bu karede ateşlenir
    input.angle = null; input.power = null;
    if (state.phase === 'aim') { msg = 'Sürükle ve bırak: kısa dokunuş ateş etmez'; msgT = 2; }
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', function () { dragging = false; input.angle = null; input.power = null; });

  // Dikey telefonda canvas'ın altına bilgi paneli eklenir (yazılar oyun alanına binmesin).
  var view = { best: 0, muted: false, touch: false, scale: 1, h: 400, msg: '', preview: null };
  function layout() {
    var w = window.innerWidth || 900, h = window.innerHeight || 400;
    var want = (w < 700 && h > w) ? 680 : 400;
    if (canvas.height !== want) canvas.height = want;
    var cw = canvas.clientWidth || (canvas.getBoundingClientRect && canvas.getBoundingClientRect().width) || 900;
    view.scale = cw / 900;
    view.h = canvas.height;
  }
  layout();
  window.addEventListener('resize', layout);

  function frame(t) {
    if (last === null) last = t;
    acc += Math.min(0.25, (t - last) / 1000);
    last = t;
    if (input.restart || (input.action && state.status !== 'playing' && state.overTime > 0.4)) {
      reset();
      input.restart = false; input.action = false; input.angle = null; input.power = null;
    }
    var n = 0;
    while (acc >= DT && n < 5) {
      var ph = state.phase, st = state.status, cl = state.cleared;
      L.step(state, input, DT);
      if (input.action) { input.action = false; }
      if (!dragging) { input.angle = null; input.power = null; }
      if (ph === 'aim' && state.phase === 'flight') beep(180, 0.12, 'sawtooth');
      if (state.cleared > cl) beep(760, 0.15, 'square');
      if (st === 'playing' && state.status === 'over') { beep(110, 0.3, 'sawtooth'); saveBest(); }
      if (st === 'playing' && state.status === 'won') { beep(980, 0.4, 'square'); saveBest(); }
      acc -= DT; n++;
    }
    if (n === 5) acc = 0;
    if (msgT > 0) { msgT -= n * DT; if (msgT <= 0) msg = ''; }
    if (state.phase !== 'aim') msg = '';
    layout();
    view.best = best; view.muted = muted; view.touch = touch; view.msg = msg;
    view.preview = L.preview(state);
    R.draw(ctx, state, view);
    window.requestAnimationFrame(frame);
  }
  window.requestAnimationFrame(frame);
  return { getState: function () { return state; } };
}

if (typeof window !== 'undefined') {
  window.GameMain = { bootstrap: bootstrap };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootstrap);
  else bootstrap();
}
if (typeof module !== 'undefined') module.exports = { bootstrap: bootstrap };
