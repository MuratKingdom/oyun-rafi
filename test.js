// Headless mantık testi: node test.js
var L = require('./logic.js'), C = L.C;
var DT = 1 / 60, fails = 0;
function check(name, ok, info) { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? ' — ' + info : '')); if (!ok) fails++; }
function clone(s) { return JSON.parse(JSON.stringify(s)); }
// Açılış ekranını geç: ilk Boşluk yalnızca ekranı kapatır
function fresh(seed) { var s = L.createState(seed); L.step(s, { action: true }, DT); L.step(s, {}, DT); return s; }

// T1: 600 adım senaryolu girdi ile durum değişir
(function () {
  var s = fresh(42), start = JSON.stringify({ c: s.cursor, o: s.orbs[0] });
  for (var i = 0; i < 600; i++) L.step(s, { right: i < 60, down: i >= 60 && i < 90, action: i === 100 }, DT);
  var end = JSON.stringify({ c: s.cursor, o: s.orbs[0] });
  var shot = s.fired || s.tries < C.TRIES || s.level > 1; // atış yapıldı: zincir sürüyor, hak düştü ya da seviye geçildi
  check('T1 oyun ilerliyor', start !== end && shot, 'imleç ' + Math.round(s.cursor.x) + ',' + Math.round(s.cursor.y) + ' fired=' + s.fired + ' hak=' + s.tries + ' seviye=' + s.level);
})();

// T2: kayıp mümkün — köşeye boş atış zinciri kısa bırakır; atış yapmamak süre dolumu verir
(function () {
  // köşeye boş atış: her seferinde hak düşer, aynı seviye tekrar gelir; 3. başarısızlıkta oyun biter
  var s = fresh(7), triesSeen = [], i, guard = 0;
  while (s.status === 'playing' && guard++ < 6000) {
    if (!s.fired && s.levelPause === 0) { L.step(s, { px: 0, py: 0, action: true }, DT); L.step(s, {}, DT); }
    else { var tb = s.tries; L.step(s, {}, DT); if (s.tries !== tb) triesSeen.push(s.level + ':' + s.tries); }
  }
  check('T2 kayıp (kısa zincir, 3 hak sonra)', s.status === 'over' && /Zincir kısa/.test(s.overReason) && s.level === 1 && triesSeen.join(',') === '1:2,1:1,1:0',
    'status=' + s.status + ' haklar ' + triesSeen.join(',') + ' sebep="' + s.overReason + '"');
  var t = fresh(7);
  for (i = 0; i < 4000 && t.status === 'playing'; i++) L.step(t, { left: i < 5 }, DT);
  check('T2b kayıp (süre doldu, 3 kez)', t.status === 'over' && /Süre doldu/.test(t.overReason) && t.tries === 0, 'sebep="' + t.overReason + '"');
})();

// T3: doğru oynayan bot skor kazanır ve en az 3 seviye geçer; bir seed'de kazanır
function evalShot(s, x, y) {
  var t = clone(s); L.step(t, { px: x, py: y, action: true }, DT);
  var n = 0; while (t.status === 'playing' && t.levelPause === 0 && n < 400) { L.step(t, {}, DT); n++; }
  return t.status !== 'over';
}
function botPlay(seed) {
  var s = fresh(seed), g = 0;
  while (s.status === 'playing' && g < 30000) {
    g++;
    if (!s.fired && s.levelPause === 0) {
      var best = null;
      for (var w = 0; w < 20 && !best; w++) {
        for (var gx = 20; gx < 480 && !best; gx += 20) for (var gy = 20; gy < 360; gy += 20) if (evalShot(s, gx, gy)) { best = [gx, gy]; break; }
        if (!best) for (var k = 0; k < 20; k++) L.step(s, { left: true }, DT);
      }
      if (!best) best = [240, 180];
      L.step(s, { px: best[0], py: best[1], action: true }, DT); L.step(s, {}, DT);
    } else L.step(s, {}, DT);
  }
  return s;
}
(function () {
  var res = [2, 3, 4].map(botPlay);
  var ok = res.every(function (s) { return s.score > 0 && s.level >= 4; }) && res.some(function (s) { return s.status === 'won'; });
  check('T3 ilerleme/kazanç mümkün', ok, res.map(function (s) { return s.status + ' L' + s.level + ' skor ' + s.score; }).join(' | '));
})();

// T4: aynı seed iki kez -> birebir aynı, playing
(function () {
  var a = L.createState(123), b = L.createState(123);
  check('T4 temiz yeniden başlatma', JSON.stringify(a) === JSON.stringify(b) && a.status === 'playing');
  var s = L.createState(5); s.status = 'over'; s.overReason = 'x';
  L.step(s, { restart: true }, DT);
  check('T4b restart girdisi', s.status === 'playing' && s.score === 0 && s.level === 1 && s.overReason === '');
})();

// T6: açılış ekranında hiçbir şey olmaz; süre işlemez, küreler durur, ilk Boşluk atış yapmaz
(function () {
  var s = L.createState(9), o0 = JSON.stringify(s.orbs);
  for (var i = 0; i < 1200; i++) L.step(s, { right: true }, DT);
  var frozen = s.intro && s.status === 'playing' && s.aimLeft === C.AIM_TIME && JSON.stringify(s.orbs) === o0;
  L.step(s, { action: true }, DT); L.step(s, {}, DT);
  check('T6 başlamadan oyun işlemez', frozen && !s.intro && !s.fired && s.status === 'playing', 'intro=' + s.intro + ' fired=' + s.fired);
})();

// T7: kaybedince aynı seviye yeniden başlar (baştan değil), geçince haklar yenilenir
(function () {
  var s = fresh(21); s.level = 4; s.score = 50; s.levelPause = 0;
  s.fired = true; s.bursts = []; s.caught = 0; s.quota = 5; s.tries = 3;
  L.step(s, {}, DT);
  check('T7 başarısız deneme seviyeyi korur', s.status === 'playing' && s.level === 4 && s.tries === 2 && s.score === 50 && /Zincir kısa/.test(s.retryMsg));
  for (var i = 0; i < 120; i++) L.step(s, {}, DT);
  check('T7b yeni diziliş gelir', !s.fired && s.levelPause === 0 && s.orbs.length === 23 && s.retryMsg === '');
  s.fired = true; s.bursts = []; s.caught = s.quota; L.step(s, {}, DT);
  check('T7c geçince haklar yenilenir', s.level === 5 && s.tries === C.TRIES);
})();

// T8: denge — anlık en yoğun kümeye atan (ileri simülasyonsuz) oyuncu 1. seviyeyi geçer
function dense(s) {
  var best = null, bn = -1, R = C.BURST_R + C.ORB_R;
  for (var gx = 10; gx < C.W; gx += 10) for (var gy = 10; gy < C.H; gy += 10) {
    var n = 0;
    for (var i = 0; i < s.orbs.length; i++) { var dx = s.orbs[i].x - gx, dy = s.orbs[i].y - gy; if (dx * dx + dy * dy <= R * R) n++; }
    if (n > bn) { bn = n; best = [gx, gy]; }
  }
  return best;
}
(function () {
  var passed = 0, levels = [];
  for (var sd = 1; sd <= 8; sd++) {
    var s = fresh(sd), wait = 0, g = 0;
    while (s.status === 'playing' && g++ < 100000) {
      if (!s.fired && s.levelPause === 0) {
        wait += DT;
        if (wait > 1) { var p = dense(s); L.step(s, { px: p[0], py: p[1], action: true }, DT); L.step(s, {}, DT); wait = 0; continue; }
      }
      L.step(s, {}, DT);
    }
    if (s.status === 'won' || s.level >= 2) passed++;
    levels.push(s.status === 'won' ? 'W' : s.level);
  }
  check('T8 basit oyuncu 1. seviyeyi geçer (8/8)', passed === 8, 'ulaşılan seviyeler ' + levels.join(' '));
  check('T8b oyun basit oyuncuyla bitmez (10. seviye zor kalır)', levels.indexOf('W') < 0, levels.join(' '));
})();

console.log(fails === 0 ? 'ÖZET: tüm testler geçti' : 'ÖZET: ' + fails + ' FAIL');
if (fails) process.exit(1);
