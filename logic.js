// Otlak Dönüşü — saf oyun mantığı (DOM yok). Sürüyü 6 çayır arasında gezdirip
// otların lojistik büyümesini bozmadan koyun satarak sezon kotalarını tuttursun.

/** Ayarlanabilir değerler (oyun dengesi buradan değişir). */
var CONFIG = {
  paddocks: 6,          // çayır sayısı (3x2)
  grassMax: 100,        // çayır taşıma kapasitesi
  regrow: 0.22,         // lojistik büyüme hızı r: dg/dt = r*g*(1-g/max)
  desertAt: 2,          // bu değerin altına inen çayır kalıcı çöl olur
  eatPerSheep: 0.6,     // koyun başına saniyede yenen ot
  fullFeedGrass: 30,    // bu ot seviyesinin üstünde sürü tam doyar
  satietyGain: 30,      // tam doyumda tokluk artışı (/sn)
  satietyDrain: 12,     // sabit tokluk kaybı (/sn)
  starveEvery: 1.0,     // tokluk 0 iken kaç saniyede bir koyun ölür
  birthSatiety: 70,     // bu tokluğun üstünde doğum olur
  birthRate: 0.05,      // koyun başına saniyede doğum
  moveTime: 1.0,        // çayır değiştirme süresi (sn)
  seasonLen: 30,        // sezon süresi (sn)
  seasons: 8,           // kazanmak için sezon sayısı
  quotaBase: 4,         // 1. sezon kotası
  quotaStep: 2,         // her sezon kota artışı
  startHerd: 6
};

/** Deterministik PRNG (mulberry32); durumu state.rng içinde tutulur. */
function rand(state) {
  var t = (state.rng = (state.rng + 0x6D2B79F5) | 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** Sezon n (1'den başlar) için satış kotası. */
function quotaFor(n) { return CONFIG.quotaBase + CONFIG.quotaStep * (n - 1); }

/** Başlangıç durumu. */
function createState(seed) {
  var s = {
    rng: (seed >>> 0) || 1, seed: seed >>> 0,
    status: 'playing', overReason: '', started: false,
    grass: [], desert: [],
    herd: CONFIG.startHerd, at: 0, target: 0, moveT: 0,
    satiety: 80, starveT: 0, birthAcc: 0,
    season: 1, seasonT: 0, sold: 0, quota: quotaFor(1),
    score: 0, time: 0, events: []
  };
  for (var i = 0; i < CONFIG.paddocks; i++) {
    s.grass.push(Math.round(55 + rand(s) * 35));
    s.desert.push(false);
  }
  return s;
}

function endGame(s, status, reason) {
  s.status = status; s.overReason = reason;
  s.events.push({ type: status === 'won' ? 'win' : 'over' });
}

/** Durumu dt saniye ilerletir. input: {move:-1|0..5, sell:bool, restart:bool, any:bool} */
function step(s, input, dt) {
  input = input || {};
  s.events = [];
  if (s.status !== 'playing') return s;
  var moveReq = typeof input.move === 'number' ? input.move : -1;
  if (!s.started) {
    if (input.any || input.sell || moveReq >= 0) s.started = true; else return s;
  }
  s.time += dt;

  // Girdi: çayır değiştir
  if (moveReq >= 0 && moveReq < CONFIG.paddocks && moveReq !== s.target) {
    s.target = moveReq; s.moveT = CONFIG.moveTime;
    s.events.push({ type: 'move', to: moveReq });
  }
  // Girdi: koyun sat
  if (input.sell && s.herd > 1) {
    s.herd -= 1; s.sold += 1; s.score += 1;
    s.events.push({ type: 'sell' });
  }

  // Otlar büyür (lojistik); çöl büyümez
  for (var i = 0; i < CONFIG.paddocks; i++) {
    if (s.desert[i]) continue;
    var g = s.grass[i];
    s.grass[i] = Math.min(CONFIG.grassMax, g + CONFIG.regrow * g * (1 - g / CONFIG.grassMax) * dt);
  }

  // Sürü yer ya da yoldadır
  var fed = 0;
  if (s.moveT > 0) {
    s.moveT -= dt;
    if (s.moveT <= 0) { s.moveT = 0; s.at = s.target; }
  } else {
    var p = s.at;
    var gp = s.desert[p] ? 0 : s.grass[p];
    fed = Math.min(1, gp / CONFIG.fullFeedGrass);
    var eat = Math.min(gp, s.herd * CONFIG.eatPerSheep * fed * dt);
    if (!s.desert[p]) {
      s.grass[p] = gp - eat;
      if (s.grass[p] < CONFIG.desertAt) {
        s.grass[p] = 0; s.desert[p] = true;
        s.events.push({ type: 'desert', at: p });
      }
    }
  }
  s.satiety = Math.max(0, Math.min(100, s.satiety + (fed * CONFIG.satietyGain - CONFIG.satietyDrain) * dt));

  // Açlık ve doğum
  if (s.satiety <= 0) {
    s.starveT += dt;
    if (s.starveT >= CONFIG.starveEvery) {
      s.starveT = 0; s.herd -= 1; s.events.push({ type: 'death' });
    }
  } else s.starveT = 0;
  if (s.satiety > CONFIG.birthSatiety) {
    s.birthAcc += s.herd * CONFIG.birthRate * dt;
    while (s.birthAcc >= 1) { s.birthAcc -= 1; s.herd += 1; s.events.push({ type: 'birth' }); }
  }

  if (s.herd <= 0) { s.herd = 0; endGame(s, 'over', 'Sürü açlıktan kırıldı'); return s; }
  var alive = 0;
  for (var k = 0; k < CONFIG.paddocks; k++) if (!s.desert[k]) alive++;
  if (alive === 0) { endGame(s, 'over', 'Bütün çayırlar çöle döndü'); return s; }

  // Sezon sonu: kota kontrolü
  s.seasonT += dt;
  if (s.seasonT >= CONFIG.seasonLen) {
    if (s.sold < s.quota) {
      endGame(s, 'over', 'Sezon kotası tutmadı (' + s.sold + '/' + s.quota + ' koyun)');
      return s;
    }
    s.events.push({ type: 'season' });
    if (s.season >= CONFIG.seasons) {
      s.score += s.herd;
      endGame(s, 'won', '');
      return s;
    }
    s.season += 1; s.seasonT = 0; s.sold = 0; s.quota = quotaFor(s.season);
  }
  return s;
}

if (typeof module !== 'undefined') module.exports = { createState, step, CONFIG, quotaFor };
if (typeof window !== 'undefined') window.GameLogic = { createState, step, CONFIG, quotaFor };
