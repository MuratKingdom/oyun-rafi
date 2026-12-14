// Rüzgâr Katı — saf oyun mantığı (DOM yok).
// Balonu yalnızca dikeyde kontrol edersin (brülör); yatay hareketi bulunduğun
// katmanın rüzgârı belirler. Doğru katmanı seçip hedef alana yavaşça in.
var W = 800, H = 500, GROUND = 460, CEIL = 40;
var BANDS = 5, BAND_H = (GROUND - CEIL) / BANDS;
var CRASH_VY = 45, WIN_PADS = 8, EDGE = 24, FUEL_MAX = 100;

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// PRNG durumu state.rng içinde sayı olarak tutulur (deterministik, kalıntısız).
function rand(state) {
  var r = mulberry32(state.rng)();
  state.rng = (state.rng + 0x6D2B79F5) | 0;
  return r;
}

function rollWinds(state) {
  var maxW = Math.min(40, 22 + state.level * 3), winds = [], i;
  for (i = 0; i < BANDS; i++) {
    var m = 12 + rand(state) * (maxW - 12);
    winds.push(Math.round((rand(state) < 0.5 ? -m : m) * 10) / 10);
  }
  // Her iki yönde en az bir katman olsun: her hedef ulaşılabilir kalır.
  var hasPos = winds.some(function (w) { return w > 0; });
  var hasNeg = winds.some(function (w) { return w < 0; });
  if (!hasPos) winds[Math.floor(rand(state) * BANDS)] *= -1;
  if (!hasNeg) {
    var k = Math.floor(rand(state) * BANDS);
    if (winds.filter(function (w) { return w > 0; }).length === 1 && winds[k] > 0) k = (k + 1) % BANDS;
    winds[k] = -Math.abs(winds[k]);
  }
  // Yere en yakın katman daha sakin: iniş yapılabilir kalsın.
  winds[BANDS - 1] = Math.round(winds[BANDS - 1] * 5) / 10;
  state.winds = winds;
}

function placePad(state) {
  state.padW = Math.max(46, 110 - state.level * 7);
  var x, tries = 0;
  do {
    x = 80 + rand(state) * (W - 160);
    tries++;
  } while (Math.abs(x - state.x) < 220 && tries < 50);
  state.padX = Math.round(x);
}

function createState(seed) {
  var s = {
    seed: seed >>> 0, rng: (seed >>> 0) || 1,
    x: W / 2, y: GROUND, vx: 0, vy: 0, heat: 0, burning: false,
    onGround: true, fuel: FUEL_MAX, level: 0, pads: 0, score: 0,
    status: 'playing', overReason: '', t: 0, lastLandVy: 0, events: []
  };
  rollWinds(s);
  placePad(s);
  return s;
}

function bandAt(y) {
  var b = Math.floor((y - CEIL) / BAND_H);
  return Math.max(0, Math.min(BANDS - 1, b));
}

function step(state, input, dt) {
  input = input || {};
  if (state.status !== 'playing') return state;
  state.t += dt;
  var burn = !!input.action && state.fuel > 0;
  state.burning = burn;
  if (burn) {
    state.heat = Math.min(1, state.heat + 0.6 * dt);
    state.fuel = Math.max(0, state.fuel - 3.5 * dt);
  } else {
    state.heat = Math.max(0, state.heat - 0.25 * dt);
  }
  var ay = 120 * (0.5 - state.heat); // pozitif = aşağı
  if (state.onGround) {
    if (ay < 0) { state.onGround = false; state.vy = -5; state.y = GROUND - 0.5; state.events.push('lift'); }
    else {
      if (state.fuel <= 0 && !onPad(state)) return over(state, 'Yakıt bitti, hedefin dışında karada kaldın');
      return state;
    }
  }
  state.vy += ay * dt;
  state.vy -= state.vy * 0.8 * dt;
  var wind = state.winds[bandAt(state.y)];
  state.vx += (wind - state.vx) * 1.5 * dt;
  state.x += state.vx * dt;
  state.y += state.vy * dt;
  if (state.y < CEIL) { state.y = CEIL; if (state.vy < 0) state.vy = 0; }
  // Kenarlarda yamaç: balon yamaca yaslanır, yatay hız sıfırlanır.
  if (state.x < EDGE) { state.x = EDGE; state.vx = 0; }
  if (state.x > W - EDGE) { state.x = W - EDGE; state.vx = 0; }
  if (state.y >= GROUND) {
    state.y = GROUND;
    state.lastLandVy = state.vy;
    if (state.vy > CRASH_VY) {
      state.events.push('crash');
      return over(state, (state.fuel <= 0 ? 'Yakıt bitti, balon düştü — ' : 'Sert indin — ') + Math.round(state.vy) + ' > ' + CRASH_VY + ' px/s');
    }
    state.vy = 0; state.vx = 0; state.onGround = true;
    if (onPad(state)) {
      var dx = Math.abs(state.x - state.padX), half = state.padW / 2;
      var bonus = Math.round(50 * (1 - dx / half));
      state.score += 100 + bonus;
      state.pads += 1;
      state.level += 1;
      state.events.push('pad');
      if (state.pads >= WIN_PADS) { state.status = 'won'; state.events.push('won'); return state; }
      state.fuel = FUEL_MAX; // hedefte ikmal: depo dolar
      rollWinds(state);
      placePad(state);
    } else {
      state.events.push('land');
    }
  }
  return state;
}

function onPad(state) { return Math.abs(state.x - state.padX) <= state.padW / 2; }
function over(state, reason) {
  state.status = 'over'; state.overReason = reason; state.events.push('over');
  return state;
}

var CONST = { W: W, H: H, GROUND: GROUND, CEIL: CEIL, BANDS: BANDS, BAND_H: BAND_H, CRASH_VY: CRASH_VY, WIN_PADS: WIN_PADS, FUEL_MAX: FUEL_MAX };
if (typeof module !== 'undefined') module.exports = { createState, step, bandAt, CONST };
if (typeof window !== 'undefined') window.GameLogic = { createState, step, bandAt, CONST };
