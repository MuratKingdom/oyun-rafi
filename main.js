// Otlak Dönüşü — döngü, girdi, ses. logic.js + render.js'i bağlar.
var DT = 1 / 60;
var BEST_KEY = 'otlak-donusu-en-iyi';

function bootstrap() {
  var L = window.GameLogic, R = window.GameRender;
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var game = { state: null, input: null, view: null };
  window.GameMain.game = game;

  var best = 0;
  try { best = parseInt(localStorage.getItem(BEST_KEY), 10) || 0; } catch (e) { best = 0; }
  var audio = null, muted = false;

  function newGame() {
    game.state = L.createState(((Date.now() >>> 0) % 100000) + 1);
    game.input = { move: -1, sell: false, any: false };
    game.view = { w: canvas.width, h: canvas.height, flash: 0, shake: 0, best: best, muted: muted, floats: [], frame: 0 };
  }
  newGame();

  function ensureAudio() {
    if (audio || muted) return;
    try { var AC = window.AudioContext || window.webkitAudioContext; if (AC) audio = new AC(); } catch (e) { audio = null; }
  }
  function tone(freq, dur, type, vol) {
    if (!audio || muted) return;
    try {
      var o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
      o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(vol || 0.08, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + dur);
    } catch (e) { /* ses yoksa sessiz devam */ }
  }

  function restartIfOver() {
    if (game.state.status !== 'playing') { newGame(); return true; }
    return false;
  }
  function adjacent(dir) {
    var t = game.state.target, col = t % 3, row = Math.floor(t / 3);
    if (dir === 'left' && col > 0) return t - 1;
    if (dir === 'right' && col < 2) return t + 1;
    if (dir === 'up' && row > 0) return t - 3;
    if (dir === 'down' && row < 1) return t + 3;
    return -1;
  }

  window.addEventListener('keydown', function (e) {
    ensureAudio();
    var code = e.code || '', k = (e.key || '').toLowerCase();
    var handled = true;
    if (code === 'KeyR' || k === 'r') { newGame(); }
    else if (code === 'KeyM' || k === 'm') { muted = !muted; game.view.muted = muted; }
    else if (game.state.status !== 'playing') { if (code === 'Space' || code === 'Enter') newGame(); else handled = false; }
    else if (/^Digit[1-6]$/.test(code) || /^[1-6]$/.test(k)) { game.input.move = parseInt(code ? code.slice(5) : k, 10) - 1; }
    else if (code === 'ArrowLeft' || code === 'KeyA') game.input.move = adjacent('left');
    else if (code === 'ArrowRight' || code === 'KeyD') game.input.move = adjacent('right');
    else if (code === 'ArrowUp' || code === 'KeyW') game.input.move = adjacent('up');
    else if (code === 'ArrowDown') game.input.move = adjacent('down');
    else if (code === 'KeyS' || code === 'Space' || k === 's') { if (!e.repeat) game.input.sell = true; }
    else handled = false;
    game.input.any = true;
    if (handled && e.preventDefault) e.preventDefault();
  });
  window.addEventListener('keyup', function () {});

  canvas.addEventListener('pointerdown', function (e) {
    ensureAudio();
    if (e.preventDefault) e.preventDefault();
    if (restartIfOver()) return;
    var rect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : { left: 0, top: 0, width: canvas.width, height: canvas.height };
    var x = (e.clientX - rect.left) * canvas.width / (rect.width || canvas.width);
    var y = (e.clientY - rect.top) * canvas.height / (rect.height || canvas.height);
    game.input.any = true;
    var sr = R.sellRect();
    if (x >= sr.x && x <= sr.x + sr.w && y >= sr.y && y <= sr.y + sr.h) { game.input.sell = true; return; }
    for (var i = 0; i < 6; i++) {
      var r = R.paddockRect(i);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) { game.input.move = i; return; }
    }
  });

  function handleEvents(evs) {
    var v = game.view, s = game.state;
    evs.forEach(function (ev) {
      if (ev.type === 'sell') { tone(880, 0.12, 'triangle', 0.08); v.floats.push({ text: '+1', x: 700, y: 90, t: 1, color: '#ffd34d' }); }
      else if (ev.type === 'birth') { tone(1200, 0.05, 'sine', 0.03); }
      else if (ev.type === 'move') { tone(330, 0.08, 'square', 0.04); }
      else if (ev.type === 'death') { tone(140, 0.25, 'sawtooth', 0.08); v.flash = 1; v.floats.push({ text: '-1 koyun', x: 420, y: 90, t: 1, color: '#e0603c' }); }
      else if (ev.type === 'desert') { tone(90, 0.4, 'sawtooth', 0.1); v.shake = 0.2; v.flash = 0.6; }
      else if (ev.type === 'season') { tone(660, 0.15, 'triangle', 0.07); tone(990, 0.2, 'triangle', 0.05); }
      else if (ev.type === 'over' || ev.type === 'win') {
        tone(ev.type === 'win' ? 1320 : 110, 0.4, 'triangle', 0.1); v.shake = ev.type === 'over' ? 0.2 : 0; v.flash = ev.type === 'over' ? 1 : 0;
        if (s.score > best) { best = s.score; v.best = best; try { localStorage.setItem(BEST_KEY, String(best)); } catch (e) { /* kayıt yoksa geç */ } }
      }
    });
  }

  var acc = 0, last = null;
  function frame(now) {
    if (last === null) last = now;
    acc += Math.min(0.25, (now - last) / 1000); last = now;
    var steps = 0;
    while (acc >= DT && steps < 5) {
      L.step(game.state, game.input, DT);
      handleEvents(game.state.events);
      game.input.move = -1; game.input.sell = false; game.input.any = false;
      acc -= DT; steps++;
    }
    if (steps === 5) acc = 0;
    var v = game.view; v.frame++;
    v.flash = Math.max(0, v.flash - 0.06); v.shake = Math.max(0, v.shake - 1 / 60);
    v.floats = v.floats.filter(function (f) { f.t -= 0.03; return f.t > 0; });
    R.draw(ctx, game.state, v);
    window.requestAnimationFrame(frame);
  }
  window.requestAnimationFrame(frame);
}

if (typeof window !== 'undefined') {
  window.GameMain = { bootstrap: bootstrap };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootstrap); else bootstrap();
}
if (typeof module !== 'undefined') module.exports = { bootstrap };
