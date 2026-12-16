'use strict';
// Sarkaç Atlayışı — yalnızca çizim.
function draw(ctx, s, view) {
  view = view || {};
  var sh = view.shake || 0;
  ctx.save();
  ctx.clearRect(0, 0, 800, 500);
  ctx.fillStyle = '#10151f';
  ctx.fillRect(0, 0, 800, 500);
  if (sh > 0) ctx.translate((Math.random() - 0.5) * sh, (Math.random() - 0.5) * sh);
  // boşluk
  ctx.fillStyle = '#1a0f14';
  ctx.fillRect(0, 470, 800, 30);
  // platform
  var p = s.plat;
  if (p) {
    ctx.fillStyle = '#4ac27a';
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = '#8af0b0';
    ctx.fillRect(p.x + p.w * 0.35, p.y, p.w * 0.3, 3);
  }
  // iplik ve mil
  ctx.strokeStyle = '#8b94a8';
  ctx.lineWidth = 2;
  if (s.mode === 'swing') {
    ctx.beginPath();
    ctx.moveTo(200, 90);
    ctx.lineTo(s.ball.x, s.ball.y);
    ctx.stroke();
  }
  ctx.fillStyle = '#c9d1e3';
  ctx.beginPath();
  ctx.arc(200, 90, 6, 0, Math.PI * 2);
  ctx.fill();
  // parçacıklar
  var ps = view.particles || [];
  for (var i = 0; i < ps.length; i++) {
    ctx.globalAlpha = Math.max(0, ps[i].life * 2);
    ctx.fillStyle = ps[i].color;
    ctx.fillRect(ps[i].x, ps[i].y, 3, 3);
  }
  ctx.globalAlpha = 1;
  // top
  ctx.fillStyle = s.status === 'over' ? '#e5484d' : '#f5b942';
  ctx.beginPath();
  ctx.arc(s.ball.x, s.ball.y, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // HUD — telefonda canvas yaklaşık yarı boyuta ölçeklenir, yazılar en az 26px
  var touch = !!view.touch;
  var tap = touch ? 'Dokun' : 'Boşluk';
  ctx.font = '26px system-ui, sans-serif';
  ctx.fillStyle = '#e6eaf2';
  ctx.textAlign = 'left';
  ctx.fillText('Skor: ' + s.score, 16, 34);
  ctx.fillText('En yüksek: ' + (view.best || 0), 16, 66);
  if (!touch) {
    ctx.textAlign = 'right';
    ctx.fillText(view.muted ? 'Ses kapalı (M)' : 'Ses açık (M)', 784, 34);
  }
  var lt = view.levelTime || 8;
  if (s.status !== 'over') {
    var f = Math.max(0, s.timeLeft) / lt;
    ctx.textAlign = 'right';
    ctx.fillStyle = '#8b94a8';
    ctx.fillText('Süre', 290, 34);
    ctx.fillStyle = '#2a3142';
    ctx.fillRect(300, 16, 200, 14);
    ctx.fillStyle = f < 0.3 ? '#e5484d' : '#3b82f6';
    ctx.fillRect(300, 16, 200 * f, 14);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#e6eaf2';
    ctx.fillText(Math.max(0, s.timeLeft).toFixed(1) + ' sn', 510, 34);
  }
  if (s.status === 'ready') {
    ctx.fillStyle = 'rgba(8,10,16,0.82)';
    ctx.fillRect(240, 92, 544, 172);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e6eaf2';
    ctx.font = '28px system-ui, sans-serif';
    ctx.fillText('Topu doğru anda bırak,', 512, 130);
    ctx.fillText('yeşil platformun üstüne in.', 512, 164);
    ctx.fillStyle = '#8b94a8';
    ctx.font = '26px system-ui, sans-serif';
    ctx.fillText('Her atış için ' + lt + ' saniyen var.', 512, 198);
    ctx.fillStyle = '#f5b942';
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.fillText((touch ? 'Başlamak için dokun' : 'Başlamak için Boşluk'), 512, 244);
  } else if (s.status === 'playing') {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8b94a8';
    ctx.font = '26px system-ui, sans-serif';
    ctx.fillText(tap + ': topu bırak — yeşile in', 400, 492);
  } else {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 170, 800, 150);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff7b80';
    ctx.font = '36px system-ui, sans-serif';
    ctx.fillText(s.overReason, 400, 230);
    ctx.fillStyle = '#e6eaf2';
    ctx.font = '26px system-ui, sans-serif';
    ctx.fillText('Skor ' + s.score + ' — ' + (touch ? 'dokun' : 'R / Boşluk') + ': yeniden başla', 400, 282);
  }
}
if (typeof module !== 'undefined') module.exports = { draw: draw };
if (typeof window !== 'undefined') window.GameRender = { draw: draw };
