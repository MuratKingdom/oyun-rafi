'use strict';
(function () {
  var W = 640, H = 400;
  var ZX = { wood: 110, food: 530 }, HOME = 320, GY = 300;

  function lerp(a, b, t) { return a + (b - a) * t; }

  function bar(ctx, x, y, w, label, val, cap, need, color, textColor) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x, y, w, 16);
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w * Math.min(1, val / cap), 16);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(x + w * Math.min(1, need / cap) - 1, y - 3, 2, 22);
    ctx.fillStyle = textColor || '#f8fafc';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label + ' ' + Math.floor(val) + ' / gece ' + Math.ceil(need), x, y - 6);
  }

  function draw(ctx, s, view) {
    var L = view.logic;
    var night = s.phase === 'night';
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, night ? '#0b1026' : '#7dd3fc');
    g.addColorStop(1, night ? '#1e1b4b' : '#e0f2fe');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = night ? '#14532d' : '#4ade80';
    ctx.fillRect(0, GY + 20, W, H - GY - 20);

    // orman
    ctx.fillStyle = s.target === 'wood' ? 'rgba(250,204,21,0.25)' : 'rgba(0,0,0,0)';
    ctx.fillRect(ZX.wood - 90, GY - 90, 180, 130);
    for (var i = 0; i < 3; i++) {
      ctx.fillStyle = '#713f12';
      ctx.fillRect(ZX.wood - 60 + i * 55, GY - 20, 10, 40);
      ctx.fillStyle = night ? '#166534' : '#15803d';
      ctx.beginPath(); ctx.arc(ZX.wood - 55 + i * 55, GY - 35, 26, 0, 6.283); ctx.fill();
    }
    // tarla
    ctx.fillStyle = s.target === 'food' ? 'rgba(250,204,21,0.25)' : 'rgba(0,0,0,0)';
    ctx.fillRect(ZX.food - 90, GY - 90, 180, 130);
    // ekin sıraları: kahverengi toprak üstünde sap ve başak
    ctx.fillStyle = night ? '#422006' : '#92400e';
    ctx.fillRect(ZX.food - 80, GY + 14, 160, 8);
    for (var j = 0; j < 7; j++) {
      var ex = ZX.food - 66 + j * 22;
      ctx.fillStyle = night ? '#4d7c0f' : '#65a30d';
      ctx.fillRect(ex - 1, GY - 14, 2, 30);
      ctx.fillStyle = night ? '#a16207' : '#facc15';
      for (var k = 0; k < 3; k++) {
        ctx.beginPath(); ctx.ellipse(ex - 4, GY - 12 + k * 7, 3, 5, -0.5, 0, 6.283); ctx.fill();
        ctx.beginPath(); ctx.ellipse(ex + 4, GY - 12 + k * 7, 3, 5, 0.5, 0, 6.283); ctx.fill();
      }
      ctx.beginPath(); ctx.ellipse(ex, GY - 20, 3, 6, 0, 0, 6.283); ctx.fill();
    }

    // köy: ateşin iki yanında iki kulübe
    for (var h = 0; h < 2; h++) {
      var hx = h === 0 ? HOME - 75 : HOME + 75;
      ctx.fillStyle = night ? '#57534e' : '#a8a29e';
      ctx.fillRect(hx - 22, GY - 10, 44, 30);
      ctx.fillStyle = night ? '#7c2d12' : '#b91c1c';
      ctx.beginPath(); ctx.moveTo(hx - 28, GY - 8); ctx.lineTo(hx, GY - 34); ctx.lineTo(hx + 28, GY - 8); ctx.fill();
      ctx.fillStyle = night ? '#fbbf24' : '#44403c';
      ctx.fillRect(hx - 5, GY + 4, 10, 16);
    }
    // ateş
    var frac = Math.min(1, s.wood / 30);
    var fh = 14 + 40 * frac * (night ? 1 : 0.5);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(HOME - 22, GY + 12, 44, 8);
    ctx.fillStyle = '#f97316';
    ctx.beginPath(); ctx.moveTo(HOME - 16, GY + 12); ctx.lineTo(HOME, GY + 12 - fh); ctx.lineTo(HOME + 16, GY + 12); ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.moveTo(HOME - 8, GY + 12); ctx.lineTo(HOME, GY + 12 - fh * 0.6); ctx.lineTo(HOME + 8, GY + 12); ctx.fill();

    // toplayıcı
    var px = HOME - 40;
    if (!night) {
      px = s.travel > 0 ? lerp(ZX[s.at], ZX[s.target], 1 - s.travel / L.C.TRAVEL) : ZX[s.at];
    }
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.arc(px, GY + 4, 11, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px - 5, GY, 3, 3); ctx.fillRect(px + 2, GY, 3, 3);

    // göstergeler
    var need = L.nightWood(s.night, s.severity), nf = L.nightFood(s.night);
    bar(ctx, 20, 34, 260, 'Odun', s.wood, L.C.CAP, need, '#b45309', night ? '#f8fafc' : '#0f172a');
    bar(ctx, 360, 34, 260, 'Yiyecek', s.food, L.C.CAP, nf, '#ca8a04', night ? '#f8fafc' : '#0f172a');
    ctx.fillStyle = night ? '#e2e8f0' : '#0f172a';
    ctx.textAlign = 'center';
    ctx.font = 'bold 24px system-ui, sans-serif';
    var total = night ? L.C.NIGHT : L.C.DAY;
    ctx.fillText((night ? 'Gece ' : 'Gündüz ') + s.night + '/' + L.C.WIN + ' — ' + Math.ceil(total - s.t) + ' sn', W / 2, 88);
    ctx.font = '20px system-ui, sans-serif';
    var sevTxt = s.severity > 1.2 ? 'çok soğuk' : (s.severity > 1.1 ? 'soğuk' : 'ılık');
    ctx.fillText(night ? 'Ateş odun yakıyor — sabah köy yiyecek yer' : 'Bu gece: ' + sevTxt + ' (odun x' + s.severity.toFixed(2) + ')', W / 2, 114);

    // dokunma bölgeleri: ormanın ve tarlanın altında
    var touch = !!view.touch;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillStyle = night ? '#e2e8f0' : '#052e16';
    ctx.fillText(touch ? 'ODUN ← dokun' : '← ODUN (A)', ZX.wood, GY + 50);
    ctx.fillText(touch ? 'dokun → YİYECEK' : 'YİYECEK (D) →', ZX.food, GY + 50);
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('KÖY', HOME, GY + 50);
    ctx.textAlign = 'left';
    ctx.fillText('Skor ' + s.score + '   Rekor ' + (view.best || 0) + (view.muted ? '   [ses kapalı]' : ''), 20, H - 12);

    if (s.status === 'ready') {
      ctx.fillStyle = 'rgba(2,6,23,0.85)';
      ctx.fillRect(40, 128, W - 80, 196);
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.fillText('8 gece ateşi ve köyü ayakta tut', W / 2, 162);
      ctx.font = '20px system-ui, sans-serif';
      ctx.fillText('Gündüz: soldan odun ya da sağdan yiyecek topla.', W / 2, 196);
      ctx.fillText('Gece ateş odun yakar, sabah köy yiyecek yer.', W / 2, 224);
      ctx.fillText('Çubuktaki beyaz çizgi: bu gece gereken miktar.', W / 2, 252);
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.fillText(touch ? 'Başlamak için dokun' : 'Başlamak için Boşluk (ya da ← / →)', W / 2, 300);
    } else if (s.status !== 'playing') {
      ctx.fillStyle = 'rgba(2,6,23,0.8)';
      ctx.fillRect(0, 130, W, 130);
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      ctx.font = 'bold 26px system-ui, sans-serif';
      ctx.fillText(s.status === 'won' ? 'Sekiz geceyi atlattın' : s.overReason, W / 2, 185);
      ctx.font = '20px system-ui, sans-serif';
      ctx.fillText('Skor ' + s.score + ' — yeniden başlamak için ' + (touch ? 'dokun' : 'R / Boşluk'), W / 2, 228);
    }
  }

  var api = { draw: draw };
  if (typeof module !== 'undefined') module.exports = api;
  if (typeof window !== 'undefined') window.GameRender = api;
})();
