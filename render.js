// Komşu Bahçe — yalnızca çizim.
(function () {
  'use strict';
  var GX = 40, GY = 160, CS = 80, N = 5, VW = 480, VH = 664; // 560'ın altı: simgeli kural şeridi
  var COL = ['#58b368', '#4a90d9', '#e8b93c'];
  var NAMES = ['Tarla', 'Kuyu', 'Kovan'];

  function cellAt(x, y) {
    var cx = Math.floor((x - GX) / CS), cy = Math.floor((y - GY) / CS);
    if (cx < 0 || cy < 0 || cx >= N || cy >= N) return -1;
    return cy * N + cx;
  }

  function tile(ctx, type, cx, cy, r) {
    ctx.fillStyle = COL[type];
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 2;
    if (type === 0) {
      ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
      ctx.beginPath();
      for (var i = -1; i <= 1; i++) { ctx.moveTo(cx - r, cy + i * r * 0.5); ctx.lineTo(cx + r, cy + i * r * 0.5); }
      ctx.stroke();
    } else if (type === 1) {
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.5, 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.beginPath();
      for (var k = 0; k < 6; k++) {
        var a = Math.PI / 6 + k * Math.PI / 3;
        var px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }

  function draw(ctx, s, view) {
    view = view || {};
    var touch = !!view.touch;
    ctx.fillStyle = '#1b2430';
    ctx.fillRect(0, 0, VW, VH);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#e8eef5';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText('Komşu Bahçe', 40, 30);
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('Puan: ' + s.score + '   Rekor: ' + (view.best || 0), 40, 58);
    var nextQ = Math.min(25, 5 * (Math.floor(s.placed / 5) + 1));
    var q = view.quota ? view.quota[nextQ] : nextQ;
    ctx.fillText('Yerleşim: ' + s.placed + '/25', 40, 82);
    ctx.fillStyle = s.score >= q ? '#9be3a8' : '#ffd27a';
    ctx.fillText('Kota: ' + nextQ + '. parçada ' + q + ' puan', 40, 106);
    ctx.fillStyle = '#e8eef5';

    // sıradaki parçalar
    ctx.textAlign = 'right';
    ctx.fillText('Sıradaki:', 330, 62);
    for (var i = 0; i < 3; i++) {
      var qt = s.queue[i];
      if (qt === undefined) continue;
      tile(ctx, qt, 360 + i * 44, 56, i === 0 ? 17 : 12);
    }
    ctx.textAlign = 'left';
    if (s.queue[0] !== undefined) { ctx.fillStyle = COL[s.queue[0]]; ctx.font = 'bold 16px system-ui, sans-serif'; ctx.fillText(NAMES[s.queue[0]], 345, 94); }

    // süre çubuğu (parça başına)
    var frac = Math.max(0, Math.min(1, s.tileTimer / (view.tileTime || 12)));
    ctx.fillStyle = '#e8eef5'; ctx.font = '15px system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('Süre ' + Math.ceil(s.tileTimer) + ' sn', 40, 134);
    ctx.fillStyle = '#33404f';
    ctx.fillRect(130, 124, 310, 12);
    ctx.fillStyle = frac < 0.3 ? '#e0584f' : '#8fd0a0';
    ctx.fillRect(130, 124, 310 * frac, 12);

    // ızgara
    for (var c = 0; c < 25; c++) {
      var x = GX + (c % N) * CS, y = GY + Math.floor(c / N) * CS;
      ctx.fillStyle = (c % 2) ? '#26323f' : '#2b3846';
      ctx.fillRect(x, y, CS, CS);
      if (s.board[c] >= 0) tile(ctx, s.board[c], x + CS / 2, y + CS / 2, 28);
    }
    // imleç + gölge önizleme
    var cx = GX + (s.cursor % N) * CS, cy = GY + Math.floor(s.cursor / N) * CS;
    if (s.status === 'playing' && s.board[s.cursor] < 0 && s.queue[0] !== undefined) {
      ctx.globalAlpha = 0.45;
      tile(ctx, s.queue[0], cx + CS / 2, cy + CS / 2, 28);
      ctx.globalAlpha = 1;
      if (view.preview !== undefined) {
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        ctx.font = 'bold 16px system-ui, sans-serif';
        ctx.fillText((view.preview >= 0 ? '+' : '') + view.preview, cx + CS / 2, cy + CS - 6);
      }
    }
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.strokeRect(cx + 2, cy + 2, CS - 4, CS - 4);

    // yerleştirme geri bildirimi
    if (s.flash > 0 && s.lastIdx >= 0) {
      var fx = GX + (s.lastIdx % N) * CS, fy = GY + Math.floor(s.lastIdx / N) * CS;
      ctx.globalAlpha = Math.min(1, s.flash * 3);
      ctx.fillStyle = s.lastGain > 0 ? '#9be3a8' : '#e0584f';
      ctx.fillRect(fx, fy, CS, CS);
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.fillText(s.msg || ((s.lastGain >= 0 ? '+' : '') + s.lastGain), fx + CS / 2, fy + CS / 2 - 20 * (0.35 - s.flash) / 0.35);
    }

    legend(ctx, 572);
    if (view.muted) { ctx.textAlign = 'right'; ctx.fillStyle = '#aab6c4'; ctx.font = '13px system-ui, sans-serif'; ctx.fillText('ses kapalı', 440, 30); }
    ctx.textAlign = 'center';

    if (s.intro && s.status === 'playing') {
      ctx.fillStyle = 'rgba(16,22,29,0.93)';
      ctx.fillRect(0, 0, VW, 560);
      ctx.fillStyle = '#9be3a8'; ctx.font = 'bold 28px system-ui, sans-serif';
      ctx.fillText('Komşu Bahçe', 240, 70);
      ctx.fillStyle = '#e8eef5'; ctx.font = '17px system-ui, sans-serif';
      var L1 = ['Sıradaki parçayı boş bir kareye koy.', 'Yan yana (dört yön) gelen parçalar puan verir;',
        'puanlar aşağıdaki şeritte, simgeleriyle.', 'Her 5 parçada bir kota var: puanın',
        'kotaya yetmezse oyun biter. 25 kareyi doldur.', 'Her parça için 12 sn süren var.',
        touch ? 'Kareye dokun: parçayı oraya koy' : 'Oklar: imleç · Boşluk/tık: koy · R: yeniden'];
      for (var j = 0; j < L1.length; j++) ctx.fillText(L1[j], 240, 130 + j * 34);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.fillText(touch ? 'Başlamak için dokun' : 'Başlamak için Boşluk / tıkla', 240, 500);
      ctx.fillStyle = '#ffd27a'; ctx.font = '22px system-ui, sans-serif';
      ctx.fillText('↓', 240, 540);
    }

    if (s.status !== 'playing') {
      ctx.fillStyle = 'rgba(10,14,20,0.82)';
      ctx.fillRect(40, 250, 400, 170);
      ctx.fillStyle = s.status === 'won' ? '#9be3a8' : '#ff8a80';
      ctx.font = 'bold 26px system-ui, sans-serif';
      ctx.fillText(s.status === 'won' ? 'Bahçe tamam!' : 'Bitti', 240, 292);
      ctx.fillStyle = '#e8eef5';
      ctx.font = '15px system-ui, sans-serif';
      ctx.fillText(s.status === 'won' ? ('Tüm kareler doldu. Puan: ' + s.score) : s.overReason, 240, 326);
      ctx.fillText('Puan: ' + s.score + '   Rekor: ' + (view.best || 0), 240, 356);
      ctx.fillText(touch ? 'Yeniden başlamak için dokun' : 'Yeniden başlamak için R / boşluk / tıkla', 240, 394);
    }
  }

  // Simgeli kural şeridi: hangi simge hangi parça, hangi komşuluk kaç puan
  function legend(ctx, y0) {
    ctx.fillStyle = '#141c26'; ctx.fillRect(0, y0 - 12, VW, VH - y0 + 12);
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = 'bold 16px system-ui, sans-serif';
    for (var t = 0; t < 3; t++) {
      tile(ctx, t, 54 + t * 140, y0 + 8, 11);
      ctx.fillStyle = COL[t]; ctx.fillText(NAMES[t], 72 + t * 140, y0 + 9);
    }
    var pairs = [[0, 1, '+4'], [0, 2, '+3'], [1, 2, '−2']];
    ctx.font = 'bold 16px system-ui, sans-serif';
    for (var k = 0; k < 3; k++) {
      var x = 40 + k * 140, y = y0 + 40;
      tile(ctx, pairs[k][0], x + 10, y, 10); ctx.fillStyle = '#e8eef5'; ctx.fillText('+', x + 24, y + 1);
      tile(ctx, pairs[k][1], x + 46, y, 10);
      ctx.fillStyle = pairs[k][2].charAt(0) === '+' ? '#9be3a8' : '#ff8a80'; ctx.fillText(pairs[k][2], x + 62, y + 1);
    }
    ctx.fillStyle = '#cbd5e1'; ctx.font = '15px system-ui, sans-serif';
    ctx.fillText('Aynı tür yan yana −1 · her parça +1 taban puan', 40, y0 + 72);
    ctx.textBaseline = 'alphabetic';
  }

  var api = { draw: draw, cellAt: cellAt };
  if (typeof module !== 'undefined') module.exports = api;
  if (typeof window !== 'undefined') window.GameRender = api;
})();
