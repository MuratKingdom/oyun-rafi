'use strict';
var L = require('./logic.js');
var fails = 0;
function check(name, ok, info) {
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? ' — ' + info : ''));
  if (!ok) fails++;
}
var DT = 1 / 60;

// akıllı bot: gecenin ihtiyacına göre hedef seçer
function bot(s) {
  var need = L.nightWood(s.night, s.severity) + 1;
  var f = L.nightFood(s.night) + 1;
  var wantW = need - s.wood, wantF = f - s.food;
  var choice = wantW > 0 ? 'wood' : (wantF > 0 ? 'food' : 'wood');
  return { choice: choice === s.target ? null : choice };
}
function run(seed, policy, maxSteps) {
  var s = L.start(L.createState(seed)), n = 0;
  while (s.status === 'playing' && n < maxSteps) { L.step(s, policy(s), DT); n++; }
  return { s: s, n: n };
}

// T1
var a = L.start(L.createState(1)), a0 = JSON.stringify(a);
for (var i = 0; i < 600; i++) L.step(a, i === 60 ? { choice: 'food' } : {}, DT);
check('T1 oyun ilerliyor', JSON.stringify(a) !== a0 && (a.wood !== 12 || a.food !== 8 || a.phase === 'night'),
  'wood=' + a.wood.toFixed(1) + ' food=' + a.food.toFixed(1) + ' phase=' + a.phase);

// T2
var r2 = run(2, function () { return {}; }, 60 * 400);
check('T2 kaybetmek mümkün', r2.s.status === 'over' && typeof r2.s.overReason === 'string' && r2.s.overReason.length > 0,
  r2.s.status + ' / ' + r2.s.overReason);
var r2b = run(3, function (s) { return s.target === 'wood' ? {} : { choice: 'wood' }; }, 60 * 400);
check('T2b yiyeceksiz kayıp sebebi', r2b.s.status === 'over' && /Yiyecek|Ateş/.test(r2b.s.overReason), r2b.s.overReason);

// T3
var wins = 0, minScore = 1e9;
[11, 22, 33].forEach(function (seed) {
  var r = run(seed, bot, 60 * 600);
  if (r.s.status === 'won') wins++;
  minScore = Math.min(minScore, r.s.score);
});
check('T3 doğru oynanışta ilerleme/kazanç', wins === 3 && minScore > 0, 'kazanan seed=' + wins + '/3, en düşük skor=' + minScore);

// T4
var x = JSON.stringify(L.createState(7)), y = JSON.stringify(L.createState(7));
check('T4 yeniden başlatma temiz', x === y && L.createState(7).status === 'ready' && L.start(L.createState(7)).status === 'playing');

// T6: başlamadan gün akmaz, stok değişmez, kayıp yok
var s6 = L.createState(4), j6 = JSON.stringify(s6);
for (var i6 = 0; i6 < 60 * 120; i6++) L.step(s6, {}, DT);
check('T6 başlamadan hiçbir şey işlemiyor', s6.status === 'ready' && JSON.stringify(s6) === j6, s6.status + ' t=' + s6.t);

// T7: Boşluk yalnızca başlatır (hedef değişmez); yön tuşu başlatır ve seçer
var s7 = L.createState(4); L.step(s7, { action: true }, DT);
var s7b = L.createState(4); L.step(s7b, { choice: 'food' }, DT);
check('T7 ilk girdi başlatır', s7.status === 'playing' && s7.target === 'wood' && s7b.status === 'playing' && s7b.target === 'food',
  s7.target + ' / ' + s7b.target);

// T8: gece tam ihtiyaç kadar odun yakar (kayan nokta yüzünden fazladan adım yok)
var s8 = L.start(L.createState(4));
s8.phase = 'night'; s8.t = 0; s8.food = 30;
s8.wood = L.nightWood(s8.night, s8.severity);
for (var i8 = 0; i8 < 60 * L.C.NIGHT + 5 && s8.phase === 'night'; i8++) L.step(s8, {}, DT);
check('T8 ihtiyaç kadar odunla gece atlatılır', s8.status === 'playing' && s8.phase === 'day' && s8.night === 2,
  s8.status + ' / ' + s8.overReason + ' odun=' + s8.wood.toFixed(4));

// T9: denge — kısa gündüzde dağınık oynayan (her gün yarı yarıya) her zaman kazanamaz, düşünen bot hep kazanır
var lazyWins = 0, botWins = 0;
for (var sd = 1; sd <= 50; sd++) {
  var rl = run(sd, function (s) { var c = s.t < L.C.DAY / 2 ? 'wood' : 'food'; return { choice: c === s.target ? null : c }; }, 60 * 600);
  if (rl.s.status === 'won') lazyWins++;
  if (run(sd, bot, 60 * 600).s.status === 'won') botWins++;
}
check('T9 karar önemli', botWins === 50 && lazyWins < 50, 'bot ' + botWins + '/50, yarı yarıya ' + lazyWins + '/50');

console.log(fails ? 'ÖZET: ' + fails + ' FAIL' : 'ÖZET: hepsi PASS');
if (fails) process.exit(1);
