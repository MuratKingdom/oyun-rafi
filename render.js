'use strict';
// Çark Vardiyası: yalnızca çizim.
// Iki yerlesim: genis ekran (4x3, 640x480) ve dikey telefon (3x4, 480x720).
var LAYOUTS = {
  wide: { W: 640, H: 480, x0: 60, y0: 120, cw: 120, ch: 100, gap: 10, cols: 4, f: 14 },
  tall: { W: 480, H: 720, x0: 18, y0: 168, cw: 140, ch: 122, gap: 12, cols: 3, f: 17 }
};
var LAYOUT = LAYOUTS.wide;

function setLayout(name) { LAYOUT = LAYOUTS[name] || LAYOUTS.wide; return LAYOUT; }

function cellRect(i) {
  var c = i % LAYOUT.cols, r = Math.floor(i / LAYOUT.cols);
  return { x: LAYOUT.x0 + c * (LAYOUT.cw + LAYOUT.gap), y: LAYOUT.y0 + r * (LAYOUT.ch + LAYOUT.gap), w: LAYOUT.cw, h: LAYOUT.ch };
}

function cellAt(x, y) {
  for (var i = 0; i < 12; i++) {
    var q = cellRect(i);
    if (x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h) return i;
  }
  return -1;
}

function wrap(ctx, text, x, y, maxW, lh) {
  var words = text.split(' '), line = '', n = 0, i, t;
  for (i = 0; i < words.length; i++) {
    t = line ? line + ' ' + words[i] : words[i];
    if (line && ctx.measureText(t).width > maxW) { ctx.fillText(line, x, y + n * lh); n++; line = words[i]; } else line = t;
  }
  if (line) { ctx.fillText(line, x, y + n * lh); n++; }
  return n;
}

function draw(ctx, state, view) {
  view = view || {};
  var Lg = LAYOUT, W = Lg.W, H = Lg.H, f = Lg.f, tall = Lg.cols === 3;
  var G = (typeof GameLogic !== 'undefined' && GameLogic) || (typeof require !== 'undefined' ? require('./logic.js') : null);
  var minW = G ? G.CFG.MIN_WORKING : 6;
  var shake = view.shake || 0, touch = !!view.touch;
  var blink = Math.floor(state.time * 4) % 2 === 0;
  ctx.fillStyle = '#161a22';
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  if (shake > 0) ctx.translate((Math.random() - 0.5) * shake * 8, (Math.random() - 0.5) * shake * 8);
  for (var i = 0; i < state.machines.length; i++) {
    var m = state.machines[i], q = cellRect(i);
    var d = m.dur / 100, low = m.dur > 0 && d < 0.25;
    ctx.fillStyle = m.dur <= 0 ? '#3a1f22' : (low && blink ? '#5a2a20' : '#232a36');
    ctx.fillRect(q.x, q.y, q.w, q.h);
    if (low && blink) { ctx.strokeStyle = '#ff6a4a'; ctx.lineWidth = 3; ctx.strokeRect(q.x + 1, q.y + 1, q.w - 2, q.h - 2); }
    var cx = q.x + q.w / 2, cy = q.y + q.h * 0.34, rr = q.h * 0.18;
    ctx.strokeStyle = m.dur <= 0 ? '#7a3b40' : (d < 0.35 ? '#e0a040' : '#6fc3a0');
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
    var a0 = m.ang || 0;
    for (var t = 0; t < 8; t++) {
      var a = a0 + t * Math.PI / 4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
      ctx.lineTo(cx + Math.cos(a) * (rr + 7), cy + Math.sin(a) * (rr + 7));
      ctx.stroke();
    }
    var by = q.y + q.h * 0.64;
    ctx.fillStyle = '#0d0f14';
    ctx.fillRect(q.x + 10, by, q.w - 20, 8);
    ctx.fillStyle = d < 0.35 ? '#e0a040' : '#6fc3a0';
    ctx.fillRect(q.x + 10, by, (q.w - 20) * d, 8);
    // asinma hizi (1-3 nokta) ve onarim bedeli
    var lv = G ? G.wearLevel(m) : 2;
    for (t = 0; t < 3; t++) {
      ctx.fillStyle = t < lv ? (lv === 3 ? '#ff7a5a' : '#e8ecf1') : '#3a4252';
      ctx.beginPath(); ctx.arc(q.x + 12 + t * 11, q.y + 12, 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.font = f + 'px system-ui, sans-serif';
    ctx.textAlign = 'center';
    var cost = G ? G.repairCost(m) : 0;
    ctx.fillStyle = m.dur > 95 ? '#5d6b80' : (cost > state.coins ? '#ff7a5a' : '#e8ecf1');
    ctx.fillText(m.dur <= 0 ? 'Bozuk · onar ' + cost : (m.dur > 95 ? 'sağlam' : 'onar ' + cost), cx, q.y + q.h - 8);
    if (i === state.cursor && !touch) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.strokeRect(q.x - 2, q.y - 2, q.w + 4, q.h + 4);
    }
  }
  ctx.restore();
  ctx.textAlign = 'left';
  var work = G ? G.working(state) : 12, best = view.best || 0;
  var left = Math.max(0, Math.ceil(120 - state.time));
  if (tall) {
    ctx.font = 'bold 24px system-ui, sans-serif'; ctx.fillStyle = '#e8ecf1';
    ctx.fillText('Kasa: ' + Math.floor(state.coins), 18, 34);
    ctx.fillText('Kalan: ' + left + ' sn', 250, 34);
    ctx.font = '19px system-ui, sans-serif';
    ctx.fillStyle = work <= minW + 1 ? '#ff7a5a' : '#e8ecf1';
    ctx.fillText('Çalışan: ' + work + ' (en az ' + minW + ')', 18, 64);
    ctx.fillStyle = '#8ea0b8';
    ctx.fillText('Skor ' + state.score + ' · Rekor ' + best, 250, 64);
    ctx.font = f + 'px system-ui, sans-serif';
    wrap(ctx, 'Çalışan makine para kazandırır. Onarım parayla; ●●● hızlı aşınan makineyi onarmak pahalı. Hepsini kurtaramazsın: hangisini feda edeceğini seç.', 18, 94, W - 36, f + 5);
  } else {
    ctx.font = '20px system-ui, sans-serif'; ctx.fillStyle = '#e8ecf1';
    ctx.fillText('Kasa: ' + Math.floor(state.coins), 60, 36);
    ctx.fillText('Kalan: ' + left + ' sn', 190, 36);
    ctx.fillStyle = work <= minW + 1 ? '#ff7a5a' : '#e8ecf1';
    ctx.fillText('Çalışan: ' + work + ' (en az ' + minW + ')', 340, 36);
    ctx.fillStyle = '#8ea0b8'; ctx.font = '16px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Skor ' + state.score + ' · Rekor ' + best, W / 2, H - 14);
    ctx.textAlign = 'left';
    ctx.font = f + 'px system-ui, sans-serif';
    wrap(ctx, 'Çalışan makine para kazandırır, onarım parayla. ●●● hızlı aşınanı onarmak pahalı: hangisini feda edeceğini seç. ' + minW + '\'dan az makine kalırsa vardiya biter.', 60, 70, W - 120, f + 4);
  }
  if (state.status !== 'playing') {
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    var y = tall ? 200 : 120, lh = tall ? 30 : 27;
    if (state.status === 'ready') {
      ctx.font = 'bold 32px system-ui, sans-serif';
      ctx.fillText('Çark Vardiyası', W / 2, y);
      ctx.font = (tall ? 20 : 18) + 'px system-ui, sans-serif';
      y += 46;
      var lines = [
        '12 makine durmadan aşınır. Çalışan makine kasaya para yazar.',
        (touch ? 'Makineye dokun' : 'Makineye tıkla ya da Boşluk') + ': onar (para harcar).',
        'Sol üstteki ●●● hızlı aşınan, onarımı pahalı makine.',
        'Para herkese yetmez: hangisini feda edeceğini seç.',
        minW + '\'dan az makine çalışırsa vardiya biter. 120 sn dayan.'
      ];
      for (var k = 0; k < lines.length; k++) y += lh * wrap(ctx, lines[k], W / 2, y, W - 60, lh) + 4;
      ctx.font = 'bold 24px system-ui, sans-serif'; ctx.fillStyle = '#ffd24a';
      ctx.fillText(touch ? 'Başlamak için dokun' : 'Başlamak için Boşluk / tık', W / 2, y + 30);
    } else {
      ctx.font = '28px system-ui, sans-serif';
      ctx.fillText(state.status === 'won' ? 'Vardiya bitti, kazandın' : 'Vardiya bitti', W / 2, H / 2 - 30);
      ctx.font = '18px system-ui, sans-serif';
      if (state.status === 'over') wrap(ctx, state.overReason, W / 2, H / 2 + 10, W - 40, 24);
      ctx.fillText('Skor: ' + state.score, W / 2, H / 2 + 50);
      ctx.fillText(touch ? 'Dokun: yeniden başla' : 'R / Boşluk / tık: yeniden başla', W / 2, H / 2 + 80);
    }
  }
}

var GameRender = { draw: draw, cellAt: cellAt, setLayout: setLayout, LAYOUTS: LAYOUTS };
if (typeof module !== 'undefined') module.exports = GameRender;
if (typeof window !== 'undefined') window.GameRender = GameRender;
