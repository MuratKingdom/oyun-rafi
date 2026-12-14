// Headless mantık testi: node test.js
var L = require('./logic.js');
var C = L.CONST, DT = 1 / 60;
var fails = 0, results = [];
function check(name, ok, info) {
  results.push((ok ? 'PASS ' : 'FAIL ') + name + (info ? ' — ' + info : ''));
  if (!ok) fails++;
}
function clone(s) { return JSON.parse(JSON.stringify(s)); }

// Hedef dikey hıza göre brülör kararı.
function burnFor(s, targetVy) { var hT = Math.max(0.15, Math.min(0.85, 0.5 + 0.02 * (s.vy - targetVy))); return s.heat < hT; }
function descendInput(s) { return { action: burnFor(s, Math.min(40, 24 + (C.GROUND - s.y) * 0.1)) }; }
function predictLanding(s) {
  var c = clone(s);
  for (var i = 0; i < 60 * 30 && c.status === 'playing'; i++) {
    L.step(c, descendInput(c), DT);
    if (c.onGround || c.pads !== s.pads) break;
  }
  return c;
}
// Tahminli bot: doğru yöndeki katmanda seyreder, iniş tahmini hedefe düşünce alçalır.
function makeBot() {
  var mode = 'cruise', timer = 0;
  return function (s) {
    var d = Math.sign(s.padX - s.x) || 1;
    if (s.onGround) { mode = 'cruise'; return { action: true }; }
    timer -= DT;
    if (mode === 'cruise' && timer <= 0) {
      timer = 0.2;
      var p = predictLanding(s);
      if (p.status !== 'over' && Math.abs(p.x - s.padX) < s.padW / 2 - 4) mode = 'descend';
    }
    if (mode === 'descend') return descendInput(s);
    var best = -1, bestW = 0;
    for (var b = 0; b < C.BANDS; b++) {
      var w = s.winds[b] * d;
      if (w > bestW + 0.01 || (w > 0 && Math.abs(w - bestW) < 0.01 && b > best)) { best = b; bestW = w; }
    }
    var yT = C.CEIL + (best + 0.5) * C.BAND_H;
    var tv = Math.max(-40, Math.min(40, (yT - s.y) * 0.8));
    return { action: burnFor(s, tv) };
  };
}
function run(seed, policy, maxSteps) {
  var s = L.createState(seed);
  for (var i = 0; i < maxSteps && s.status === 'playing'; i++) { L.step(s, policy(s), DT); s.events.length = 0; }
  return s;
}

// T1: 600 adım senaryolu girdiyle durum değişir.
(function () {
  var s = L.createState(7), s0 = clone(s);
  for (var i = 0; i < 600; i++) L.step(s, { action: (i % 180) < 100 }, DT);
  var moved = s.y !== s0.y && s.x !== s0.x && s.fuel < s0.fuel;
  check('T1 oyun ilerliyor', moved, 'x ' + s0.x + '→' + s.x.toFixed(1) + ', y ' + s0.y + '→' + s.y.toFixed(1) + ', yakıt ' + s.fuel.toFixed(1));
})();

// T2: kaybetmek mümkün — yüksel, sonra brülörü kapat: sert iniş.
(function () {
  var s = L.createState(11), i;
  for (i = 0; i < 240; i++) L.step(s, { action: true }, DT);
  for (i = 0; i < 1200 && s.status === 'playing'; i++) L.step(s, { action: false }, DT);
  check('T2 kayıp (sert iniş)', s.status === 'over' && !!s.overReason, 'status=' + s.status + ', sebep="' + s.overReason + '"');
  // T2b: yakıt bitmesi
  var y = L.createState(12);
  for (i = 0; i < 60 * 120 && y.status === 'playing'; i++) L.step(y, { action: y.y > 200 }, DT);
  check('T2b kayıp mümkün (yakıt biter)', y.status === 'over' && /Yakıt/.test(y.overReason), 'sebep="' + y.overReason + '"');
})();

// T3: doğru oynayışta skor artar; bot birden çok seed'de oynar.
(function () {
  var wins = 0, totalPads = 0, line = [];
  for (var seed = 1; seed <= 8; seed++) {
    var s = run(seed, makeBot(), 60 * 600);
    totalPads += s.pads; if (s.status === 'won') wins++;
    line.push(seed + ':' + s.pads + (s.status === 'won' ? 'W' : s.status === 'over' ? 'X' : '…'));
  }
  check('T3 ilerleme/kazanç mümkün', totalPads > 0 && wins > 0, 'kazanılan ' + wins + '/8, iniş ' + line.join(' '));
})();

// T4: aynı seed ile temiz başlangıç.
(function () {
  var a = L.createState(99); L.step(a, { action: true }, DT);
  var b = L.createState(99), c = L.createState(99);
  check('T4 yeniden başlatma temiz', JSON.stringify(b) === JSON.stringify(c) && b.status === 'playing' && b.score === 0);
  // T4b: rüzgârlar her iki yönü içerir
  var okAll = true;
  for (var s = 1; s <= 200; s++) { var w = L.createState(s).winds; if (!(w.some(function (v) { return v > 0; }) && w.some(function (v) { return v < 0; }))) okAll = false; }
  check('T4b her başlangıçta iki yönlü rüzgâr', okAll);
})();

results.forEach(function (r) { console.log(r); });
console.log('ÖZET: ' + (results.length - fails) + '/' + results.length + ' PASS');
if (fails) process.exit(1);
