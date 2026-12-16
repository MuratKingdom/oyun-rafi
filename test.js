var L = require('./logic.js');
var fails = 0;
function check(name, ok, info) { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? ' — ' + info : '')); if (!ok) fails++; }
var DT = 1 / 60;
function started(seed) { var s = L.createState(seed); L.step(s, { action: true }, DT); return s; }
function run(s, steps, fn) { for (var i = 0; i < steps && s.status === 'playing'; i++) L.step(s, fn ? fn(s, i) : {}, DT); return s; }
function bot(s) { // tutuşacak ağacın komşularını keser, kova varsa yanana su atar
  var W = s.W, inp = {};
  if (s.phase === 'fire' && s.buckets > 0) {
    for (var b = 0; b < s.type.length; b++) if (s.type[b] === 2) return { tap: { x: b % W, y: (b / W) | 0 } };
  }
  if (s.phase === 'warn') {
    for (var j = 0; j < s.ign.length; j++) {
      var q = s.ign[j], nb = [q - 1, q + 1, q - W, q + W];
      for (var k = 0; k < nb.length; k++) {
        if (nb[k] >= 0 && nb[k] < s.type.length && s.type[nb[k]] === 1 && Math.abs((nb[k] % W) - (q % W)) <= 1) {
          return { tap: { x: nb[k] % W, y: (nb[k] / W) | 0 } };
        }
      }
    }
  }
  return inp;
}
// T1
var a = started(5), j0 = JSON.stringify(a);
run(a, 600, function (s, i) { return i % 7 === 0 ? { tap: { x: i % 10, y: (i / 7) % 8 | 0 } } : {}; });
check('T1 oyun ilerliyor', JSON.stringify(a) !== j0 && a.t > 9, 't=' + a.t.toFixed(1));
// T0: başlamadan oyun akmaz, kaybedilmez
var r0 = L.createState(5), r0j = JSON.stringify(r0);
for (var q0 = 0; q0 < 60 * 120; q0++) L.step(r0, {}, DT);
check('T0 başlatılmadan zaman akmaz', r0.status === 'ready' && r0.t === 0 && r0.phaseT === 9, 'status=' + r0.status + ' t=' + r0.t);
L.step(r0, { tap: { x: 0, y: 0 } }, DT);
check('T0b dokunuş başlatır ama ağaç kesmez', r0.status === 'playing' && r0.type.join() === JSON.parse(r0j).type.join());
// T6: kova ekonomisi — kesmek kova vermez, söndürmek kova harcar, kova yoksa uyarı
var k6 = started(3), tree = k6.type.indexOf(1), b0 = k6.buckets;
L.step(k6, { tap: { x: tree % 10, y: (tree / 10) | 0 } }, DT);
check('T6a kesmek kova vermez', k6.type[tree] === 0 && k6.buckets === b0 && b0 === L.config.START_BUCKETS, 'kova=' + k6.buckets);
var t2 = k6.type.indexOf(1); k6.type[t2] = 2; k6.type[k6.type.lastIndexOf(1)] = 2; k6.phase = 'fire'; // iki yanan kare: dalga bitmesin
L.step(k6, { tap: { x: t2 % 10, y: (t2 / 10) | 0 } }, DT);
check('T6b söndürmek kova harcar', k6.type[t2] === 0 && k6.buckets === b0 - L.config.DOUSE_COST);
k6.buckets = 0; var t3 = k6.type.indexOf(1); k6.type[t3] = 2;
L.step(k6, { tap: { x: t3 % 10, y: (t3 / 10) | 0 } }, DT);
check('T6c kova yokken uyarı çıkar', k6.type[t3] === 2 && /Kova yok/.test(k6.msg), 'msg=' + k6.msg);
// T7: tuş basılı tutulunca imleç kayar
var h7 = started(4); h7.cx = 0;
for (var q7 = 0; q7 < 60; q7++) L.step(h7, { right: true }, DT);
check('T7 basılı tutunca imleç kayar', h7.cx >= 6, 'cx=' + h7.cx);
// T2c: acemi (yalnızca yanan kareye tıklayan) oyuncu da kaybeder
var naiveLost = 0;
for (var sd0 = 1; sd0 <= 10; sd0++) {
  var nv = started(sd0);
  run(nv, 60 * 300, function (s) { for (var b = 0; b < s.type.length; b++) if (s.type[b] === 2) return { tap: { x: b % 10, y: (b / 10) | 0 } }; return {}; });
  if (nv.status === 'over') naiveLost++;
}
check('T2c yalnız söndüren acemi çoğunlukla kaybeder (kuşak şart)', naiveLost >= 5, naiveLost + '/10 seed');
// T2: tüm ağaçları kes -> kaybet
var b = started(9), i2 = 0;
run(b, 5000, function () { var k = i2++; return { tap: { x: k % 10, y: ((k / 10) | 0) % 8 } }; });
check('T2 kaybetmek mümkün', b.status === 'over' && b.overReason.length > 0, 'status=' + b.status + ' sebep=' + b.overReason);
// T2b: boşta kalan oyuncu kaybediyor mu (seed 1..10)
var idleLost = 0;
for (var sd = 1; sd <= 10; sd++) { var c = started(sd); run(c, 60 * 200); if (c.status === 'over') idleLost++; }
check('T2b boşta kalan oyuncu çoğunlukla kaybeder', idleLost >= 5, idleLost + '/10 seed');
// T3
var won = 0, sc = [];
for (sd = 1; sd <= 10; sd++) { var d = started(sd); run(d, 60 * 300, bot); sc.push(d.score); if (d.status === 'won') won++; }
check('T3 ilerleme/kazanç mümkün', sc.every(function (x) { return x > 0; }) && won >= 1, 'skorlar=' + sc.join(',') + ' kazanılan=' + won + '/10');
// T4
check('T4 yeniden başlatma temiz', JSON.stringify(L.createState(42)) === JSON.stringify(L.createState(42)) && L.createState(42).status === 'ready');
// T4b: over -> restart
var e = started(9); i2 = 0; run(e, 5000, function () { var k = i2++; return { tap: { x: k % 10, y: ((k / 10) | 0) % 8 } }; });
for (var z = 0; z < 30; z++) L.step(e, {}, DT);
L.step(e, { restart: true }, DT);
check('T4b over sonrası R ile playing', e.status === 'playing' && e.score === 0);
console.log(fails ? 'ÖZET: ' + fails + ' FAIL' : 'ÖZET: hepsi PASS');
if (fails) process.exit(1);
