// Rüzgâr Katı — yalnızca çizim. State'i değiştirmez.
function draw(ctx, state, view) {
  view = view || {};
  var L = (typeof window !== 'undefined' && window.GameLogic) ? window.GameLogic : require('./logic.js');
  var C = L.CONST, W = C.W, H = C.H, i;
  ctx.save();
  if (view.shake) ctx.translate(view.shake.x, view.shake.y);
  // Gökyüzü
  var g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1d2b4a'); g.addColorStop(1, '#5d7fa8');
  ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40);
  // Rüzgâr katmanları
  var cur = L.bandAt(state.y);
  for (i = 0; i < C.BANDS; i++) {
    var y0 = C.CEIL + i * C.BAND_H, w = state.winds[i];
    ctx.fillStyle = (i % 2 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)');
    if (i === cur && !state.onGround) ctx.fillStyle = 'rgba(255,230,150,0.08)';
    ctx.fillRect(0, y0, W, C.BAND_H);
    // Akan çizgiler: hız ve yön rüzgârı gösterir
    ctx.strokeStyle = w > 0 ? 'rgba(170,220,255,0.35)' : 'rgba(255,190,160,0.35)';
    ctx.lineWidth = 2;
    for (var k = 0; k < 7; k++) {
      var off = ((state.t * w * 2 + k * 131 + i * 57) % (W + 80) + W + 80) % (W + 80) - 40;
      var yy = y0 + 14 + ((k * 23 + i * 11) % (C.BAND_H - 28));
      var len = 10 + Math.abs(w) * 0.8;
      ctx.beginPath(); ctx.moveTo(off, yy); ctx.lineTo(off - Math.sign(w) * len, yy); ctx.stroke();
    }
    // Katman etiketi: ok + hız
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = '13px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText((w > 0 ? '→ ' : '← ') + Math.abs(Math.round(w)), 30, y0 + 18);
  }
  // Yamaçlar
  ctx.fillStyle = '#3b4a3a';
  ctx.fillRect(0, C.CEIL, 22, H); ctx.fillRect(W - 22, C.CEIL, 22, H);
  // Zemin
  ctx.fillStyle = '#4c6b3c'; ctx.fillRect(-20, C.GROUND, W + 40, H - C.GROUND + 20);
  // Hedef alanı
  var pl = state.padX - state.padW / 2;
  ctx.fillStyle = view.padFlash ? '#fff7b0' : '#7ee081';
  ctx.fillRect(pl, C.GROUND - 2, state.padW, 8);
  ctx.fillStyle = 'rgba(126,224,129,0.18)';
  ctx.fillRect(pl, C.CEIL, state.padW, C.GROUND - C.CEIL);
  ctx.fillStyle = '#e9f7e0'; ctx.fillRect(state.padX - 1, C.GROUND - 18, 2, 16);
  // Balon
  var bx = state.x, by = state.y;
  var hue = 10 + state.heat * 25;
  ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(bx - 7, by - 10); ctx.lineTo(bx - 14, by - 30); ctx.moveTo(bx + 7, by - 10); ctx.lineTo(bx + 14, by - 30); ctx.stroke();
  ctx.fillStyle = 'hsl(' + hue + ',75%,' + (45 + state.heat * 15) + '%)';
  ctx.beginPath(); ctx.arc(bx, by - 52, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(bx - 4, by - 77, 8, 50);
  ctx.fillStyle = '#8a5a2b'; ctx.fillRect(bx - 8, by - 10, 16, 10);
  if (state.burning) {
    ctx.fillStyle = 'rgba(255,200,60,0.9)';
    ctx.beginPath(); ctx.moveTo(bx - 4, by - 12); ctx.lineTo(bx, by - 26 - (state.t * 37 % 6)); ctx.lineTo(bx + 4, by - 12); ctx.fill();
  }
  // Parçacıklar
  (view.particles || []).forEach(function (p) {
    ctx.fillStyle = p.c; ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
  });
  ctx.globalAlpha = 1;
  ctx.restore();
  // Gösterge: skor, iniş, yakıt, ısı, dikey hız
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, W, 34);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 15px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('Skor ' + state.score + '   İniş ' + state.pads + '/' + C.WIN_PADS + '   En iyi ' + (view.best || 0), 10, 22);
  bar(ctx, 420, 10, 110, 14, state.fuel / C.FUEL_MAX, state.fuel < 20 ? '#ff6b5b' : '#ffd166', 'Yakıt');
  bar(ctx, 570, 10, 80, 14, state.heat, '#ff9f43', 'Isı');
  var vy = state.onGround ? 0 : state.vy;
  ctx.fillStyle = vy > C.CRASH_VY ? '#ff6b5b' : vy > C.CRASH_VY * 0.7 ? '#ffd166' : '#9be29b';
  ctx.textAlign = 'right';
  ctx.fillText((vy > 0 ? '↓ ' : '↑ ') + Math.abs(Math.round(vy)), W - 10, 22);
  // Bitti / kazandı
  if (state.status !== 'playing') {
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, H / 2 - 60, W, 120);
    ctx.textAlign = 'center'; ctx.fillStyle = state.status === 'won' ? '#9be29b' : '#ff8a7a';
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.fillText(state.status === 'won' ? 'Bütün hedeflere indin!' : state.overReason, W / 2, H / 2 - 12);
    ctx.fillStyle = '#fff'; ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('Skor ' + state.score + ' — yeniden başlamak için R, Boşluk ya da tıkla', W / 2, H / 2 + 24);
  } else if (view.hint) {
    ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = '15px system-ui, sans-serif';
    ctx.fillText(view.hint, W / 2, H - 12);
  }
}
function bar(ctx, x, y, w, h, f, col, label) {
  ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = col; ctx.fillRect(x, y, w * Math.max(0, Math.min(1, f)), h);
  ctx.fillStyle = '#fff'; ctx.font = '12px system-ui, sans-serif'; ctx.textAlign = 'right';
  ctx.fillText(label, x - 4, y + 12);
}
if (typeof module !== 'undefined') module.exports = { draw };
if (typeof window !== 'undefined') window.GameRender = { draw };
