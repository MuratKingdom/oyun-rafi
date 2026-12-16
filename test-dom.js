var fails = 0;
function check(n, ok, i) { console.log((ok ? 'PASS ' : 'FAIL ') + n + (i ? ' — ' + i : '')); if (!ok) fails++; }
var calls = 0, rafQ = [], listeners = {}, cl = {};
var ctx = new Proxy({}, { get: function (t, p) { if (p in t) return t[p]; return function () { calls++; }; }, set: function (t, p, v) { t[p] = v; return true; } });
var canvas = { getContext: function () { return ctx; }, addEventListener: function (n, f) { cl[n] = f; }, getBoundingClientRect: function () { return { left: 0, top: 0, width: 480, height: 528 }; } };
global.document = { readyState: 'complete', getElementById: function () { return canvas; }, addEventListener: function () {} };
global.window = { addEventListener: function (n, f) { listeners[n] = f; }, requestAnimationFrame: function (f) { rafQ.push(f); }, AudioContext: function () { return { createOscillator: function () { return { frequency: {}, connect: function () {}, start: function () {}, stop: function () {} }; }, createGain: function () { return { gain: { exponentialRampToValueAtTime: function () {} }, connect: function () {} }; }, destination: {}, currentTime: 0 }; } };
var store = {}; global.localStorage = { getItem: function (k) { return store[k] || null; }, setItem: function (k, v) { store[k] = v; } };
global.requestAnimationFrame = window.requestAnimationFrame;
var api = null, ts = 0;
function frames(n) { for (var i = 0; i < n; i++) { var f = rafQ.shift(); ts += 16.7; if (f) f(ts); } }
try {
  require('./logic.js'); require('./render.js');
  api = require('./main.js').bootstrap();
  check('T5a yükleme ve bootstrap istisnasız', !!api);
} catch (e) { check('T5a yükleme ve bootstrap istisnasız', false, String(e && e.stack)); process.exit(1); }
calls = 0; frames(120);
check('T5b 120 karede çizim çağrısı', calls > 0, 'çağrı=' + calls);
var s = api.getState(), cx0 = s.cx;
listeners.keydown({ key: 'ArrowRight', preventDefault: function () {} }); listeners.keyup({ key: 'ArrowRight' });
frames(10);
check('T5c0 açılış ekranında tuş oyunu oynatmaz', api.getState().intro === true && api.getState().cx === cx0);
listeners.keydown({ key: ' ', preventDefault: function () {} }); listeners.keyup({ key: ' ' });
frames(10);
check('T5c1 Boşluk açılış ekranını kapatır', api.getState().intro === false && !api.getState().started);
listeners.keydown({ key: 'ArrowRight', preventDefault: function () {} }); listeners.keyup({ key: 'ArrowRight' });
frames(30);
check('T5c tuş state değiştirir', api.getState().cx !== cx0, 'cx ' + cx0 + '->' + api.getState().cx);
// dokunuş: araç çubuğunun üçüncü düğmesi (y 392–440) kaldırma aracını seçer
cl.pointerdown({ clientX: 400, clientY: 410, pointerType: 'touch' }); frames(3);
check('T5e dokunuşla Kaldır aracı seçilir', api.getState().tool === 5, 'tool=' + api.getState().tool);
s = api.getState(); s.status = 'over'; s.overReason = 'test';
frames(30);
listeners.keydown({ key: 'r', preventDefault: function () {} }); listeners.keyup({ key: 'r' });
frames(5);
check('T5d R ile yeniden başlar', api.getState().status === 'playing');
console.log(fails ? 'ÖZET: ' + fails + ' FAIL' : 'ÖZET: hepsi PASS');
if (fails) process.exit(1);
