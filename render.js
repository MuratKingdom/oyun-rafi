'use strict';
// Sadece çizim: state'i değiştirmez.
function draw(ctx, s, view) {
  view = view || {};
  var W = 900, H = 400, GY = 340;
  var VH = view.h || H;                 // dikey telefonda canvas daha uzun: alt kısım bilgi paneli
  var panel = VH > H;
  var best = view.best || 0;
  var muted = view.muted;
  var touch = !!view.touch;
  var sc = view.scale || 1;             // 1 mantıksal px = sc CSS px
  function fs(px) { return Math.max(px, Math.ceil(12.5 / sc)); } // yazı en az ~12,5 CSS px
  function font(px, bold) { ctx.font = (bold ? 'bold ' : '') + fs(px) + 'px system-ui, sans-serif'; }
  var shake = 0;
  if (s.status === 'over' && s.overTime < 0.2) shake = (0.2 - s.overTime) * 30;
  ctx.save();
  if (shake) ctx.translate((Math.sin(s.overTime * 200)) * shake, 0);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-20, 0, W + 40, H);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-20, GY, W + 40, H - GY);
  if (panel) { ctx.fillStyle = '#020617'; ctx.fillRect(-20, H, W + 40, VH - H); }

  // hedef (küçük ekranda biraz kalın)
  var t = s.target, th = Math.max(10, 5 / sc);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(t.x, GY - th + 4, t.w, th);
  ctx.fillStyle = '#bbf7d0';
  ctx.fillRect(t.x + t.w / 2 - 1, GY - th, 2, th + 4);

  // duvar
  if (s.wall) {
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(s.wall.x, GY - s.wall.h, s.wall.w, s.wall.h);
  }

  // top izi
  ctx.fillStyle = 'rgba(250,204,21,0.45)';
  for (var i = 0; i < s.trail.length; i += 6) {
    ctx.fillRect(s.trail[i][0] - 1, GY - s.trail[i][1] - 1, 3, 3);
  }

  // top; ekranın üstünden çıktıysa üst kenarda ok
  var br = Math.max(6, 3 / sc);
  if (s.ball) {
    ctx.fillStyle = '#facc15';
    if (GY - s.ball.y < -br) {
      ctx.beginPath();
      ctx.moveTo(s.ball.x, 2); ctx.lineTo(s.ball.x - 10, 20); ctx.lineTo(s.ball.x + 10, 20);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(s.ball.x, GY - s.ball.y, br, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // top (namlu)
  var a = s.angle * Math.PI / 180;
  ctx.save();
  ctx.translate(60, GY - 8);
  ctx.rotate(-a);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, -5, 36, 10);
  ctx.restore();
  ctx.fillStyle = '#64748b';
  ctx.beginPath();
  ctx.arc(60, GY - 8, 13, 0, Math.PI * 2);
  ctx.fill();

  // yörünge önizlemesi (rüzgârsız; ilk seviyelerde uzun)
  if (s.phase === 'aim' && s.status === 'playing' && view.preview) {
    ctx.fillStyle = 'rgba(226,232,240,0.6)';
    var pts = view.preview, d = Math.max(3, 2.5 / sc);
    for (var k = 0; k < pts.length; k++) ctx.fillRect(pts[k][0] - d / 2, GY - pts[k][1] - d / 2, d, d);
  }

  // yazılar
  var lh = fs(18) * 1.3;
  ctx.fillStyle = '#e2e8f0';
  font(18, true);
  ctx.textAlign = 'left';
  ctx.fillText('Skor ' + s.score, 14, 8 + fs(18));
  ctx.fillText('Seviye ' + Math.min(s.level, 10) + '/10', 14, 8 + fs(18) + lh);
  ctx.textAlign = 'right';
  ctx.fillText('Rekor ' + best, W - 14, 8 + fs(18));
  font(14);
  ctx.fillText(muted ? 'ses kapalı (M)' : 'ses açık (M)', W - 14, 8 + fs(18) + lh);
  var wd = s.wind === 0 ? 'rüzgâr yok' : 'rüzgâr ' + (s.wind > 0 ? '→ ' : '← ') + Math.abs(s.wind);
  var aim = 'Açı ' + Math.round(s.angle) + '°   Güç ' + Math.round(s.power);
  var rule = 'Tek atış hakkın var: ıskalarsan oyun biter';
  var how = touch ? 'Sürükle ve bırak: yön = açı, uzunluk = güç' : 'Yukarı/Aşağı: açı · Sol/Sağ: güç · Boşluk: ateş';
  if (panel) {
    ctx.textAlign = 'center';
    font(18, true); ctx.fillStyle = '#e2e8f0';
    ctx.fillText(aim + '   ' + wd, W / 2, H + 50);
    font(16); ctx.fillStyle = view.msg ? '#fca5a5' : '#cbd5e1';
    ctx.fillText(view.msg || rule, W / 2, H + 50 + fs(16) * 1.8);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(how, W / 2, H + 50 + fs(16) * 3.2);
    if (touch) ctx.fillText('Kısa dokunuş ateş etmez', W / 2, H + 50 + fs(16) * 4.6);
    ctx.fillStyle = '#64748b';
    ctx.fillText('Telefonu yan çevirirsen oyun büyür', W / 2, H + 50 + fs(16) * 6.2);
  } else {
    ctx.textAlign = 'left';
    font(14);
    ctx.fillText(aim + '   ' + wd, 14, GY + 4 + fs(14) * 1.4);
  }
  ctx.textAlign = 'center';
  if (s.phase === 'result' && s.status === 'playing') {
    ctx.fillStyle = '#86efac';
    font(24, true);
    ctx.fillText('İsabet! +' + s.lastPoints, W / 2, 130);
  }
  if (!panel && s.phase === 'aim' && s.status === 'playing') {
    font(16);
    if (view.msg) { ctx.fillStyle = '#fca5a5'; ctx.fillText(view.msg, W / 2, 110); }
    else if (s.cleared === 0) {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText(rule, W / 2, 110);
      ctx.fillText(how, W / 2, 110 + fs(16) * 1.5);
    }
  }
  if (s.status === 'over' || s.status === 'won') {
    var again = touch ? 'dokun: yeniden' : 'R, Boşluk veya tıkla: yeniden';
    ctx.fillStyle = 'rgba(2,6,23,0.75)';
    ctx.fillRect(0, 120, W, 40 + fs(28) + fs(16) * 1.8);
    ctx.fillStyle = s.status === 'won' ? '#86efac' : '#fca5a5';
    font(28, true);
    ctx.fillText(s.status === 'won' ? 'On hedefi de vurdun' : s.overReason, W / 2, 130 + fs(28));
    ctx.fillStyle = '#e2e8f0';
    font(16);
    ctx.fillText('Skor ' + s.score + ' — ' + again, W / 2, 130 + fs(28) + fs(16) * 1.6);
  }
  ctx.restore();
}

if (typeof module !== 'undefined') module.exports = { draw: draw };
if (typeof window !== 'undefined') window.GameRender = { draw: draw };
