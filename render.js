'use strict';
// Bant Hatti — sadece cizim.
(function () {
  var CELL = 64, OY = 56, CW = 576, PY = 56 + 448, CH = PY + 136;
  // Hazirlik sirasinda bandi hemen baslatan dugme (dokunmatik icin); main.js isabet testi icin kullanir.
  var BTN = { x: 352, y: PY + 8, w: 214, h: 42 };
  var COL = ['#ef4444', '#3b82f6'];
  var DIRV = [[1, 0], [0, 1], [-1, 0], [0, -1]];

  function arrow(ctx, cx, cy, d, color) {
    var v = DIRV[d], px = -v[1], py = v[0];
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx + v[0] * 20, cy + v[1] * 20);
    ctx.lineTo(cx - v[0] * 14 + px * 16, cy - v[1] * 14 + py * 16);
    ctx.lineTo(cx - v[0] * 14 - px * 16, cy - v[1] * 14 - py * 16);
    ctx.closePath();
    ctx.fill();
  }

  // Metni verilen genislige sigacak sekilde satirlara boler ve cizer; kullanilan satir sayisini dondurur.
  function wrap(ctx, text, x, y, maxW, lh) {
    var words = text.split(' '), line = '', n = 0, i, test;
    for (i = 0; i < words.length; i++) {
      test = line ? line + ' ' + words[i] : words[i];
      if (line && ctx.measureText(test).width > maxW) { ctx.fillText(line, x, y + n * lh); n++; line = words[i]; }
      else line = test;
    }
    if (line) { ctx.fillText(line, x, y + n * lh); n++; }
    return n;
  }

  function splitter(ctx, cx, cy, r) {
    ctx.fillStyle = COL[0]; ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = COL[1]; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI); ctx.fill();
  }

  function helpLines(touch, s) {
    return [
      touch ? 'Hücreye dokun: bant koy · tekrar dokun: yönünü çevir' : 'Ok tuşları: imleç · Boşluk/tık: bant koy, yönünü çevir',
      '5. dokunuş = AYIRICI: kırmızıyı sola, maviyi sağa çevirir',
      touch ? 'Hedef ' + s.win + ' doğru teslim · ' + s.missMax + ' kayıpta oyun biter'
            : 'Enter: başlat · R: yeniden · M: ses · hedef ' + s.win + ', ' + s.missMax + ' kayıpta biter'
    ];
  }

  function draw(ctx, s, view) {
    view = view || {};
    var W = s.w, H = s.h, x, y, k, i, t = 0;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, CW, CH);
    ctx.fillStyle = '#e2e8f0';
    var touch = !!view.touch;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Teslim ' + s.score + '/' + s.win, 12, 23);
    ctx.fillText('Kayıp ' + s.misses + '/' + s.missMax, 170, 23);
    ctx.fillText('Bant ' + (s.maxT - s.used), 310, 23);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('Rekor ' + (view.best || 0), 450, 23);
    ctx.fillStyle = s.flash > 0 ? '#fca5a5' : '#cbd5e1';
    ctx.fillText(s.status === 'ready' ? 'Önce kuralları oku' : s.msg || (s.grace > 0 ? 'Hazırlık ' + Math.ceil(s.grace) + ' sn: bandı döşe, sonra Başlat' : (s.lastMiss || 'Kırmızı parça kırmızı kutuya, mavi parça mavi kutuya')), 12, 47);
    for (y = 0; y < H; y++) {
      for (x = 0; x < W; x++) {
        k = s.grid[y * W + x];
        ctx.fillStyle = (x + y) % 2 ? '#1e293b' : '#172033';
        ctx.fillRect(x * CELL, OY + y * CELL, CELL, CELL);
        var cx = x * CELL + CELL / 2, cy = OY + y * CELL + CELL / 2;
        if (k >= 1 && k <= 4) { ctx.fillStyle = '#334155'; ctx.fillRect(x * CELL + 6, OY + y * CELL + 6, CELL - 12, CELL - 12); arrow(ctx, cx, cy, k - 1, '#e2e8f0'); }
        else if (k === 5) {
          ctx.fillStyle = '#334155'; ctx.fillRect(x * CELL + 6, OY + y * CELL + 6, CELL - 12, CELL - 12);
          splitter(ctx, cx, cy, 20);
        }
        else if (k === 9) { ctx.fillStyle = '#475569'; ctx.fillRect(x * CELL + 10, OY + y * CELL + 10, CELL - 20, CELL - 20); }
        else if (k === 10) { ctx.fillStyle = '#16a34a'; ctx.fillRect(x * CELL + 4, OY + y * CELL + 4, CELL - 8, CELL - 8); arrow(ctx, cx, cy, 0, '#052e16'); }
        else if (k === 11 || k === 12) { ctx.fillStyle = COL[k - 11]; ctx.fillRect(x * CELL + 4, OY + y * CELL + 4, CELL - 8, CELL - 8); ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 3; ctx.strokeRect(x * CELL + 8, OY + y * CELL + 8, CELL - 16, CELL - 16); }
      }
    }
    var iv = 0.6;
    if (view.interval) iv = view.interval;
    t = s.grace > 0 ? 1 : Math.min(1, s.acc / iv);
    for (i = 0; i < s.items.length; i++) {
      var it = s.items[i];
      var ix = it.px + (it.x - it.px) * t, iy = it.py + (it.y - it.py) * t;
      ctx.fillStyle = COL[it.c];
      ctx.beginPath(); ctx.arc(ix * CELL + CELL / 2, OY + iy * CELL + CELL / 2, 13, 0, 2 * Math.PI); ctx.fill();
      ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3;
    ctx.strokeRect(s.cx * CELL + 2, OY + s.cy * CELL + 2, CELL - 4, CELL - 4);
    // Alt panel: siradaki parcalar, hazirlikta Baslat dugmesi, kisa kurallar.
    ctx.fillStyle = '#020617'; ctx.fillRect(0, PY, CW, CH - PY);
    ctx.fillStyle = '#cbd5e1'; ctx.font = '18px system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('Sıradaki:', 12, PY + 35);
    for (i = 0; i < s.queue.length; i++) {
      ctx.fillStyle = COL[s.queue[i]];
      ctx.beginPath(); ctx.arc(112 + i * 30, PY + 29, 11, 0, 2 * Math.PI); ctx.fill();
    }
    if (s.status === 'playing' && s.grace > 0) {
      ctx.fillStyle = '#16a34a'; ctx.fillRect(BTN.x, BTN.y, BTN.w, BTN.h);
      ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 19px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('▶ Bandı başlat (' + Math.ceil(s.grace) + ')', BTN.x + BTN.w / 2, BTN.y + 28);
      ctx.textAlign = 'left';
    }
    ctx.fillStyle = '#94a3b8'; ctx.font = '18px system-ui, sans-serif';
    var hl = helpLines(touch, s);
    for (i = 0; i < hl.length; i++) ctx.fillText(hl[i], 12, PY + 76 + i * 25);
    if (s.status === 'ready') {
      ctx.fillStyle = 'rgba(2,6,23,0.9)'; ctx.fillRect(0, OY, CW, H * CELL);
      ctx.textAlign = 'center'; ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 34px system-ui, sans-serif';
      ctx.fillText('Bant Hattı', CW / 2, OY + 52);
      ctx.font = '19px system-ui, sans-serif'; ctx.fillStyle = '#e2e8f0';
      var yy = OY + 92;
      yy += 26 * wrap(ctx, 'Yeşil kaynaktan kırmızı ve mavi parçalar çıkar. Bant döşeyip her parçayı kendi rengindeki kutuya götür.', CW / 2, yy, CW - 48, 26);
      yy += 18;
      splitter(ctx, CW / 2 - 200, yy - 6, 16);
      ctx.textAlign = 'left'; ctx.fillStyle = '#facc15';
      yy += 26 * wrap(ctx, 'AYIRICI: kırmızıyı sola, maviyi sağa çevirir. Bir hücreye 5 kez dokununca çıkar.', CW / 2 - 172, yy, 400, 26);
      ctx.textAlign = 'center'; ctx.fillStyle = '#e2e8f0';
      yy += 18;
      yy += 26 * wrap(ctx, '12 sn hazırlık var, sonra bant akar. ' + s.win + ' doğru teslim kazandırır; ' + s.missMax + ' parça kaybolursa biter.', CW / 2, yy, CW - 48, 26);
      ctx.font = 'bold 24px system-ui, sans-serif'; ctx.fillStyle = '#facc15';
      ctx.fillText(touch ? 'Başlamak için dokun' : 'Başlamak için Boşluk / Enter / tık', CW / 2, OY + H * CELL - 40);
      ctx.textAlign = 'left';
    } else if (s.status !== 'playing') {
      ctx.fillStyle = 'rgba(2,6,23,0.8)'; ctx.fillRect(0, OY, CW, H * CELL);
      ctx.textAlign = 'center'; ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 34px system-ui, sans-serif';
      ctx.fillText(s.status === 'won' ? 'Hat tamamlandı' : 'Oyun bitti', CW / 2, OY + 150);
      ctx.font = '18px system-ui, sans-serif';
      ctx.fillText(s.status === 'won' ? s.win + ' parça doğru kutuya ulaştı' : s.overReason, CW / 2, OY + 190);
      ctx.fillText('Teslim: ' + s.score + ' · Rekor: ' + (view.best || 0), CW / 2, OY + 224);
      ctx.fillText(touch ? 'Dokun: yeniden başla' : 'R / Boşluk / tık: yeniden başla', CW / 2, OY + 258);
      ctx.textAlign = 'left';
    }
  }

  if (typeof module !== 'undefined') module.exports = { draw: draw, BTN: BTN, CH: CH };
  if (typeof window !== 'undefined') window.GameRender = { draw: draw, BTN: BTN, CH: CH };
})();
