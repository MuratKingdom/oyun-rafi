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
      ctx.fillStyle = w.wet[i] ? '#3a9be0' : '#5a4a32';
      ctx.fillRect(px + 16, py + 16, 16, 16);
      var nb = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (var k = 0; k < 4; k++) {
        var nx = x + nb[k][0], ny = y + nb[k][1];
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        var ng = s.grid[ny * W + nx];
        if (ng === 2 || ng === 4) ctx.fillRect(px + 16 + nb[k][0] * 16, py + 16 + nb[k][1] * 16, 16, 16);
      }
    } else if (g === 3) {
      var wet = w.wetField[i];
      ctx.fillStyle = wet ? (w.share >= 0.999 ? '#5fbf3f' : '#b8b23a') : '#7a6a3e';
      ctx.fillRect(px + 5, py + 5, T - 10, T - 10);
      ctx.fillStyle = wet ? '#2f7a22' : '#5a4c2a';
      for (var r = 0; r < 3; r++) ctx.fillRect(px + 9, py + 11 + r * 11, T - 18, 3);
    }
  }
  // imleç
  ctx.strokeStyle = s.tool === 2 ? '#7fd0ff' : '#c8f07a'; ctx.lineWidth = 3;
  ctx.strokeRect(s.cx * T + 2, OY + s.cy * T + 2, T - 4, T - 4);
  // parçacıklar
  var ps = view.particles || [];
  for (var p = 0; p < ps.length; p++) { ctx.globalAlpha = Math.max(0, ps[p].life * 2); ctx.fillStyle = ps[p].c; ctx.fillRect(ps[p].x - 2, ps[p].y - 2, 4, 4); }
  ctx.globalAlpha = 1;
  ctx.restore();

  // HUD
  ctx.fillStyle = '#e8dcc0'; ctx.font = 'bold 17px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('Akçe ' + Math.floor(s.coins) + '   Sezon ' + s.season + '/10   Vergi ' + (6 + 5 * s.season), 8, 16);
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText('Su ' + w.flow.toFixed(1) + ' / tarla ' + w.fields + ' → verim %' + Math.round(w.share * 100) + '   Skor ' + s.score + '   En iyi ' + view.best, 8, 40);
  // sezon çubuğu
  ctx.fillStyle = '#2a2419'; ctx.fillRect(330, 8, 142, 14);
  ctx.fillStyle = '#d9a441'; ctx.fillRect(330, 8, 142 * Math.min(1, s.seasonT / 20), 14);
  // araç çubuğu
  var by = OY + H * T;
  ctx.fillStyle = s.tool === 2 ? '#3a9be0' : '#3a3226'; ctx.fillRect(4, by + 6, VW / 2 - 8, 36);
  ctx.fillStyle = s.tool === 3 ? '#5fbf3f' : '#3a3226'; ctx.fillRect(VW / 2 + 4, by + 6, VW / 2 - 8, 36);
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('1 Kanal (3 akçe)', VW / 4, by + 24);
  ctx.fillText('2 Tarla (6 akçe)', VW * 3 / 4, by + 24);
  if (view.muted) { ctx.textAlign = 'right'; ctx.font = '12px system-ui, sans-serif'; ctx.fillText('ses kapalı', VW - 6, 40); }

  if (!s.started && s.status === 'playing') {
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, OY + 2 * T + 8, VW, 40);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText('Kaynaktan kanal çek, yanına tarla kur. Boşluk: yerleştir', VW / 2, OY + 2 * T + 28);
  }
  if (s.status !== 'playing') {
    ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.fillRect(0, VH / 2 - 60, VW, 120);
    ctx.textAlign = 'center'; ctx.fillStyle = s.status === 'won' ? '#9be07a' : '#ff8a6a';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText(s.status === 'won' ? '10 sezon dayandın!' : 'Köy dağıldı', VW / 2, VH / 2 - 28);
    ctx.fillStyle = '#fff'; ctx.font = '15px system-ui, sans-serif';
    ctx.fillText(s.status === 'over' ? s.overReason : 'Skor ' + s.score, VW / 2, VH / 2 + 4);
    ctx.fillText('R / Boşluk / tıkla: yeniden', VW / 2, VH / 2 + 32);
  }
}
if (typeof module !== 'undefined') module.exports = { draw: draw };
if (typeof window !== 'undefined') window.GameRender = { draw: draw };
