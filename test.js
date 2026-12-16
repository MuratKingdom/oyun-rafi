// Kanal Payı — headless mantık testleri (T1–T9).
var L = require('./logic.js'), C = L.C, DT = 1 / 60, fails = 0;
function check(n, ok, i) { console.log((ok ? 'PASS ' : 'FAIL ') + n + (i ? ' — ' + i : '')); if (!ok) fails++; }
function put(s, x, y, tool) { s.cx = x; s.cy = y; s.tool = tool; L.step(s, { action: true }, DT); }
// Açılış ekranını geç (ilk Boşluk/dokunuş yalnızca kuralları kapatır)
function fresh(seed) { var s = L.createState(seed); L.step(s, { action: true }, DT); return s; }
function run(s, n) { for (var i = 0; i < n && s.status === 'playing'; i++) L.step(s, {}, DT); }
function goodStart(s) {
  // kaynağın sağına iki kanal, kanalların üst/altına dört tarla (kayalar kaynağa yakın konmaz)
  put(s, 1, 3, C.CANAL); put(s, 1, 2, C.FIELD); put(s, 1, 4, C.FIELD);
}

// T1: 600 adımda durum değişir
var s1 = fresh(42), c0 = s1.coins;
goodStart(s1); run(s1, 600);
check('T1 oyun ilerliyor (600 adım)', s1.coins !== c0 && s1.seasonT > 0 && s1.harvest > 0, 'akçe ' + c0 + '->' + s1.coins.toFixed(2) + ', hasat ' + s1.harvest.toFixed(2));

// T2: tarla kurmadan yalnızca kanal kaz -> başlangıç akçesi ilk vergiye yeter, ikincisine yetmez
var s2 = fresh(7);
put(s2, 1, 3, C.CANAL); run(s2, 60 * 45);
check('T2 kaybetmek mümkün', s2.status === 'over' && s2.overReason.length > 0, 'status=' + s2.status + ' sebep="' + s2.overReason + '"');

// T3: doğru oynanışta skor artar ve ilk vergi ödenir
var s3 = fresh(99); goodStart(s3);
var sc0 = s3.score; run(s3, 60 * 21);
check('T3 skor artıyor ve vergi ödeniyor', s3.score > sc0 && s3.season === 2 && s3.status === 'playing', 'skor ' + sc0 + '->' + s3.score + ', sezon ' + s3.season);

// T3b (ek): sızıntı ve paylaşım kuralı — su yetmezse verim düşer
var s4 = fresh(5);
s4.coins = 999; put(s4, 1, 3, C.CANAL);
for (var x = 2; x < 8; x++) put(s4, x, 3, C.CANAL);
var w = s4.water;
check('T3b kanal sızıntısı akışı azaltır', Math.abs(w.flow - (6 - C.LEAK * w.canals)) < 1e-9, 'kanal ' + w.canals + ' akış ' + w.flow);

// T4: aynı seed iki kez aynı başlangıç
var a = JSON.stringify(L.createState(1234)), b = JSON.stringify(L.createState(1234));
check('T4 yeniden başlatma temiz', a === b && L.createState(1234).status === 'playing');
var s5 = fresh(1234); goodStart(s5); run(s5, 100); L.step(s5, { restart: true }, DT);
check('T4b R ile aynı seedde temiz başlangıç', JSON.stringify(Object.assign({}, s5, { events: [] })) === JSON.stringify(Object.assign(L.createState(1234), { events: [], intro: false })));

// T6: açılış ekranında hiçbir şey olmaz; ilk Boşluk yalnızca ekranı kapatır, saat ilk yerleştirmeyle başlar
var s6 = L.createState(3), g6 = JSON.stringify(s6.grid);
run(s6, 600);
var still = s6.intro && s6.seasonT === 0 && s6.coins === C.START_COINS;
L.step(s6, { action: true }, DT);
check('T6 başlamadan saat işlemez, ilk Boşluk bir şey koymaz', still && !s6.intro && JSON.stringify(s6.grid) === g6 && !s6.started,
  'intro=' + s6.intro + ' seasonT=' + s6.seasonT);
L.step(s6, { tap: { x: 1, y: 3 } }, DT); run(s6, 60);
check('T6b ilk yerleştirmeyle saat başlar', s6.started && s6.seasonT > 0.9, 'seasonT=' + s6.seasonT.toFixed(2));

// T7: kaynağın hemen yanındaki tarla sulanmaz; su yalnızca kanaldan gelir
var s7 = fresh(11);
put(s7, 0, 2, C.FIELD);
check('T7 kaynak yanı tarla kuru', s7.water.fields === 0 && !s7.water.wetField[2 * C.W], 'ıslak tarla ' + s7.water.fields);
put(s7, 1, 3, C.CANAL); put(s7, 1, 2, C.FIELD);
check('T7b kanala bitişik tarla ıslak (kaynak yanı yine kuru)', s7.water.fields === 1 && s7.water.wetField[2 * C.W + 1] && !s7.water.wetField[2 * C.W]);

// T8: kaldırma aracı dokunuşla çalışır, kaya ve kaynak kaldırılmaz
var s8 = fresh(13);
L.step(s8, { tap: { x: 1, y: 3 } }, DT);
L.step(s8, { tap: { tool: C.REMOVE } }, DT);
L.step(s8, { tap: { x: 1, y: 3 } }, DT);
L.step(s8, { tap: { x: 0, y: 3 } }, DT);
check('T8 kaldır aracı kanalı siler, kaynağa dokunmaz', s8.grid[3 * C.W + 1] === C.EMPTY && s8.grid[3 * C.W] === C.SPRING && s8.tool === C.REMOVE);

// T9: denge — kanal ağı kurmadan beklemek kaybettirir, kanal + tarla ağı kurmak kazandırır
function plan(seed, steps) {
  var s = fresh(seed), k = 0;
  while (s.status === 'playing') {
    if (k < steps.length && s.grid[steps[k][1] * C.W + steps[k][0]] !== C.EMPTY) { k++; continue; }
    if (k < steps.length && s.coins >= C.COST[steps[k][2]]) { put(s, steps[k][0], steps[k][1], steps[k][2]); k++; }
    else L.step(s, {}, DT);
  }
  return s;
}
var pas = 0, ok = 0;
for (var sd = 1; sd <= 8; sd++) {
  // pasif: bir kanal, üç tarla, sonra bekle
  if (plan(sd, [[1, 3, C.CANAL], [1, 2, C.FIELD], [1, 4, C.FIELD], [2, 3, C.FIELD]]).status === 'won') pas++;
  // orta: iki kanal, beş tarla
  if (plan(sd, [[1, 3, C.CANAL], [1, 2, C.FIELD], [1, 4, C.FIELD], [2, 3, C.CANAL], [2, 2, C.FIELD], [2, 4, C.FIELD], [3, 3, C.FIELD]]).status === 'won') ok++;
}
check('T9 pasif 3 tarla kazanmaz', pas === 0, 'pasif zafer ' + pas + '/8');
check('T9b kanal ağı genişletmek kazanır', ok === 8, 'zafer ' + ok + '/8');

console.log(fails ? 'ÖZET: ' + fails + ' FAIL' : 'ÖZET: hepsi PASS');
if (fails) process.exit(1);
