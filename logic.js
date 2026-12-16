// Kanal Payı — saf oyun mantığı (DOM yok).
var W = 10, H = 7, SPRING_X = 0, SPRING_Y = 3;
var EMPTY = 0, ROCK = 1, CANAL = 2, FIELD = 3, SPRING = 4, REMOVE = 5; // REMOVE: kaldırma aracı (kare türü değil)
var COST = { 2: 3, 3: 6 };
var SEASON_LEN = 20, SEASONS = 10, LEAK = 0.25, YIELD = 0.6, START_COINS = 20;
// Vergi = TAX_BASE + TAX_STEP × sezon. Denetim: 5'lik adımda kanal kurmadan 3 tarlayla pasif zafer mümkündü.
var TAX_BASE = 6, TAX_STEP = 6;

function mulberry32(a) {
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function baseFlow(season) { return 6 - 0.4 * Math.max(0, season - 3); }
function taxFor(season) { return TAX_BASE + TAX_STEP * season; }

function createState(seed) {
  seed = (seed >>> 0) || 1;
  var rnd = mulberry32(seed), grid = [], i;
  for (i = 0; i < W * H; i++) grid.push(EMPTY);
  grid[SPRING_Y * W + SPRING_X] = SPRING;
  var placed = 0, guard = 0;
  while (placed < 9 && guard < 500) {
    guard++;
    var x = 1 + Math.floor(rnd() * (W - 1)), y = Math.floor(rnd() * H);
    if (x <= 2 && Math.abs(y - SPRING_Y) <= 1) continue;
    if (grid[y * W + x] !== EMPTY) continue;
    grid[y * W + x] = ROCK; placed++;
  }
  var s = {
    seed: seed, W: W, H: H, grid: grid, cx: 1, cy: SPRING_Y, tool: CANAL,
    coins: START_COINS, harvest: 0, score: 0, season: 1, seasonT: 0, started: false, intro: true,
    status: 'playing', overReason: '', events: [], water: null, lastPaid: 0
  };
  s.water = computeWater(s);
  return s;
}

function computeWater(s) {
  var wet = [], i, q = [SPRING_Y * W + SPRING_X], canals = 0, fields = 0, wetField = [];
  for (i = 0; i < W * H; i++) { wet.push(false); wetField.push(false); }
  wet[q[0]] = true;
  while (q.length) {
    var c = q.shift(), x = c % W, y = (c - x) / W;
    var nb = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]];
    for (var k = 0; k < 4; k++) {
      var nx = nb[k][0], ny = nb[k][1];
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      var n = ny * W + nx;
      if (s.grid[n] === CANAL && !wet[n]) { wet[n] = true; canals++; q.push(n); }
      // tarla yalnızca ıslak kanaldan su alır; kaynağın hemen yanı sulamaz
      else if (s.grid[n] === FIELD && !wetField[n] && s.grid[c] === CANAL) { wetField[n] = true; fields++; }
    }
  }
  var flow = Math.max(0, baseFlow(s.season) - LEAK * canals);
  var share = fields ? Math.min(1, flow / fields) : 1;
  return { wet: wet, wetField: wetField, canals: canals, fields: fields, flow: flow, share: share };
}

function place(s, idx, tool) {
  var g = s.grid[idx];
  if (tool === REMOVE) {
    if (g === CANAL || g === FIELD) { s.grid[idx] = EMPTY; s.events.push('remove'); s.water = computeWater(s); }
    else s.events.push('nope');
    return;
  }
  if (g !== EMPTY) { s.events.push('nope'); return; } // dolu kare: önce E ile kaldır
  if (s.coins < COST[tool]) { s.events.push('poor'); return; }
  s.coins -= COST[tool];
  s.grid[idx] = tool;
  s.started = true;
  s.events.push(tool === CANAL ? 'canal' : 'field');
  s.water = computeWater(s);
}

function step(s, input, dt) {
  s.events = [];
  input = input || {};
  if (s.status !== 'playing') {
    if (input.restart || input.action || input.tap) {
      var n = createState((s.seed * 1103515245 + 12345) >>> 0);
      for (var k in n) s[k] = n[k];
      s.intro = false; s.events = ['restart'];
    }
    return s;
  }
  if (input.restart) { var r = createState(s.seed); for (var k2 in r) s[k2] = r[k2]; s.intro = false; s.events = ['restart']; return s; }
  // Açılış ekranı: ilk dokunuş/Boşluk yalnızca kuralları kapatır, hiçbir şey koymaz; saat ilk yerleştirmeyle başlar.
  if (s.intro) {
    if (input.action || input.tap) { s.intro = false; s.events.push('begin'); }
    return s;
  }
  if (input.left) s.cx = Math.max(0, s.cx - 1);
  if (input.right) s.cx = Math.min(W - 1, s.cx + 1);
  if (input.up) s.cy = Math.max(0, s.cy - 1);
  if (input.down) s.cy = Math.min(H - 1, s.cy + 1);
  if (input.tool1) s.tool = CANAL;
  if (input.tool2) s.tool = FIELD;
  if (input.tool3) s.tool = REMOVE;
  if (input.toggle) s.tool = s.tool === CANAL ? FIELD : s.tool === FIELD ? REMOVE : CANAL;
  if (input.remove) {
    var ri = s.cy * W + s.cx;
    if (s.grid[ri] === CANAL || s.grid[ri] === FIELD) { s.grid[ri] = EMPTY; s.events.push('remove'); s.water = computeWater(s); }
  }
  if (input.tap) {
    if (input.tap.tool) s.tool = input.tap.tool;
    else if (input.tap.x >= 0 && input.tap.x < W && input.tap.y >= 0 && input.tap.y < H) {
      s.cx = input.tap.x; s.cy = input.tap.y; place(s, s.cy * W + s.cx, s.tool);
    }
  }
  if (input.action) place(s, s.cy * W + s.cx, s.tool);
  if (!s.started) return s;

  var w = s.water, gain = w.fields * YIELD * w.share * dt;
  s.coins += gain; s.harvest += gain;
  s.seasonT += dt;
  if (s.seasonT >= SEASON_LEN) {
    var tax = taxFor(s.season);
    if (s.coins + 1e-9 < tax) {
      s.status = 'over';
      s.overReason = 'Vergi ödenemedi: ' + tax + ' akçe lazımdı, ' + Math.floor(s.coins) + ' vardı';
      s.events.push('lose');
    } else {
      s.coins -= tax; s.lastPaid = tax;
      s.seasonT = 0;
      if (s.season >= SEASONS) { s.status = 'won'; s.events.push('win'); }
      else { s.season++; s.water = computeWater(s); s.events.push('tax'); }
    }
  }
  s.score = Math.floor(s.harvest) + (s.status === 'won' ? Math.floor(s.coins) : 0);
  return s;
}

var GameConst = { W: W, H: H, EMPTY: EMPTY, ROCK: ROCK, CANAL: CANAL, FIELD: FIELD, SPRING: SPRING, REMOVE: REMOVE, COST: COST,
  SEASON_LEN: SEASON_LEN, SEASONS: SEASONS, LEAK: LEAK, YIELD: YIELD, TAX_BASE: TAX_BASE, TAX_STEP: TAX_STEP, START_COINS: START_COINS,
  baseFlow: baseFlow, taxFor: taxFor };
if (typeof module !== 'undefined') module.exports = { createState: createState, step: step, computeWater: computeWater, C: GameConst };
if (typeof window !== 'undefined') window.GameLogic = { createState: createState, step: step, computeWater: computeWater, C: GameConst };
