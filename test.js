// Headless mantık testi: node test.js
var L = require('./logic.js');
var DT = 1 / 60, fails = 0;
function check(n, ok, info) { console.log((ok ? 'PASS ' : 'FAIL ') + n + (info ? ' — ' + info : '')); if (!ok) fails++; }
function clone(s) { return JSON.parse(JSON.stringify(s)); }
function run(s, inp, n) { for (var i = 0; i < n && s.status === 'playing'; i++) { L.step(s, inp, DT); s.events.length = 0; } return s; }

// İleri simülasyonlu bot: (yön, itki süresi) adaylarından işarete en kısa sürede ulaşanı seçer.
function botChoose(s) {
  var best = null;
  var dirs = [1, -1];
  for (var di = 0; di < 2; di++) for (var k = 0; k <= 60; k += 6) {
    if (k === 0 && di === 1) continue;
    var c = clone(s), sc = c.score, inp = { action: dirs[di] > 0, brake: dirs[di] < 0 };
    for (var i = 0; i < 480 && c.status === 'playing'; i++) {
      L.step(c, i < k ? inp : {}, DT); c.events.length = 0;
      if (c.score > sc) break;
    }
    if (c.score > sc) { var cost = i + k * 0.6; if (!best || cost < best.cost) best = { cost: cost, dir: k ? dirs[di] : 0 }; }
  }
  return best ? best.dir : 0;
}
function botRun(seed, maxSec) {
  var s = L.createState(seed), dir = 0;
  L.step(s, { action: true }, DT); // başlat
  for (var i = 0; i < maxSec * 60 && s.status === 'playing'; i++) {
    if (i % 6 === 0) dir = botChoose(s);
    L.step(s, { action: dir > 0, brake: dir < 0 }, DT); s.events.length = 0;
  }
  return s;
}

// T1 — oyun ilerliyor (600 adım senaryolu girdi)
var s1 = L.createState(7), x0 = s1.x, y0 = s1.y, f0 = s1.fuel;
for (var i = 0; i < 600; i++) { L.step(s1, { action: i % 120 < 6, brake: i % 120 >= 60 && i % 120 < 66 }, DT); s1.events.length = 0; }
check('T1 600 adımda durum değişti', s1.x !== x0 && s1.y !== y0 && s1.fuel !== f0 && s1.t > 9.9,
  'konum (' + x0.toFixed(0) + ',' + y0.toFixed(0) + ')->(' + s1.x.toFixed(0) + ',' + s1.y.toFixed(0) + '), yakıt ' + f0 + '->' + s1.fuel.toFixed(1));

// T2 — kaybetmek mümkün: bir kez itip boşta kalan oyuncu yakıtı bitirir
var s2 = L.createState(3);
L.step(s2, { action: true }, DT); run(s2, {}, 60 * 60);
check('T2 boşta oyuncu kaybeder', s2.status === 'over' && !!s2.overReason, s2.status + ' "' + s2.overReason + '" t=' + s2.t.toFixed(1) + ' sn');
// T2b — sürekli fren yıldıza düşürür; T2c — sürekli itki savurur
var s2b = run(L.createState(3), { brake: true }, 60 * 30);
check('T2b sürekli fren -> yıldıza düşme', s2b.status === 'over' && /Yıldıza/.test(s2b.overReason), '"' + s2b.overReason + '"');
var s2c = run(L.createState(3), { action: true }, 60 * 30);
check('T2c sürekli itki -> kopma', s2c.status === 'over' && /koptun/.test(s2c.overReason), '"' + s2c.overReason + '"');

// T3 — doğru oynanışta skor artar (bot)
var scores = [], wins = 0;
for (var sd = 1; sd <= 8; sd++) { var b = botRun(sd, 240); scores.push(b.score); if (b.status === 'won') wins++; }
var minS = Math.min.apply(null, scores);
check('T3 bot her seed\'de skor artırıyor', minS > 0, 'skorlar ' + scores.join(',') + ', kazanç ' + wins + '/8');

// T4 — temiz yeniden başlatma
var a = L.createState(42), b2 = L.createState(42);
run(a, { action: true }, 100); // kirlet
var c = L.createState(42);
check('T4 aynı seed aynı başlangıç, status playing', JSON.stringify(b2) === JSON.stringify(c) && c.status === 'playing' && c.score === 0);

// T4b — farklı seed farklı işaret
check('T4b farklı seed farklı işaret yeri', JSON.stringify(L.createState(1).beacon) !== JSON.stringify(L.createState(2).beacon));

console.log(fails ? 'ÖZET: ' + fails + ' FAIL' : 'ÖZET: hepsi PASS');
if (fails) process.exit(1);
