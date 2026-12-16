// Sahte DOM ile yükleme/bağlantı testi: node test-dom.js
var fails = 0;
function check(n, ok, i) { console.log((ok ? 'PASS ' : 'FAIL ') + n + (i ? ' — ' + i : '')); if (!ok) fails++; }
var calls = 0, rafQ = [], listeners = {}, cl = {};
var ctx = new Proxy({}, { get: function (t, p) { if (p in t) return t[p]; if (p === 'createRadialGradient') return function () { calls++; return { addColorStop: function () {} }; }; return function () { calls++; }; }, set: function (t, p, v) { t[p] = v; return true; } });
var canvas = { width: 480, height: 640, getContext: function () { return ctx; }, addEventListener: function (n, f) { cl[n] = f; }, getBoundingClientRect: function () { return { left: 0, top: 0, width: 480, height: 640 }; } };
global.document = { readyState: 'complete', getElementById: function () { return canvas; }, addEventListener: function () {} };
function FakeAudio() { return { createOscillator: function () { return { frequency: {}, connect: function () {}, start: function () {}, stop: function () {} }; }, createGain: function () { return { gain: { exponentialRampToValueAtTime: function () {} }, connect: function () {} }; }, destination: {}, currentTime: 0 }; }
global.window = { addEventListener: function (n, f) { listeners[n] = f; }, requestAnimationFrame: function (f) { rafQ.push(f); }, AudioContext: FakeAudio };
global.AudioContext = FakeAudio;
var store = {}; global.localStorage = { getItem: function (k) { return store[k] || null; }, setItem: function (k, v) { store[k] = v; } };
global.requestAnimationFrame = window.requestAnimationFrame;
var api = null, ts = 0;
function frames(n) { for (var i = 0; i < n; i++) { var f = rafQ.shift(); ts += 16.7; if (f) f(ts); } }
function key(type, k) { listeners[type]({ key: k, preventDefault: function () {} }); }
try {
  require('./logic.js'); require('./render.js'); require('./main.js');
  // main.js, window varken bootstrap()'ı kendisi çağırır (index.html'deki gibi); api'yi oradan alırız
  api = window.GameMain && window.GameMain.api;
  check('T5a yükleme ve bootstrap istisnasız', !!api && typeof window.GameMain.bootstrap === 'function');
} catch (e) { check('T5a yükleme ve bootstrap istisnasız', false, String(e && e.stack)); process.exit(1); }
calls = 0; frames(120);
check('T5b 120 karede çizim çağrısı', calls > 0, 'çağrı=' + calls);
var f0 = api.getState().fuel, sp0 = Math.hypot(api.getState().vx, api.getState().vy);
key('keydown', ' '); frames(30); key('keyup', ' ');
var s = api.getState(), sp1 = Math.hypot(s.vx, s.vy);
check('T5c Boşluk itki verir (state değişir)', s.started && sp1 > sp0 + 1, 'hız ' + sp0.toFixed(1) + '->' + sp1.toFixed(1) + ', yakıt ' + f0 + '->' + s.fuel.toFixed(1));
s.status = 'over'; s.overReason = 'test';
frames(30);
key('keydown', 'r'); key('keyup', 'r'); frames(5);
check('T5d R ile yeniden başlar', api.getState().status === 'playing' && api.getState().score === 0 && !api.getState().started);
// T5e — dokunma: sağ yarıya basmak itki verir
sp0 = Math.hypot(api.getState().vx, api.getState().vy);
cl.pointerdown({ clientX: 400, clientY: 100, preventDefault: function () {} }); frames(20); cl.pointerup({});
s = api.getState();
check('T5e sağ yarıya dokunma itki verir', s.started && Math.hypot(s.vx, s.vy) > sp0 + 1);
// T5f — R oyun sırasında da yeniden başlatır
s = api.getState(); s.score = 3;
key('keydown', 'r'); key('keyup', 'r'); frames(2);
check('T5f R oyun sırasında yeniden başlatır', api.getState() !== s && api.getState().score === 0 && !api.getState().started);
// T5g — sol yarıya dokunma fren (yavaşlatır)
sp0 = Math.hypot(api.getState().vx, api.getState().vy);
cl.pointerdown({ clientX: 60, clientY: 100, pointerType: 'touch', preventDefault: function () {} }); frames(20); cl.pointerup({});
s = api.getState();
check('T5g sol yarıya dokunma yavaşlatır', s.started && Math.hypot(s.vx, s.vy) < sp0 - 1);
console.log(fails ? 'ÖZET: ' + fails + ' FAIL' : 'ÖZET: hepsi PASS');
if (fails) process.exit(1);
