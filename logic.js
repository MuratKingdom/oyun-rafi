// Yörünge Avı — saf oyun mantığı. DOM yok, canvas yok.
(function () {
  var C = {
    GM: 1573000,      // merkez yıldızın çekimi (px^3/s^2): r=130'da dairesel hız 110 px/s
    SUN_R: 26,        // yıldız yarıçapı
    R_MAX: 232,       // bu yarıçapı aşan gemi kopar
    R0: 130,          // başlangıç yörüngesi
    THRUST: 30,       // itki ivmesi (px/s^2), hız yönünde (+) veya tersine (-); yarım sn basış ölümcül olmasın
    FUEL0: 100,
    DRAIN: 1,         // ilk girdiden sonra saniyede yakıt kaybı (asıl harcama itki)
    BURN: 15,         // itki sırasında ek yakıt kaybı / sn
    PICK: 16,         // işaret toplama mesafesi
    WIN: 15,          // bu kadar işaret = kazanç
    SUB: 4,           // fizik alt adımı
    TUT_DR: 22        // öğretici ilk işaret: yörüngenin tam karşısında, bu kadar dışarıda (kısa itkiyle ulaşılır)
  };
  function rng(s) { // mulberry32 — durum state.rng içinde
    s.rng = (s.rng + 0x6D2B79F5) | 0;
    var t = s.rng;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function placeBeacon(s) {
    var a0 = Math.atan2(s.y, s.x);
    if (s.score === 0 && !s.beacon) { // ilk işaret öğretici: karşı tarafta, mevcut yörüngenin biraz dışında
      var rt = Math.sqrt(s.x * s.x + s.y * s.y) + C.TUT_DR;
      s.beacon = { x: Math.cos(a0 + Math.PI) * rt, y: Math.sin(a0 + Math.PI) * rt, r: rt };
      return;
    }
    var r = 62 + rng(s) * 150;
    var a = a0 + Math.PI * (0.45 + rng(s) * 1.1); // geminin bulunduğu yerden uzakta
    s.beacon = { x: Math.cos(a) * r, y: Math.sin(a) * r, r: r };
  }
  function createState(seed) {
    seed = (seed >>> 0) || 1;
    var v = Math.sqrt(C.GM / C.R0);
    var s = {
      seed: seed, rng: seed, t: 0, started: false,
      x: C.R0, y: 0, vx: 0, vy: -v, burn: 0,
      fuel: C.FUEL0, score: 0, status: 'playing', overReason: '',
      beacon: null, events: []
    };
    placeBeacon(s);
    return s;
  }
  function physics(s, dir, dt) {
    var h = dt / C.SUB;
    for (var i = 0; i < C.SUB; i++) {
      var r2 = s.x * s.x + s.y * s.y, r = Math.sqrt(r2);
      var g = C.GM / (r2 * r);
      var ax = -s.x * g, ay = -s.y * g;
      if (dir) {
        var sp = Math.sqrt(s.vx * s.vx + s.vy * s.vy) || 1;
        ax += dir * C.THRUST * s.vx / sp; ay += dir * C.THRUST * s.vy / sp;
      }
      s.vx += ax * h; s.vy += ay * h;
      s.x += s.vx * h; s.y += s.vy * h;
    }
  }
  function end(s, why) { s.status = 'over'; s.overReason = why; s.events.push('over'); }
  function step(s, input, dt) {
    if (s.status !== 'playing') return s;
    var dir = 0;
    if (input && input.action) dir += 1;
    if (input && input.brake) dir -= 1;
    if (dir && s.fuel <= 0) dir = 0;
    if (dir) s.started = true;
    if (dir && !s.burn) s.events.push('burn');
    s.burn = dir;
    s.t += dt;
    physics(s, dir, dt);
    if (s.started) {
      s.fuel -= (C.DRAIN + (dir ? C.BURN : 0)) * dt;
      if (s.fuel < 0) s.fuel = 0;
    }
    var b = s.beacon, dx = s.x - b.x, dy = s.y - b.y;
    if (dx * dx + dy * dy < C.PICK * C.PICK) {
      s.score += 1;
      s.fuel = Math.min(C.FUEL0, s.fuel + Math.max(14, 32 - s.score * 1.2));
      s.events.push('collect');
      if (s.score >= C.WIN) { s.status = 'won'; s.overReason = C.WIN + ' işaret toplandı'; s.events.push('win'); return s; }
      placeBeacon(s);
    }
    var r = Math.sqrt(s.x * s.x + s.y * s.y);
    if (r < C.SUN_R + 3) end(s, 'Yıldıza düştün');
    else if (r > C.R_MAX) end(s, 'Yörüngeden koptun: uzaya savruldun');
    else if (s.started && s.fuel <= 0) end(s, 'Yakıt bitti');
    return s;
  }
  // itkisiz gelecek yol (çizim için): n nokta, her biri 'every' adım arayla
  function predict(s, n, every) {
    var p = { x: s.x, y: s.y, vx: s.vx, vy: s.vy }, out = [];
    for (var i = 0; i < n; i++) {
      for (var k = 0; k < every; k++) physics(p, 0, 1 / 60);
      var r = Math.sqrt(p.x * p.x + p.y * p.y);
      out.push({ x: p.x, y: p.y });
      if (r < C.SUN_R || r > C.R_MAX + 40) break;
    }
    return out;
  }
  var api = { createState: createState, step: step, predict: predict, C: C };
  if (typeof module !== 'undefined') module.exports = api;
  if (typeof window !== 'undefined') window.GameLogic = api;
})();
