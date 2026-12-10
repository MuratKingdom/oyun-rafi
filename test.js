// Kanal Payı — headless mantık testleri (T1–T4).
var L = require('./logic.js'), C = L.C, DT = 1 / 60, fails = 0;
function check(n, ok, i) { console.log((ok ? 'PASS ' : 'FAIL ') + n + (i ? ' — ' + i : '')); if (!ok) fails++; }
function put(s, x, y, tool) { s.cx = x; s.cy = y; s.tool = tool; L.step(s, { action: true }, DT); }
function run(s, n) { for (var i = 0; i < n && s.status === 'playing'; i++) L.step(s, {}, DT); }
function goodStart(s) {
  // kaynağın sağına iki kanal, kanalların üst/altına dört tarla (kayalar kaynağa yakın konmaz)
  put(s, 1, 3, C.CANAL); put(s, 1, 2, C.FIELD); put(s, 1, 4, C.FIELD);
}

// T1: 600 adımda durum değişir
var s1 = L.createState(42), c0 = s1.coins;
goodStart(s1); run(s1, 600);
check('T1 oyun ilerliyor (600 adım)', s1.coins !== c0 && s1.seasonT > 0 && s1.harvest > 0, 'akçe ' + c0 + '->' + s1.coins.toFixed(2) + ', hasat ' + s1.harvest.toFixed(2));

// T2: tarla kurmadan yalnızca kanal kaz -> başlangıç akçesi ilk vergiye yeter, ikincisine yetmez
var s2 = L.createState(7);
put(s2, 1, 3, C.CANAL); run(s2, 60 * 45);
check('T2 kaybetmek mümkün', s2.status === 'over' && s2.overReason.length > 0, 'status=' + s2.status + ' sebep="' + s2.overReason + '"');

// T3: doğru oynanışta skor artar ve ilk vergi ödenir
var s3 = L.createState(99); goodStart(s3);
var sc0 = s3.score; run(s3, 60 * 21);
check('T3 skor artıyor ve vergi ödeniyor', s3.score > sc0 && s3.season === 2 && s3.status === 'playing', 'skor ' + sc0 + '->' + s3.score + ', sezon ' + s3.season);

// T3b (ek): sızıntı ve paylaşım kuralı — su yetmezse verim düşer
var s4 = L.createState(5);
s4.coins = 999; put(s4, 1, 3, C.CANAL);
for (var x = 2; x < 8; x++) put(s4, x, 3, C.CANAL);
var w = s4.water;
check('T3b kanal sızıntısı akışı azaltır', Math.abs(w.flow - (6 - C.LEAK * w.canals)) < 1e-9, 'kanal ' + w.canals + ' akış ' + w.flow);

// T4: aynı seed iki kez aynı başlangıç
var a = JSON.stringify(L.createState(1234)), b = JSON.stringify(L.createState(1234));
check('T4 yeniden başlatma temiz', a === b && L.createState(1234).status === 'playing');
var s5 = L.createState(1234); goodStart(s5); run(s5, 100); L.step(s5, { restart: true }, DT);
check('T4b R ile aynı seedde temiz başlangıç', JSON.stringify(Object.assign({}, s5, { events: [] })) === JSON.stringify(Object.assign(L.createState(1234), { events: [] })));

console.log(fails ? 'ÖZET: ' + fails + ' FAIL' : 'ÖZET: hepsi PASS');
if (fails) process.exit(1);
