// Sahte DOM ile yükleme/bağlantı testi: node test-dom.js
var fails = 0, out = [];
function check(n, ok, info) { out.push((ok ? 'PASS ' : 'FAIL ') + n + (info ? ' — ' + info : '')); if (!ok) fails++; }
var calls = 0;
var ctx2d = new Proxy({}, {
  get: function (t, k) {
    if (k in t) return t[k];
    if (k === 'createLinearGradient') return function () { calls++; return { addColorStop: function () {} }; };
    return function () { calls++; };
  },
  set: function (t, k, v) { t[k] = v; return true; }
});
var listeners = {}, canvasListeners = {}, rafQ = [];
var canvas = { width: 800, height: 500, getContext: function () { return ctx2d; },
  addEventListener: function (t, f) { (canvasListeners[t] = canvasListeners[t] || []).push(f); } };
global.window = {
  addEventListener: function (t, f) { (listeners[t] = listeners[t] || []).push(f); },
  requestAnimationFrame: function (f) { rafQ.push(f); return rafQ.length; }
};
global.document = { readyState: 'loading', getElementById: function () { return canvas; }, addEventListener: function () {} };
var store = {};
global.localStorage = { getItem: function (k) { return k in store ? store[k] : null; }, setItem: function (k, v) { store[k] = String(v); } };
function FakeAC() {
  var node = function () { return { connect: function () {}, start: function () {}, stop: function () {}, type: '',
    frequency: { setValueAtTime: function () {} }, gain: { setValueAtTime: function () {}, exponentialRampToValueAtTime: function () {} } }; };
  this.currentTime = 0; this.destination = {}; this.createOscillator = node; this.createGain = node;
}
global.AudioContext = FakeAC; window.AudioContext = FakeAC;
global.requestAnimationFrame = window.requestAnimationFrame;

var t = 0;
function frames(n) { for (var i = 0; i < n; i++) { var q = rafQ; rafQ = []; t += 1000 / 60; q.forEach(function (f) { f(t); }); } }
function key(type, code, k) { (listeners[type] || []).forEach(function (f) { f({ code: code, key: k, preventDefault: function () {} }); }); }

var ok = true, err = '';
try {
  require('./logic.js'); require('./render.js'); var M = require('./main.js');
  M.bootstrap();
} catch (e) { ok = false; err = e.stack; }
check('T5a yükleme + bootstrap istisnasız', ok, err);
if (ok) {
  var c0 = calls; frames(120);
  check('T5b 120 karede çizim', calls - c0 > 0, 'ctx çağrısı ' + (calls - c0));
  var g = window.GameMain.game, before = JSON.stringify({ t: g.state.target, st: g.state.started, m: g.state.moveT });
  key('keydown', 'Digit4', '4'); frames(30);
  var after = JSON.stringify({ t: g.state.target, st: g.state.started, m: g.state.moveT });
  key('keyup', 'Digit4', '4');
  check('T5c tuş girdisi state değiştirir', before !== after, before + ' → ' + after);
  g.state.status = 'over'; g.state.overReason = 'test';
  key('keydown', 'KeyR', 'r'); frames(1);
  check('T5d R ile yeniden başlatma', g.state.status === 'playing' && g.state.score === 0, 'status=' + g.state.status);
  check('T5e dinleyiciler bağlı (keydown/keyup/pointerdown)', !!listeners.keydown && !!listeners.keyup && !!canvasListeners.pointerdown);
}
out.forEach(function (l) { console.log(l); });
console.log('ÖZET: ' + (out.length - fails) + '/' + out.length + ' PASS');
if (fails) process.exit(1);
