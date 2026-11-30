var L = require('./logic.js');
var fails = 0;
function check(name, ok, info) { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? ' — ' + info : '')); if (!ok) fails++; }
var DT = 1 / 60;
function run(s, steps, fn) { for (var i = 0; i < steps && s.status === 'playing'; i++) L.step(s, fn ? fn(s, i) : {}, DT); return s; }
function bot(s) { // tutuşacak ağacın komşularını keser, yanana su atar
  var W = s.W, inp = {};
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
var a = L.createState(5), j0 = JSON.stringify(a);
run(a, 600, function (s, i) { return i % 7 === 0 ? { tap: { x: i % 10, y: (i / 7) % 8 | 0 } } : {}; });
check('T1 oyun ilerliyor', JSON.stringify(a) !== j0 && a.wood > 0 && a.t > 9, 'odun=' + a.wood + ' t=' + a.t.toFixed(1));
// T2: tüm ağaçları kes -> kaybet
var b = L.createState(9), i2 = 0;
run(b, 5000, function () { var k = i2++; return { tap: { x: k % 10, y: ((k / 10) | 0) % 8 } }; });
check('T2 kaybetmek mümkün', b.status === 'over' && b.overReason.length > 0, 'status=' + b.status + ' sebep=' + b.overReason);
// T2b: boşta kalan oyuncu kaybediyor mu (seed 1..10)
var idleLost = 0;
for (var sd = 1; sd <= 10; sd++) { var c = L.createState(sd); run(c, 60 * 200); if (c.status === 'over') idleLost++; }
check('T2b boşta kalan oyuncu çoğunlukla kaybeder', idleLost >= 5, idleLost + '/10 seed');
// T3
var won = 0, sc = [];
for (sd = 1; sd <= 10; sd++) { var d = L.createState(sd); run(d, 60 * 300, bot); sc.push(d.score); if (d.status === 'won') won++; }
check('T3 ilerleme/kazanç mümkün', sc.every(function (x) { return x > 0; }) && won >= 1, 'skorlar=' + sc.join(',') + ' kazanılan=' + won + '/10');
// T4
check('T4 yeniden başlatma temiz', JSON.stringify(L.createState(42)) === JSON.stringify(L.createState(42)) && L.createState(42).status === 'playing');
// T4b: over -> restart
var e = L.createState(9); i2 = 0; run(e, 5000, function () { var k = i2++; return { tap: { x: k % 10, y: ((k / 10) | 0) % 8 } }; });
for (var z = 0; z < 30; z++) L.step(e, {}, DT);
L.step(e, { restart: true }, DT);
check('T4b over sonrası R ile playing', e.status === 'playing' && e.score === 0);
console.log(fails ? 'ÖZET: ' + fails + ' FAIL' : 'ÖZET: hepsi PASS');
if (fails) process.exit(1);
