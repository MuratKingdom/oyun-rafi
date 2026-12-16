// Kanal Payı — yalnızca çizim.
function draw(ctx, s, view) {
  var T = view.tile, OY = view.oy, VW = view.w, VH = view.h, W = s.W, H = s.H, w = s.water;
  ctx.save();
  if (view.shake > 0) ctx.translate((view.shake * 37 % 1 - 0.5) * 8, (view.shake * 53 % 1 - 0.5) * 8);
  ctx.fillStyle = '#17130c'; ctx.fillRect(0, 0, VW, VH);
  for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
    var i = y * W + x, g = s.grid[i], px = x * T, py = OY + y * T;
    ctx.fillStyle = (x + y) % 2 ? '#3b3020' : '#41352a'; ctx.fillRect(px, py, T, T);
    if (g === 1) { ctx.fillStyle = '#6c6a66'; ctx.beginPath(); ctx.arc(px + T / 2, py + T / 2, T * 0.38, 0, 7); ctx.fill(); ctx.fillStyle = '#86837d'; ctx.fillRect(px + 14, py + 14, 10, 6); }
    else if (g === 4) { ctx.fillStyle = '#2f8fd8'; ctx.fillRect(px + 4, py + 4, T - 8, T - 8); ctx.fillStyle = '#9fd6ff'; ctx.fillRect(px + 12, py + 12, 10, 6); }
    else if (g === 2) {
      ctx.fillStyle = w.wet[i] ? '#3a9be0' : '#8a7454';
      ctx.fillRect(px + 16, py + 16, 16, 16);
      var nb = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (var k = 0; k < 4; k++) {
        var nx = x + nb[k][0], ny = y + nb[k][1];
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        var ng = s.grid[ny * W + nx];
        if (ng === 2 || ng === 4) ctx.fillRect(px + 16 + nb[k][0] * 16, py + 16 + nb[k][1] * 16, 16, 16);
      }
      if (!w.wet[i]) dryMark(ctx, px, py, T); // kaynağa bağlı değil: kuru
    } else if (g === 3) {
      var wet = w.wetField[i];
      ctx.fillStyle = wet ? (w.share >= 0.999 ? '#5fbf3f' : '#b8b23a') : '#7a6a3e';
      ctx.fillRect(px + 5, py + 5, T - 10, T - 10);
      ctx.fillStyle = wet ? '#2f7a22' : '#5a4c2a';
      for (var r = 0; r < 3; r++) ctx.fillRect(px + 9, py + 11 + r * 11, T - 18, 3);
      if (!wet) dryMark(ctx, px, py, T);
    }
  }
  // imleç
  ctx.strokeStyle = s.tool === 2 ? '#7fd0ff' : s.tool === 5 ? '#ff6a5a' : '#c8f07a'; ctx.lineWidth = 3;
  ctx.strokeRect(s.cx * T + 2, OY + s.cy * T + 2, T - 4, T - 4);
  // parçacıklar
  var ps = view.particles || [];
  for (var p = 0; p < ps.length; p++) { ctx.globalAlpha = Math.max(0, ps[p].life * 2); ctx.fillStyle = ps[p].c; ctx.fillRect(ps[p].x - 2, ps[p].y - 2, 4, 4); }
  ctx.globalAlpha = 1;
  ctx.restore();

  // HUD
  ctx.fillStyle = '#e8dcc0'; ctx.font = 'bold 17px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('Akçe ' + Math.floor(s.coins) + '   Sezon ' + s.season + '/10   Vergi ' + view.tax, 8, 16);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('Su ' + w.flow.toFixed(1) + ' · ıslak tarla ' + w.fields + ' · verim %' + Math.round(w.share * 100) + ' · Skor ' + s.score, 8, 40);
  // sezon çubuğu (vergiye kalan süre)
  ctx.fillStyle = '#2a2419'; ctx.fillRect(340, 8, 132, 14);
  ctx.fillStyle = '#d9a441'; ctx.fillRect(340, 8, 132 * Math.min(1, s.seasonT / 20), 14);
  // araç çubuğu: kanal / tarla / kaldır
  var by = OY + H * T, bw = VW / 3;
  var tools = [[2, '#3a9be0', '1 Kanal · 3'], [3, '#5fbf3f', '2 Tarla · 6'], [5, '#c8503f', '3 Kaldır']];
  ctx.textAlign = 'center'; ctx.font = 'bold 16px system-ui, sans-serif';
  for (var b = 0; b < 3; b++) {
    ctx.fillStyle = s.tool === tools[b][0] ? tools[b][1] : '#3a3226'; ctx.fillRect(b * bw + 4, by + 6, bw - 8, 36);
    ctx.fillStyle = '#fff'; ctx.fillText(tools[b][2], b * bw + bw / 2, by + 24);
  }
  // kural/yardım şeridi (ızgaranın dışında, her zaman görünür)
  var iy = by + 48;
  ctx.fillStyle = '#221c12'; ctx.fillRect(0, iy, VW, VH - iy);
  ctx.textAlign = 'left'; ctx.font = '15px system-ui, sans-serif'; ctx.fillStyle = '#e8dcc0';
  var lines = view.help || [];
  for (var l = 0; l < lines.length; l++) {
    ctx.fillStyle = l === 0 && !s.started ? '#ffd27a' : '#e8dcc0';
    ctx.fillText(lines[l], 8, iy + 15 + l * 20);
  }
  if (view.muted) { ctx.textAlign = 'right'; ctx.font = '13px system-ui, sans-serif'; ctx.fillStyle = '#e8dcc0'; ctx.fillText('ses kapalı', VW - 6, 40); }

  if (s.intro && s.status === 'playing') {
    ctx.fillStyle = 'rgba(16,12,6,0.9)'; ctx.fillRect(0, 0, VW, VH);
    ctx.textAlign = 'center'; ctx.fillStyle = '#ffd27a'; ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText('Kanal Payı', VW / 2, 70);
    ctx.fillStyle = '#e8dcc0'; ctx.font = '17px system-ui, sans-serif';
    var intro = view.intro || [];
    for (var j = 0; j < intro.length; j++) ctx.fillText(intro[j], VW / 2, 124 + j * 30);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(view.touch ? 'Başlamak için dokun' : 'Başlamak için Boşluk / tıkla', VW / 2, VH - 70);
  }
  if (s.status !== 'playing') {
    ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.fillRect(0, VH / 2 - 60, VW, 120);
    ctx.textAlign = 'center'; ctx.fillStyle = s.status === 'won' ? '#9be07a' : '#ff8a6a';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText(s.status === 'won' ? '10 sezon dayandın!' : 'Köy dağıldı', VW / 2, VH / 2 - 28);
    ctx.fillStyle = '#fff'; ctx.font = '16px system-ui, sans-serif';
    ctx.fillText(s.status === 'over' ? s.overReason : 'Skor ' + s.score + ' · En iyi ' + view.best, VW / 2, VH / 2 + 4);
    ctx.fillText(view.touch ? 'Yeniden oynamak için dokun' : 'R / Boşluk / tıkla: yeniden', VW / 2, VH / 2 + 32);
  }
}
// Bağlı olmayan (kuru) kanal/tarla: kırmızı çerçeve ve çapraz çizgi
function dryMark(ctx, px, py, T) {
  ctx.strokeStyle = '#e0503a'; ctx.lineWidth = 2;
  ctx.strokeRect(px + 3, py + 3, T - 6, T - 6);
  ctx.beginPath(); ctx.moveTo(px + 8, py + T - 8); ctx.lineTo(px + T - 8, py + 8); ctx.stroke();
}
if (typeof module !== 'undefined') module.exports = { draw: draw };
if (typeof window !== 'undefined') window.GameRender = { draw: draw };
