// Yangın Kuşağı — saf oyun mantığı (DOM yok, canvas yok).
(function () {
  var W = 10, H = 8, MIN_TREES = 14, LAST_WAVE = 8;
  // Kova: yanan kareyi söndürmenin tek kaynağı. Ağaç kesmek kova vermez.
  var START_BUCKETS = 2, BUCKETS_PER_WAVE = 1, DOUSE_COST = 1;
  // Tuş basılı tutulunca imleç kayar: ilk gecikme ve tekrar aralığı (sn).
  var REPEAT_DELAY = 0.3, REPEAT_EVERY = 0.1, MSG_TIME = 1.8;

  function rnd(s) { // mulberry32
    s.rs = (s.rs + 0x6D2B79F5) >>> 0;
    var t = s.rs;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function countType(s, ty) {
    var n = 0;
    for (var i = 0; i < s.type.length; i++) if (s.type[i] === ty) n++;
    return n;
  }

  function createState(seed) {
    seed = (seed >>> 0) || 1;
    var s = {
      seed: seed, rs: seed, t: 0, W: W, H: H, type: [], age: [], sp: [],
      cx: 5, cy: 4, buckets: START_BUCKETS, wave: 1, phase: 'calm', phaseT: 9, ign: [],
      score: 0, status: 'ready', msg: '', msgT: 0, hold: { left: 0, right: 0, up: 0, down: 0 }, overReason: '', overT: 0, events: [],
      prev: { left: false, right: false, up: false, down: false, action: false, restart: false }
    };
    var i;
    for (i = 0; i < W * H; i++) { s.type.push(rnd(s) < 0.72 ? 1 : 0); s.age.push(0); s.sp.push(0); }
    for (i = 0; i < W * H && countType(s, 1) < 48; i++) s.type[i] = 1;
    return s;
  }

  function neighbors(i) {
    var x = i % W, y = (i / W) | 0, r = [];
    if (x > 0) r.push(i - 1);
    if (x < W - 1) r.push(i + 1);
    if (y > 0) r.push(i - W);
    if (y < H - 1) r.push(i + W);
    return r;
  }

  function spreadDelay(s) { return Math.max(0.35, 0.8 - 0.05 * s.wave); }

  function endGame(s, status, reason) {
    s.status = status; s.overReason = reason; s.overT = 0;
    s.events.push(status === 'won' ? 'win' : 'lose');
  }

  function pickIgnitions(s) {
    var trees = [], i;
    for (i = 0; i < s.type.length; i++) if (s.type[i] === 1) trees.push(i);
    var n = Math.min(trees.length, 1 + Math.floor((s.wave - 1) / 2));
    s.ign = [];
    while (n-- > 0) {
      var k = Math.floor(rnd(s) * trees.length);
      s.ign.push(trees[k]); trees.splice(k, 1);
    }
  }

  function burning(s) {
    var n = 0;
    for (var i = 0; i < s.type.length; i++) if (s.type[i] === 2) n++;
    return n;
  }

  function waveEnd(s) {
    s.score += countType(s, 1);
    if (s.wave >= LAST_WAVE) { endGame(s, 'won', 'Orman ' + LAST_WAVE + ' yangını atlattı'); return; }
    s.wave++;
    var empt = [], i;
    for (i = 0; i < s.type.length; i++) if (s.type[i] === 0 || s.type[i] === 3) empt.push(i);
    for (i = 0; i < 3 && empt.length; i++) {
      var k = Math.floor(rnd(s) * empt.length);
      s.type[empt[k]] = 1; empt.splice(k, 1);
    }
    s.buckets += BUCKETS_PER_WAVE; s.phase = 'calm'; s.phaseT = 6; s.ign = [];
    s.events.push('wave');
  }

  function step(s, inp, dt) {
    s.events = [];
    var prev = s.prev;
    function edge(k) { return !!inp[k] && !prev[k]; }
    var keep = { left: !!inp.left, right: !!inp.right, up: !!inp.up, down: !!inp.down, action: !!inp.action, restart: !!inp.restart };

    if (s.status === 'ready') {
      if (edge('action') || edge('restart') || inp.tap) { s.status = 'playing'; s.events.push('start'); }
      s.prev = keep;
      return s;
    }
    if (s.status !== 'playing') {
      s.overT += dt;
      if (s.overT > 0.25 && (edge('restart') || edge('action') || inp.tap)) {
        var n = createState((Math.imul(s.seed, 1664525) + 1013904223) >>> 0);
        for (var k in n) s[k] = n[k];
        s.status = 'playing';
        s.events.push('restart');
      }
      s.prev = keep;
      return s;
    }

    s.t += dt;
    if (s.msgT > 0) { s.msgT -= dt; if (s.msgT <= 0) s.msg = ''; }
    function moved(k) { // ilk basışta bir kare, basılı tutunca kayar
      if (!inp[k]) { s.hold[k] = 0; return false; }
      if (edge(k)) { s.hold[k] = 0; return true; }
      s.hold[k] += dt;
      if (s.hold[k] >= REPEAT_DELAY) { s.hold[k] -= REPEAT_EVERY; return true; }
      return false;
    }
    if (moved('left')) s.cx = Math.max(0, s.cx - 1);
    if (moved('right')) s.cx = Math.min(W - 1, s.cx + 1);
    if (moved('up')) s.cy = Math.max(0, s.cy - 1);
    if (moved('down')) s.cy = Math.min(H - 1, s.cy + 1);
    var act = edge('action');
    if (inp.tap) {
      s.cx = Math.max(0, Math.min(W - 1, inp.tap.x | 0));
      s.cy = Math.max(0, Math.min(H - 1, inp.tap.y | 0));
      act = true;
    }
    if (act) {
      var idx = s.cy * W + s.cx, ty = s.type[idx];
      if (ty === 1) { s.type[idx] = 0; s.events.push('chop'); }
      else if (ty === 2 && s.buckets >= DOUSE_COST) { s.buckets -= DOUSE_COST; s.type[idx] = 0; s.events.push('douse'); }
      else if (ty === 2) { s.msg = 'Kova yok! Ağaç keserek ateşin yolunu kapat'; s.msgT = MSG_TIME; s.events.push('nope'); }
      else s.events.push('nope');
    }

    var i;
    if (s.phase === 'calm') {
      s.phaseT -= dt;
      if (s.phaseT <= 0) { pickIgnitions(s); s.phase = 'warn'; s.phaseT = 3.5; s.events.push('warn'); }
    } else if (s.phase === 'warn') {
      s.phaseT -= dt;
      if (s.phaseT <= 0) {
        for (i = 0; i < s.ign.length; i++) {
          if (s.type[s.ign[i]] === 1) { s.type[s.ign[i]] = 2; s.age[s.ign[i]] = 0; s.sp[s.ign[i]] = 0; }
        }
        s.phase = 'fire'; s.events.push('ignite');
      }
    }
    if (s.phase === 'fire') {
      var delay = spreadDelay(s);
      for (i = 0; i < s.type.length; i++) {
        if (s.type[i] !== 2) continue;
        s.age[i] += dt;
        if (!s.sp[i] && s.age[i] >= delay) {
          s.sp[i] = 1;
          var nb = neighbors(i);
          for (var j = 0; j < nb.length; j++) {
            if (s.type[nb[j]] === 1 && rnd(s) < 0.85) { s.type[nb[j]] = 2; s.age[nb[j]] = 0; s.sp[nb[j]] = 0; }
          }
        }
        if (s.age[i] >= delay + 0.9) { s.type[i] = 3; s.events.push('burnt'); }
      }
      if (burning(s) === 0) waveEnd(s);
    }
    if (s.status === 'playing' && countType(s, 1) < MIN_TREES) {
      endGame(s, 'over', 'Orman bitti: ' + MIN_TREES + ' ağaçtan az kaldı');
    }
    s.prev = keep;
    return s;
  }

  var api = { createState: createState, step: step,
    config: { MIN_TREES: MIN_TREES, LAST_WAVE: LAST_WAVE, START_BUCKETS: START_BUCKETS, BUCKETS_PER_WAVE: BUCKETS_PER_WAVE, DOUSE_COST: DOUSE_COST } };
  if (typeof module !== 'undefined') module.exports = api;
  if (typeof window !== 'undefined') window.GameLogic = api;
})();
