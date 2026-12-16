// Yörünge Avı — döngü, girdi, ses.
(function () {
  var DT = 1 / 60, KEY_BEST = 'yorunge-avi-rekor';
  function bootstrap() {
    var L = window.GameLogic, R = window.GameRender;
    var canvas = document.getElementById('c'), ctx = canvas.getContext('2d');
    var input = { action: false, brake: false };
    var seed = 1 + Math.floor(Math.random() * 1e9);
    var state = L.createState(seed);
    var view = { touch: false, w: canvas.width, h: canvas.height, C: L.C, best: 0, muted: false, shake: 0, flash: 0, particles: [], trail: [], path: [] };
    var overAt = 0, clock = 0;
    try { view.touch = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches); } catch (e) { view.touch = false; }
    var help = document.getElementById('yardim');
    function setHelp() {
      if (help) help.textContent = view.touch
        ? 'Sağ yarıya basılı tut: hızlan · sol yarıya: yavaşla · hızlanınca yörüngenin karşı tarafı yükselir'
        : 'Boşluk/↑: hızlan · ↓/Shift: yavaşla (basılı tut) · R: yeniden · M: ses · hızlanınca yörüngenin karşı tarafı yükselir';
    }
    function setTouch(v) { if (v !== view.touch) { view.touch = v; setHelp(); } }
    setHelp();
    try { view.best = parseInt(localStorage.getItem(KEY_BEST), 10) || 0; } catch (e) { view.best = 0; }

    var ac = null, burnOsc = null;
    function audio() {
      if (ac || view.muted) return ac;
      try { var A = window.AudioContext || window.webkitAudioContext; if (A) ac = new A(); } catch (e) { ac = null; }
      return ac;
    }
    function tone(f, d, type, vol) {
      if (view.muted || !ac) return;
      try {
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = type || 'sine'; o.frequency.value = f; g.gain.value = vol || 0.08;
        g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + d);
        o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + d);
      } catch (e) {}
    }
    function burst(x, y, n, c) {
      for (var i = 0; i < n; i++) {
        var a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 120;
        view.particles.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.6, c: c });
      }
    }
    function restart() {
      seed = (seed + 1) >>> 0; state = L.createState(seed);
      view.particles.length = 0; view.trail.length = 0; view.shake = 0;
      input.action = input.brake = false;
    }
    function saveBest() {
      if (state.score > view.best) { view.best = state.score; try { localStorage.setItem(KEY_BEST, String(view.best)); } catch (e) {} }
    }
    function handleEvents() {
      for (var i = 0; i < state.events.length; i++) {
        var e = state.events[i];
        if (e === 'collect') { burst(state.x, state.y, 18, '109,255,176'); view.flash = 0.12; tone(660 + state.score * 30, 0.18, 'triangle', 0.1); }
        else if (e === 'burn') tone(140, 0.08, 'square', 0.03);
        else if (e === 'over') { burst(state.x, state.y, 30, '255,120,90'); view.shake = 8; tone(110, 0.4, 'sawtooth', 0.09); saveBest(); overAt = clock; }
        else if (e === 'win') { burst(state.x, state.y, 40, '255,230,120'); tone(880, 0.5, 'triangle', 0.1); saveBest(); overAt = clock; }
      }
      state.events.length = 0;
    }
    var GAME_KEYS = { ' ': 1, ArrowUp: 1, ArrowDown: 1, w: 1, W: 1, s: 1, S: 1, Shift: 1 };
    function tryRestart() { if (state.status !== 'playing' && clock - overAt > 0.25) { restart(); return true; } return false; }
    window.addEventListener('keydown', function (e) {
      audio();
      if (GAME_KEYS[e.key] || e.key === 'r' || e.key === 'R') { if (e.preventDefault) e.preventDefault(); }
      if (e.key === 'm' || e.key === 'M') { view.muted = !view.muted; return; }
      if (GAME_KEYS[e.key]) setTouch(false);
      if (e.key === 'r' || e.key === 'R' || e.code === 'KeyR') { restart(); return; } // oyun sırasında da
      if (state.status !== 'playing') { if (e.key === ' ' && !e.repeat) tryRestart(); return; }
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') input.action = true;
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S' || e.key === 'Shift') input.brake = true;
    });
    window.addEventListener('keyup', function (e) {
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') input.action = false;
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S' || e.key === 'Shift') input.brake = false;
    });
    // dokunma/tıklama: ekranın sağ yarısı hızlan, sol yarısı yavaşla
    canvas.addEventListener('pointerdown', function (e) {
      audio();
      if (e.preventDefault) e.preventDefault();
      if (e.pointerType === 'touch') setTouch(true); else if (e.pointerType === 'mouse') setTouch(false);
      if (tryRestart()) return;
      var r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
      if (x >= 0.5) input.action = true; else input.brake = true;
    });
    function release() { input.action = false; input.brake = false; }
    canvas.addEventListener('pointerup', release);
    canvas.addEventListener('pointerleave', release);
    canvas.addEventListener('pointercancel', release);

    var acc = 0, last = null, frame = 0;
    function loop(ts) {
      if (last === null) last = ts;
      var el = Math.min(0.25, (ts - last) / 1000); last = ts; acc += el; clock += el;
      var n = 0;
      while (acc >= DT && n < 5) {
        L.step(state, input, DT); handleEvents();
        acc -= DT; n++;
        if (state.status === 'playing' && (frame++ % 3 === 0)) { view.trail.push({ x: state.x, y: state.y }); if (view.trail.length > 40) view.trail.shift(); }
        for (var i = view.particles.length - 1; i >= 0; i--) {
          var p = view.particles[i]; p.x += p.vx * DT; p.y += p.vy * DT; p.life -= DT;
          if (p.life <= 0) view.particles.splice(i, 1);
        }
        if (view.shake > 0) view.shake = Math.max(0, view.shake - 40 * DT);
        if (view.flash > 0) view.flash -= DT;
      }
      if (n >= 5) acc = 0;
      view.path = state.status === 'playing' ? L.predict(state, 60, 6) : [];
      R.draw(ctx, state, view);
      window.requestAnimationFrame(loop);
    }
    window.requestAnimationFrame(loop);
    var api = { getState: function () { return state; }, restart: restart };
    if (window.GameMain) window.GameMain.api = api;
    return api;
  }
  if (typeof window !== 'undefined') {
    window.GameMain = { bootstrap: bootstrap };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootstrap); else bootstrap();
  }
  if (typeof module !== 'undefined') module.exports = { bootstrap: bootstrap };
})();
