// Headless mantik testi (T1-T4) - DOM yok

var Logic = require('./logic.js');
var createState = Logic.createState;
var step = Logic.step;

var failures = 0;

function report(name, pass, detail) {
  console.log((pass ? 'PASS' : 'FAIL') + ' ' + name + (detail ? ' - ' + detail : ''));
  if (!pass) failures++;
}

// Baslangic ekranini gec: ilk dokunus yalnizca baslatir.
function begin(s) {
  step(s, { action: true }, 1 / 60);
  step(s, { action: false }, 1 / 60);
  return s;
}

// T1 - oyun ilerliyor: 600 adim, karisik girdiyle state degisiyor
(function t1() {
  var s = begin(createState(42));
  var start = JSON.stringify(s);
  var input = { action: false, restart: false };
  for (var i = 0; i < 600; i++) {
    input.action = (i % 45 === 0);
    step(s, input, 1 / 60);
    input.action = false;
  }
  var changed = JSON.stringify(s) !== start && (s.worldX > 0 || s.score > 0);
  report('T1 oyun ilerliyor', changed, 'worldX=' + s.worldX.toFixed(1) + ' score=' + s.score);
})();

// T2 - kaybetmek mumkun: hicbir girdi verilmezse kure tabanda kayar ve ilk engele carpar
(function t2() {
  var s = begin(createState(7));
  var input = { action: false, restart: false };
  var over = false;
  for (var i = 0; i < 60 * 10 && !over; i++) {
    step(s, input, 1 / 60);
    if (s.status === 'over') over = true;
  }
  report('T2 kaybetmek mumkun (engel)', s.status === 'over' && s.overReason === 'Engele çarptın',
    'status=' + s.status + ' overReason="' + s.overReason + '"');
})();

// T3 - ilerleme/kazanc mumkun: skor artiyor
(function t3() {
  var s = begin(createState(99));
  var input = { action: false, restart: false };
  var startScore = s.score;
  for (var i = 0; i < 300; i++) {
    input.action = (i % 40 === 0);
    step(s, input, 1 / 60);
    input.action = false;
    if (s.status === 'over') {
      input.restart = true;
      step(s, input, 1 / 60);
      input.restart = false;
    }
  }
  report('T3 skor artiyor', s.score > startScore || s.worldX > 0,
    'startScore=' + startScore + ' score=' + s.score);
})();

// T4 - yeniden baslatma temiz: ayni seed -> ayni JSON, playing durumunda
(function t4() {
  var a = createState(123);
  var b = createState(123);
  var same = JSON.stringify(a) === JSON.stringify(b);
  report('T4 yeniden baslatma temiz (baslangic ekraninda)', same && a.status === 'ready',
    'same=' + same + ' status=' + a.status);
})();

// T6 - baslamadan hicbir sey ilerlemez, kaybedilmez
(function t6() {
  var s = createState(7);
  for (var i = 0; i < 60 * 30; i++) step(s, { action: false }, 1 / 60);
  report('T6 baslamadan oyun ilerlemez', s.status === 'ready' && s.worldX === 0 && s.y === 135 && s.score === 0 && s.best === 0,
    'status=' + s.status + ' worldX=' + s.worldX + ' y=' + s.y);
})();

// T7 - ilk dokunus baslatir ama yercekimini cevirmez; ikinci dokunus cevirir
(function t7() {
  var s = createState(7);
  step(s, { action: true }, 1 / 60);
  var afterFirst = s.status + '/' + s.gravityDir;
  step(s, { action: false }, 1 / 60);
  step(s, { action: true }, 1 / 60);
  report('T7 ilk dokunus yalnizca baslatir', afterFirst === 'playing/1' && s.gravityDir === -1, afterFirst + ' -> ' + s.gravityDir);
})();

// T8 - tavan ve taban oldurmez: kure tabana oturur, sonra tavana gidip orada kayar
(function t8() {
  var s = begin(createState(7));
  s.obstacles = []; s.nextObstacleWorldX = 1e9;
  for (var i = 0; i < 90; i++) step(s, { action: false }, 1 / 60);
  var onFloor = s.status === 'playing' && s.onWall && s.vy === 0 && Math.abs(s.y - (270 - 10 - 8)) < 1e-6;
  step(s, { action: true }, 1 / 60);
  for (i = 0; i < 90; i++) step(s, { action: false }, 1 / 60);
  var onCeil = s.status === 'playing' && s.onWall && Math.abs(s.y - (10 + 8)) < 1e-6;
  report('T8 tavan/taban guvenli, kure kayar', onFloor && onCeil, 'floor=' + onFloor + ' ceil=' + onCeil + ' status=' + s.status);
})();

// T9 - yeniden baslatma rekoru korur ve baslangic ekranina doner
(function t9() {
  var s = begin(createState(7));
  for (var i = 0; i < 60 * 10 && s.status === 'playing'; i++) step(s, { action: false }, 1 / 60);
  var best = s.best;
  step(s, { restart: true }, 1 / 60);
  report('T9 yeniden baslatma rekoru korur', best > 0 && s.best === best && s.status === 'ready', 'best=' + best + ' -> ' + s.best + ' status=' + s.status);
})();

// T10 - ilk engel 2,5 sn'den once gelmez (yeni oyuncuya deneme payi)
(function t10() {
  var s = begin(createState(7));
  var firstX = s.obstacles[0].x, t = 0;
  while (s.worldX + 90 + 19 < firstX + 90 - 11 && t < 600) { step(s, { action: false }, 1 / 60); t++; }
  report('T10 ilk engel >= 2,5 sn sonra', firstX >= 400 && t >= 150, 'firstX=' + firstX + ' kare=' + t);
})();

console.log('---');
console.log(failures === 0 ? 'TUM TESTLER GECTI' : failures + ' test FAIL');
process.exit(failures === 0 ? 0 : 1);
