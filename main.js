// Rüzgâr Katı — döngü, girdi, ses. logic + render'ı bağlar.
var BEST_KEY = 'ruzgar-kati-best';
function bootstrap() {
  var L = window.GameLogic, R = window.GameRender;
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var DT = 1 / 60;
  var input = { action: false, restart: false };
  var view = { particles: [], shake: null, padFlash: 0, best: loadBest(), hint: 'Boşluk / tıkla-basılı tut: brülör · katmanın rüzgârıyla sürüklen · yeşil alana yavaş in' };
  var game = { state: L.createState(newSeed()), overAt: 0 };
  var audio = { ctx: null, muted: false };
  var acc = 0, last = null, shakeT = 0, burnTone = 0;

  function newSeed() { return (Math.floor(Math.random() * 1e9) + 1) >>> 0; }
  function loadBest() { try { return parseInt(localStorage.getItem(BEST_KEY), 10) || 0; } catch (e) { return 0; } }
  function saveBest(v) { try { localStorage.setItem(BEST_KEY, String(v)); } catch (e) { /* kayıt yok, oyun devam */ } }
  function ensureAudio() {
    if (audio.ctx) return;
    try { var AC = window.AudioContext || window.webkitAudioContext; if (AC) audio.ctx = new AC(); } catch (e) { audio.ctx = null; }
  }
  function tone(freq, dur, type, vol) {
    if (audio.muted || !audio.ctx) return;
    try {
      var a = audio.ctx, o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
      o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(vol || 0.15, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur);
    } catch (e) { /* sessiz devam */ }
  }
  function burst(x, y, col, n) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 120;
      view.particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: 0.6, max: 0.6, c: col });
    }
  }
  function restart() {
    game.state = L.createState(newSeed());
    view.particles = []; view.shake = null; shakeT = 0;
    input.action = false;
  }
  function handleEvents() {
    var s = game.state;
    s.events.forEach(function (e) {
      if (e === 'pad') { tone(660, 0.12, 'triangle', 0.2); tone(990, 0.18, 'triangle', 0.15); burst(s.x, s.y - 4, '#9be29b', 24); view.padFlash = 0.2; }
      else if (e === 'won') { tone(1320, 0.4, 'triangle', 0.2); burst(s.x, s.y - 30, '#fff7b0', 40); }
      else if (e === 'crash') { tone(110, 0.35, 'sawtooth', 0.25); burst(s.x, s.y - 10, '#ff8a7a', 30); shakeT = 0.2; }
      else if (e === 'land') { tone(220, 0.1, 'square', 0.1); burst(s.x, s.y, '#c9b38a', 10); }
      else if (e === 'lift') { tone(330, 0.08, 'sine', 0.1); }
      else if (e === 'over') { tone(150, 0.3, 'square', 0.15); }
    });
    s.events.length = 0;
    if (s.status !== 'playing' && !game.overAt) {
      game.overAt = 1;
      if (s.score > view.best) { view.best = s.score; saveBest(s.score); }
    }
    if (s.status === 'playing') game.overAt = 0;
  }
  function isGameKey(e) { return ['Space', 'ArrowUp', 'KeyW', 'KeyR', 'KeyM'].indexOf(e.code) >= 0 || e.key === ' ' || e.key === 'r' || e.key === 'R'; }
  function press() {
    ensureAudio();
    if (game.state.status !== 'playing') { restart(); return; }
    input.action = true;
    // Anında tepki: basıldığı karede bir mantık adımı ve çizim
    L.step(game.state, input, DT); handleEvents(); render();
  }
  window.addEventListener('keydown', function (e) {
    if (isGameKey(e) && e.preventDefault) e.preventDefault();
    if (e.repeat) return;
    if (e.code === 'KeyR' || e.key === 'r' || e.key === 'R') { ensureAudio(); restart(); render(); return; }
    if (e.code === 'KeyM' || e.key === 'm' || e.key === 'M') { audio.muted = !audio.muted; return; }
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW' || e.key === ' ') press();
  });
  window.addEventListener('keyup', function (e) {
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW' || e.key === ' ') input.action = false;
  });
  canvas.addEventListener('pointerdown', function (e) { if (e && e.preventDefault) e.preventDefault(); press(); });
  window.addEventListener('pointerup', function () { input.action = false; });
  window.addEventListener('blur', function () { input.action = false; });

  function render() {
    view.shake = shakeT > 0 ? { x: (Math.random() - 0.5) * 8, y: (Math.random() - 0.5) * 8 } : null;
    R.draw(ctx, game.state, view);
  }
  function frame(ts) {
    if (last === null) last = ts;
    var el = Math.min(0.25, (ts - last) / 1000); last = ts;
    acc += el;
    var n = 0;
    while (acc >= DT && n < 5) { L.step(game.state, input, DT); handleEvents(); acc -= DT; n++; }
    if (n === 5) acc = 0;
    shakeT = Math.max(0, shakeT - el); view.padFlash = Math.max(0, view.padFlash - el);
    view.particles = view.particles.filter(function (p) { p.life -= el; p.x += p.vx * el; p.y += p.vy * el; p.vy += 200 * el; return p.life > 0; });
    burnTone -= el;
    if (game.state.burning && burnTone <= 0) { tone(70 + Math.random() * 30, 0.12, 'sawtooth', 0.04); burnTone = 0.12; }
    render();
    window.requestAnimationFrame(frame);
  }
  window.GameMain.game = game;
  render();
  window.requestAnimationFrame(frame);
}
if (typeof window !== 'undefined') { window.GameMain = { bootstrap }; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootstrap); else bootstrap(); }
if (typeof module !== 'undefined') module.exports = { bootstrap };
