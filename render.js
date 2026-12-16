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
    var touch = !!view.touch, act = touch ? 'dokun' : 'tıkla / Boşluk';
    ctx.textAlign = 'left'; ctx.fillStyle = trees < 18 ? '#ffb070' : '#e8f0e0'; ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText('Ağaç ' + trees + ' (en az 14)   Kova ' + s.buckets + '   Dalga ' + s.wave + '/8', 10, 22);
    var label = s.phase === 'calm' ? 'Hazırlık: ' + Math.max(0, s.phaseT).toFixed(1) + ' sn'
      : s.phase === 'warn' ? 'Tutuşmaya: ' + Math.max(0, s.phaseT).toFixed(1) + ' sn' : 'Yangın sürüyor';
    ctx.fillStyle = s.phase === 'calm' ? '#9fc48a' : '#ff9a70'; ctx.font = '15px system-ui, sans-serif';
    ctx.fillText(label + (view.muted ? '  (ses kapalı)' : ''), 10, 45);
    ctx.textAlign = 'right'; ctx.fillStyle = '#cfe3c0';
    ctx.fillText('Skor ' + s.score + ' · En iyi ' + view.best, view.w - 10, 45);

    // Alt şerit: o anki aşamanın kuralı (oyunun asıl fikri hep ekranda)
    var by = oy + H * T, hint, hc = '#cfe3c0';
    if (s.msgT > 0 && s.msg) { hint = s.msg; hc = '#ff9a70'; }
    else if (s.phase === 'calm') hint = 'Hazırlık: birazdan bir ağaç kırmızı işaretlenecek';
    else if (s.phase === 'warn') { hint = 'Kırmızı ağacın çevresini kes: ateş boşluğu geçemez'; hc = '#ffd0a0'; }
    else hint = s.buckets > 0 ? 'Yanan kareye ' + act + ': 1 kova ile söndür' : 'Kova bitti: ateşin önündeki ağaçları kes';
    ctx.fillStyle = '#0b120a'; ctx.fillRect(0, by, view.w, view.h - by);
    ctx.textAlign = 'center'; ctx.fillStyle = hc; ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(hint, view.w / 2, by + 27);

    if (s.status === 'ready') {
      var lines = [
        ['Kırmızı çerçeveli ağaç birazdan tutuşur.', '#ffd0a0'],
        ['Çevresindeki ağaçları kes:', '#fff'],
        ['ateş, kesilmiş boşluğu geçemez.', '#fff'],
        ['Yanan kareyi kova ile söndür (1 kova).', '#9fd0ff'],
        ['Kova az: 2 ile başlarsın, her yangın +1.', '#9fd0ff'],
        ['14 ağaçtan az kalırsa kaybedersin.', '#fff'],
        ['8 yangını atlat!', '#8bff8b']
      ];
      ctx.fillStyle = 'rgba(0,0,0,0.78)'; ctx.fillRect(16, oy + 14, view.w - 32, 356);
      ctx.textAlign = 'center'; ctx.fillStyle = '#ffb070'; ctx.font = 'bold 26px system-ui, sans-serif';
      ctx.fillText('Yangın Kuşağı', view.w / 2, oy + 50);
      ctx.font = '17px system-ui, sans-serif';
      for (var li = 0; li < lines.length; li++) { ctx.fillStyle = lines[li][1]; ctx.fillText(lines[li][0], view.w / 2, oy + 86 + li * 26); }
      ctx.fillStyle = '#cfe3c0'; ctx.font = '15px system-ui, sans-serif';
      ctx.fillText(touch ? 'Kareye dokun: ağacı kes / ateşi söndür' : 'Oklar/WASD + Boşluk, ya da kareye tıkla', view.w / 2, oy + 290);
      ctx.fillStyle = '#ffe14a'; ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.fillText(touch ? 'Başlamak için dokun' : 'Başlamak için Boşluk / tıkla', view.w / 2, oy + 336);
    }

    if (s.status === 'over' || s.status === 'won') {
      ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(0, oy + 110, view.w, 130);
      ctx.textAlign = 'center'; ctx.fillStyle = s.status === 'won' ? '#8bff8b' : '#ff8a70';
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.fillText(s.status === 'won' ? 'Kazandın!' : 'Kaybettin', view.w / 2, oy + 150);
      ctx.fillStyle = '#fff'; ctx.font = '16px system-ui, sans-serif';
      ctx.fillText(s.overReason + ' — Skor ' + s.score, view.w / 2, oy + 182);
      ctx.fillText(touch ? 'Yeniden başlamak için dokun' : 'R / Boşluk / tıkla: yeniden başla', view.w / 2, oy + 212);
    }
  }
  var api = { draw: draw };
  if (typeof module !== 'undefined') module.exports = api;
  if (typeof window !== 'undefined') window.GameRender = api;
})();
