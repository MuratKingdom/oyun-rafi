// Yangın Kuşağı — sadece çizim.
(function () {
  function draw(ctx, s, view) {
    var T = view.tile, ox = view.ox, oy = view.oy, W = s.W, H = s.H;
    var sh = view.shake > 0 ? (Math.sin(s.t * 90) * view.shake * 6) : 0;
    ctx.fillStyle = '#10190f';
    ctx.fillRect(0, 0, view.w, view.h);
    ctx.save();
    ctx.translate(sh, 0);
    for (var i = 0; i < W * H; i++) {
      var x = ox + (i % W) * T, y = oy + ((i / W) | 0) * T, ty = s.type[i];
      ctx.fillStyle = ((i % W) + ((i / W) | 0)) % 2 ? '#24321f' : '#2a3a25';
      ctx.fillRect(x, y, T, T);
      if (ty === 1) {
        ctx.fillStyle = '#5a3a1e'; ctx.fillRect(x + T / 2 - 3, y + T - 16, 6, 12);
        ctx.fillStyle = '#2f8f3a'; ctx.beginPath(); ctx.arc(x + T / 2, y + T / 2 - 4, 15, 0, 6.2832); ctx.fill();
        ctx.fillStyle = '#3cb04a'; ctx.beginPath(); ctx.arc(x + T / 2 - 4, y + T / 2 - 8, 6, 0, 6.2832); ctx.fill();
      } else if (ty === 2) {
        var f = 0.7 + 0.3 * Math.sin(s.t * 25 + i);
        ctx.fillStyle = '#7a1d0a'; ctx.fillRect(x + 2, y + 2, T - 4, T - 4);
        ctx.fillStyle = '#ff6a1a'; ctx.beginPath(); ctx.arc(x + T / 2, y + T / 2, 18 * f, 0, 6.2832); ctx.fill();
        ctx.fillStyle = '#ffd23a'; ctx.beginPath(); ctx.arc(x + T / 2, y + T / 2 + 3, 9 * f, 0, 6.2832); ctx.fill();
      } else if (ty === 3) {
        ctx.fillStyle = '#3a3835'; ctx.fillRect(x + 6, y + 8, T - 12, T - 16);
      } else {
        ctx.fillStyle = '#6b4a28'; ctx.beginPath(); ctx.arc(x + T / 2, y + T / 2 + 6, 7, 0, 6.2832); ctx.fill();
      }
    }
    if (s.phase === 'warn') {
      for (var j = 0; j < s.ign.length; j++) {
        var q = s.ign[j], px = ox + (q % W) * T, py = oy + ((q / W) | 0) * T;
        var p = 0.5 + 0.5 * Math.sin(s.t * 12);
        ctx.strokeStyle = 'rgba(255,60,40,' + (0.5 + 0.5 * p) + ')';
        ctx.lineWidth = 4; ctx.strokeRect(px + 2, py + 2, T - 4, T - 4);
        ctx.fillStyle = '#ff4030'; ctx.font = 'bold 20px system-ui, sans-serif';
        ctx.textAlign = 'center'; ctx.fillText('!', px + T / 2, py + 14);
      }
    }
    var ps = view.particles || [];
    for (var k = 0; k < ps.length; k++) {
      ctx.fillStyle = ps[k].c; ctx.globalAlpha = Math.max(0, ps[k].life * 2);
      ctx.fillRect(ps[k].x, ps[k].y, 4, 4);
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#ffe14a'; ctx.lineWidth = 3;
    ctx.strokeRect(ox + s.cx * T + 1.5, oy + s.cy * T + 1.5, T - 3, T - 3);
    ctx.restore();

    var trees = 0;
    for (var n = 0; n < s.type.length; n++) if (s.type[n] === 1) trees++;
    ctx.textAlign = 'left'; ctx.fillStyle = '#e8f0e0'; ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText('Ağaç ' + trees + '   Odun ' + s.wood + '   Dalga ' + s.wave + '/8   Skor ' + s.score + '   En iyi ' + view.best, 10, 22);
    var label = s.phase === 'calm' ? 'Hazırlık: ' + Math.max(0, s.phaseT).toFixed(1) + ' sn'
      : s.phase === 'warn' ? 'Kırmızı ağaç tutuşacak: ' + Math.max(0, s.phaseT).toFixed(1) + ' sn' : 'Yangın sürüyor';
    ctx.fillStyle = s.phase === 'calm' ? '#9fc48a' : '#ff9a70'; ctx.font = '14px system-ui, sans-serif';
    ctx.fillText(label + (view.muted ? '   (ses kapalı)' : ''), 10, 44);

    if (s.status !== 'playing') {
      ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(0, oy + 110, view.w, 130);
      ctx.textAlign = 'center'; ctx.fillStyle = s.status === 'won' ? '#8bff8b' : '#ff8a70';
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.fillText(s.status === 'won' ? 'Kazandın!' : 'Kaybettin', view.w / 2, oy + 150);
      ctx.fillStyle = '#fff'; ctx.font = '16px system-ui, sans-serif';
      ctx.fillText(s.overReason + ' — Skor ' + s.score, view.w / 2, oy + 182);
      ctx.fillText('R / Boşluk / dokun: yeniden başla', view.w / 2, oy + 212);
    }
  }
  var api = { draw: draw };
  if (typeof module !== 'undefined') module.exports = api;
  if (typeof window !== 'undefined') window.GameRender = api;
})();
