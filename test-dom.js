'use strict';
// Sahte DOM ile yükleme/bağlantı testi: node test-dom.js
var fails = 0;
function check(name, ok, info) { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? ' — ' + info : '')); if (!ok) fails++; }

var calls = 0;
var gradient = { addColorStop: function () {} };
var ctx2d = new Proxy({}, {
  get: function (t, k) {
    if (k in t) return t[k];
    if (k === 'measureText') return function () { calls++; return { width: 10 }; };
    return function () { calls++; return gradient; };
  },
  set: function (t, k, v) { t[k] = v; return true; }
});
var canvasListeners = {};
var canvas = { width: 480, height: 540, getContext: function () { return ctx2d; },
  addEventListener: function (t, f) { canvasListeners[t] = f; },
  getBoundingClientRect: function () { return { left: 0, top: 0, width: 480, height: 540 }; } };
var winListeners = {}, rafQ = [], store = {};
global.document = { readyState: 'complete', getElementById: function () { return canvas; }, addEventListener: function () {} };
global.window = { addEventListener: function (t, f) { winListeners[t] = f; },
  requestAnimationFrame: function (f) { rafQ.push(f); } };
global.requestAnimationFrame = global.window.requestAnimationFrame;
global.localStorage = { getItem: function (k) { return store[k] || null; }, setItem: function (k, v) { store[k] = String(v); } };
function FakeAudio() {
  this.currentTime = 0; this.destination = {};
  var node = function () { return { connect: function () {}, start: function () {}, stop: function () {},
    frequency: { setValueAtTime: function () {} }, gain: { setValueAtTime: function () {}, exponentialRampToValueAtTime: function () {} }, type: '' }; };
  this.createOscillator = node; this.createGain = node;
}
global.AudioContext = FakeAudio; global.window.AudioContext = FakeAudio;

var ts = 0;
function frames(n) { for (var i = 0; i < n; i++) { var q = rafQ; rafQ = []; ts += 1000 / 60; q.forEach(function (f) { f(ts); }); } }
function key(type, code, key) { winListeners[type]({ code: code, key: key, preventDefault: function () {} }); }

var ctrl = null, err = null;
try {
  require('./logic.js'); require('./render.js');
  var M = require('./main.js');
  ctrl = M.bootstrap();
} catch (e) { err = e; }
check('T5a yükleme + bootstrap istisnasız', !err && !!ctrl, err ? String(err && err.stack) : '');
if (!ctrl) { console.log('SONUÇ: ' + fails + ' FAIL'); process.exit(1); }

frames(120);
check('T5b çizim yapılıyor', calls > 0, 'ctx çağrısı: ' + calls);

check('T5e açılışta başlangıç ekranı', ctrl.getState().status === 'ready' && ctrl.getState().time === 0, 'status=' + ctrl.getState().status);
// dokunmatik: başlangıç ekranına dokun, sonra HAMLE düğmesi
canvasListeners.pointerdown({ clientX: 240, clientY: 300, pointerType: 'touch', pointerId: 1, preventDefault: function () {} });
frames(2);
var stT = ctrl.getState();
check('T5f dokunuşla başlar (Hazır sayımı)', stT.status === 'playing' && stT.countdown > 0, 'status=' + stT.status);
canvasListeners.pointerdown({ clientX: 352 + 50, clientY: 474 + 25, pointerType: 'touch', pointerId: 2, preventDefault: function () {} });
frames(2);
canvasListeners.pointerup({ pointerId: 2 });
check('T5g HAMLE düğmesi hamle yapar', ctrl.getState().player.dashCd > 0, 'dashCd=' + ctrl.getState().player.dashCd.toFixed(2));
// ikinci parmak: biri sürüklerken diğer parmak hamle
frames(70);
canvasListeners.pointerdown({ clientX: 400, clientY: 252, pointerType: 'touch', pointerId: 3, preventDefault: function () {} });
frames(2);
var cd0 = ctrl.getState().player.dashCd;
canvasListeners.pointerdown({ clientX: 100, clientY: 100, pointerType: 'touch', pointerId: 4, preventDefault: function () {} });
frames(2);
check('T5h ikinci parmak hamle yapar', cd0 === 0 && ctrl.getState().player.dashCd > 0, 'önce ' + cd0 + ' sonra ' + ctrl.getState().player.dashCd.toFixed(2));
canvasListeners.pointerup({ pointerId: 4 }); canvasListeners.pointerup({ pointerId: 3 });

var before = JSON.stringify(ctrl.getState().player);
var px0 = ctrl.getState().player.x;
key('keydown', 'ArrowRight', 'ArrowRight');
frames(30);
key('keyup', 'ArrowRight', 'ArrowRight');
var after = ctrl.getState().player;
check('T5c tuş girdisi state değiştiriyor', JSON.stringify(after) !== before && after.x > px0, 'x ' + px0.toFixed(1) + ' → ' + after.x.toFixed(1));

ctrl.getState().status = 'over';
ctrl.getState().overReason = 'test';
key('keydown', 'KeyR', 'r');
frames(2);
key('keyup', 'KeyR', 'r');
var st = ctrl.getState();
check('T5d R ile yeniden başlıyor', st.status === 'playing' && st.overReason === '' && st.score === 0, 'status=' + st.status);

console.log(fails ? 'SONUÇ: ' + fails + ' FAIL' : 'SONUÇ: hepsi PASS');
process.exit(fails ? 1 : 0);
