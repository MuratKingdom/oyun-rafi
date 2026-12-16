'use strict';
var L = require('./logic.js');
var fails = 0;
function check(name, ok, info) { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? ' — ' + info : '')); if (!ok) fails++; }
var DT = 1 / 60, NONE = { dx: 0, dy: 0, repair: false, pick: null };

// Akilli bot: en yavas asinan 8 makineyi tutar, hizli asinanlari feda eder.
function bot(s) {
  var keep = s.machines.map(function (m, i) { return i; }).sort(function (a, b) { return s.machines[a].k - s.machines[b].k; }).slice(0, 8);
  var best = -1, low = 61;
  keep.forEach(function (i) { if (s.machines[i].dur < low) { low = s.machines[i].dur; best = i; } });
  return best >= 0 && s.cd === 0 && L.repairCost(s.machines[best]) <= s.coins ? { pick: best } : NONE;
}
// Acgozlu bot: insan temposunda (0,7 sn'de bir) en dusuk makineyi, hangisi olursa olsun onarir.
function greedyPlay(seed) {
  var g = L.createState(seed), acc = 0;
  L.step(g, { start: true }, DT);
  while (g.status === 'playing') {
    acc += DT; var inp = NONE;
    if (acc >= 0.7) { acc = 0; var b = -1; g.machines.forEach(function (m, i) { if (m.dur < 70 && (b < 0 || m.dur < g.machines[b].dur)) b = i; }); if (b >= 0) inp = { pick: b }; }
    L.step(g, inp, DT);
  }
  return g;
}
function begin(s) { L.step(s, { start: true }, DT); return s; }

// T1: oyun ilerliyor
var s = begin(L.createState(3));
var before = JSON.stringify([s.earned, s.time, s.machines[0].dur]);
for (var i = 0; i < 600; i++) L.step(s, i % 100 === 0 ? { dx: 1 } : NONE, DT);
check('T1 oyun ilerliyor', JSON.stringify([s.earned, s.time, s.machines[0].dur]) !== before && s.score > 0, 'score=' + s.score);

// T2: kaybetmek mümkün (boşta bekle)
s = begin(L.createState(3));
for (i = 0; i < 6000 && s.status === 'playing'; i++) L.step(s, NONE, DT);
check('T2 kayıp mümkün', s.status === 'over' && s.overReason.length > 0, s.overReason + ' t=' + s.time.toFixed(1));

// T3: bot kazanabiliyor
var okAll = true, msg = [];
[1, 5, 42].forEach(function (seed) {
  var g = begin(L.createState(seed));
  for (var k = 0; k < 9000 && g.status === 'playing'; k++) L.step(g, bot(g), DT);
  msg.push(seed + ':' + g.status + '/' + g.score);
  if (g.status !== 'won' || g.score <= 0) okAll = false;
});
check('T3 kazanç erişilebilir (hızlı aşınanı feda eden bot)', okAll, msg.join(' '));

// T4: temiz yeniden başlatma
var a = JSON.stringify(L.createState(9)), b = JSON.stringify(L.createState(9));
check('T4 temiz başlangıç (başlangıç ekranında)', a === b && L.createState(9).status === 'ready');

// T5: başlamadan zaman akmaz, aşınma olmaz, kaybedilmez
var r5 = L.createState(3);
for (i = 0; i < 60 * 60; i++) L.step(r5, NONE, DT);
check('T5 başlamadan oyun ilerlemez', r5.status === 'ready' && r5.time === 0 && r5.machines.every(function (m) { return m.dur === 100; }), 'status=' + r5.status + ' t=' + r5.time);

// T6: ilk dokunuş yalnızca başlatır
var r6 = L.createState(3); L.step(r6, { pick: 4 }, DT);
check('T6 ilk dokunuş başlatır, onarmaz', r6.status === 'playing' && r6.repairs === 0 && r6.coins === L.CFG.START_COINS);

// T7: para gerçekten kısıt: her makineyi onaran açgözlü oyun çoğu seed'de batıyor
var gl = 0, gm = [];
[1, 2, 5, 42, 77].forEach(function (sd) { var g = greedyPlay(sd); gm.push(sd + ':' + g.status + '/' + Math.round(g.time)); if (g.status === 'over') gl++; });
check('T7 hepsini onarmaya çalışmak batırır (>=4/5 kayıp)', gl >= 4, gm.join(' '));

// T8: kaybetme eşiği 6 çalışan makine
var r8 = begin(L.createState(4));
for (i = 0; i < 6; i++) r8.machines[i].dur = 0;
L.step(r8, NONE, DT);
var r8b = begin(L.createState(4));
for (i = 0; i < 7; i++) r8b.machines[i].dur = 0;
L.step(r8b, NONE, DT);
check('T8 6 çalışan yeter, 5 çalışan biter', r8.status === 'playing' && r8b.status === 'over', r8.status + ' / ' + r8b.status);

// T9: onarım bedeli yükseldi (yarı aşınmış makine 9, bozuk makine 23)
check('T9 onarım bedeli', L.repairCost({ dur: 50 }) === 9 && L.repairCost({ dur: 0 }) === 23, L.repairCost({ dur: 50 }) + ' / ' + L.repairCost({ dur: 0 }));

console.log(fails ? fails + ' FAIL' : 'hepsi PASS');
if (fails) process.exit(1);
