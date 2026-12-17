// Otlak Dönüşü — yalnızca çizim. State'i değiştirmez.

/** Çayır dikdörtgeni (main.js tıklama için de kullanır). */
function paddockRect(i) {
  var col = i % 3, row = Math.floor(i / 3);
  return { x: 30 + col * 250, y: 92 + row * 196, w: 230, h: 180 };
}
/** SAT düğmesi dikdörtgeni. */
function sellRect() { return { x: 640, y: 14, w: 130, h: 50 }; }

function grassColor(g) {
  var t = g / 100;
  var r = Math.round(150 - 110 * t), gg = Math.round(120 + 70 * t), b = Math.round(70 - 30 * t);
  return 'rgb(' + r + ',' + gg + ',' + b + ')';
}

/** state'i canvas'a çizer. view: {w,h,flash,shake,best,muted,floats,frame} */
function draw(ctx, state, view) {
  var W = view.w || 800, H = view.h || 500;
  ctx.save();
  if (view.shake > 0) ctx.translate((Math.sin(view.frame * 1.7) * 4) | 0, (Math.cos(view.frame * 2.3) * 3) | 0);
  ctx.fillStyle = '#2a2418'; ctx.fillRect(-10, -10, W + 20, H + 20);

  // Çayırlar
  for (var i = 0; i < state.grass.length; i++) {
    var r = paddockRect(i), g = state.grass[i];
    ctx.fillStyle = state.desert[i] ? '#c9a86a' : grassColor(g);
    ctx.fillRect(r.x, r.y, r.w, r.h);
    if (state.desert[i]) {
      ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 2; ctx.beginPath();
      for (var c = 0; c < 5; c++) { ctx.moveTo(r.x + 20 + c * 45, r.y + 30 + (c % 2) * 60); ctx.lineTo(r.x + 50 + c * 40, r.y + 120 - (c % 3) * 20); }
      ctx.stroke();
    } else {
      // ot sapları: boy ot miktarına bağlı
      ctx.strokeStyle = 'rgba(20,60,20,0.45)'; ctx.lineWidth = 1; ctx.beginPath();
      var len = 3 + g / 8;
      for (var k = 0; k < 40; k++) {
        var px = r.x + 8 + ((k * 53) % (r.w - 16)), py = r.y + 20 + ((k * 37) % (r.h - 30));
        ctx.moveTo(px, py); ctx.lineTo(px + 2, py - len);
      }
      ctx.stroke();
    }
    // ot çubuğu + değer
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(r.x, r.y + r.h - 16, r.w, 16);
    ctx.fillStyle = g < 30 ? '#e0603c' : (g > 35 && g < 65 ? '#9cf07a' : '#e8e2c0');
    ctx.fillRect(r.x, r.y + r.h - 16, r.w * g / 100, 16);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText((i + 1) + '  ' + (state.desert[i] ? 'ÇÖL' : 'ot ' + Math.round(g)), r.x + 6, r.y + r.h - 3);
    // seçili/hedef çerçevesi
    if (i === state.target) {
      ctx.strokeStyle = state.moveT > 0 ? '#ffd34d' : '#ffffff'; ctx.lineWidth = 4;
      ctx.strokeRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
    }
  }

  // Sürü: koyunlar beyaz yumak
  var from = paddockRect(state.at), to = paddockRect(state.target);
  var cfgMove = 1.0, tt = state.moveT > 0 ? 1 - state.moveT / cfgMove : 1;
  var cx = from.x + (to.x - from.x) * tt + 115, cy = from.y + (to.y - from.y) * tt + 80;
  for (var n = 0; n < Math.min(state.herd, 60); n++) {
    var a = n * 2.39996, d = 7 * Math.sqrt(n);
    var sx = cx + Math.cos(a) * d * 1.3 + Math.sin(view.frame / 20 + n) * 1.5, sy = cy + Math.sin(a) * d;
    ctx.fillStyle = '#f4f1e8'; ctx.beginPath(); ctx.arc(sx, sy, 6, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#333'; ctx.fillRect(sx + 4, sy - 2, 3, 3);
  }

  // Üst gösterge
  ctx.textAlign = 'left'; ctx.fillStyle = '#f0e6c8'; ctx.font = 'bold 18px system-ui, sans-serif';
  var left = Math.max(0, 30 - state.seasonT);
  ctx.fillText('Sezon ' + state.season + '/8 · ' + left.toFixed(0) + ' sn', 30, 32);
  ctx.fillStyle = state.sold >= state.quota ? '#9cf07a' : '#ffd34d';
  ctx.fillText('Satılan ' + state.sold + '/' + state.quota, 230, 32);
  ctx.fillStyle = '#f0e6c8';
  ctx.fillText('Sürü ' + state.herd, 380, 32);
  ctx.fillText('Skor ' + state.score + (view.best ? '  (en iyi ' + view.best + ')' : ''), 30, 62);
  // tokluk çubuğu
  ctx.fillStyle = '#555'; ctx.fillRect(380, 46, 220, 14);
  ctx.fillStyle = state.satiety > 70 ? '#9cf07a' : (state.satiety > 25 ? '#ffd34d' : '#e0603c');
  ctx.fillRect(380, 46, 220 * state.satiety / 100, 14);
  ctx.fillStyle = '#fff'; ctx.font = '11px system-ui, sans-serif'; ctx.fillText('tokluk', 384, 57);
  // SAT düğmesi
  var sr = sellRect();
  ctx.fillStyle = state.herd > 1 ? '#b8862f' : '#555'; ctx.fillRect(sr.x, sr.y, sr.w, sr.h);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 18px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('SAT (S)', sr.x + sr.w / 2, sr.y + 32);
  if (view.muted) { ctx.font = '12px system-ui, sans-serif'; ctx.fillText('ses kapalı', 705, 80); }

  // Uçan yazılar
  (view.floats || []).forEach(function (f) {
    ctx.globalAlpha = Math.max(0, f.t); ctx.fillStyle = f.color; ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText(f.text, f.x, f.y - (1 - f.t) * 30); ctx.globalAlpha = 1;
  });
  ctx.restore();

  if (view.flash > 0) { ctx.fillStyle = 'rgba(224,60,40,' + (view.flash * 0.35) + ')'; ctx.fillRect(0, 0, W, H); }

  // Başlangıç / bitiş katmanı
  if (!state.started || state.status !== 'playing') {
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 180, W, 140);
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = 'bold 26px system-ui, sans-serif';
    if (!state.started) ctx.fillText('Başlamak için bir tuşa bas', W / 2, 245);
    else if (state.status === 'won') ctx.fillText('8 sezon tamam! Skor ' + state.score, W / 2, 240);
    else ctx.fillText(state.overReason, W / 2, 240);
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText(state.started ? 'R / Boşluk / tıkla: yeniden' : '1–6 ya da tıkla: çayır seç · S: koyun sat', W / 2, 280);
  }
}

if (typeof module !== 'undefined') module.exports = { draw, paddockRect, sellRect };
if (typeof window !== 'undefined') window.GameRender = { draw, paddockRect, sellRect };
