// Headless mantık testi: node test.js
var L = require('./logic.js');
var DT = 1 / 60, fails = 0;
function check(name, ok, info) { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? ' — ' + info : '')); if (!ok) fails++; }

/** Akıllı oyuncu: ot azalınca en gür çayıra geçer, sürüyü hedef büyüklükte tutup fazlasını satar. */
function smart(s, frame) {
  var inp = { move: -1, sell: false, any: true };
  if (s.moveT === 0 && s.grass[s.at] < 40) {
    var best = -1, bg = -1;
    for (var i = 0; i < s.grass.length; i++) if (!s.desert[i] && i !== s.at && s.grass[i] > bg) { bg = s.grass[i]; best = i; }
    if (best >= 0) inp.move = best;
  }
  if (frame % 6 === 0 && (s.herd > 6 + s.quota || (s.sold < s.quota && s.herd > 8 && s.seasonT > 15))) inp.sell = true;
  return inp;
}
function run(policy, seed, maxSteps) {
  var s = L.createState(seed);
  for (var f = 0; f < maxSteps && s.status === 'playing'; f++) L.step(s, policy(s, f), DT);
  return s;
}

// T1 — 600 adımda durum anlamlı değişir
var s1 = L.createState(7), g0 = JSON.stringify(s1.grass), h0 = s1.herd;
for (var i = 0; i < 600; i++) L.step(s1, smart(s1, i), DT);
check('T1 oyun ilerliyor', JSON.stringify(s1.grass) !== g0 && (s1.herd !== h0 || s1.score > 0) && s1.time > 9.9,
  'ot ' + g0 + ' → ' + JSON.stringify(s1.grass.map(Math.round)) + ', sürü ' + h0 + '→' + s1.herd + ', skor ' + s1.score);

// T2 — kaybetmek mümkün: hiç satmayan/gezmeyen oyuncu kaybeder
var s2 = run(function () { return { move: -1, sell: false, any: true }; }, 7, 60 * 120);
check('T2 kayıp mümkün (pasif oyuncu)', s2.status === 'over' && s2.overReason.length > 0, 'status=' + s2.status + ' sebep="' + s2.overReason + '"');
// T2b — tek çayırda kalıp aşırı otlatma çöl yapar
var s2b = L.createState(3); s2b.started = true; s2b.herd = 40;
for (var j = 0; j < 60 * 30 && s2b.status === 'playing'; j++) L.step(s2b, {}, DT);
check('T2b aşırı otlatma çayırı çöle çevirir', s2b.desert[0] === true, 'desert0=' + s2b.desert[0] + ' status=' + s2b.status + ' sebep="' + s2b.overReason + '"');

// T3 — doğru oynanışta skor artar ve oyun kazanılır (birden fazla seed)
var wins = 0, scores = [];
[1, 7, 42, 99].forEach(function (sd) {
  var s = run(smart, sd, 60 * 60 * 6);
  scores.push(sd + ':' + s.status + '/' + s.score + (s.overReason ? '(' + s.overReason + ')' : ''));
  if (s.status === 'won' && s.score > 0) wins++;
});
check('T3 akıllı oyuncu kazanır, skor artar', wins === 4, scores.join(' '));

// T4 — yeniden başlatma temiz
var a = JSON.stringify(L.createState(123)), b0 = L.createState(123);
for (var k = 0; k < 300; k++) L.step(b0, smart(b0, k), DT);
var b = JSON.stringify(L.createState(123));
check('T4 aynı seed aynı ilk durum', a === b && JSON.parse(a).status === 'playing', a.length + ' karakter');

// T6 — sezon kotası tutmazsa biter, sebep yazılır
var s6 = L.createState(5); s6.started = true;
for (var m = 0; m < 60 * 31 && s6.status === 'playing'; m++) L.step(s6, { move: (Math.floor(m / 300)) % 6 }, DT);
check('T6 kota kaybı sebepli', s6.status === 'over' && /kota/.test(s6.overReason), s6.overReason);

console.log('ÖZET: ' + (fails ? fails + ' FAIL' : 'hepsi PASS'));
if (fails) process.exit(1);
