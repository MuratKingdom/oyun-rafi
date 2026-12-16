// Yörünge Avı — yalnızca çizim. state'i değiştirmez.
(function () {
  var stars = null;
  function makeStars(w, h) {
    var a = [], z = 12345;
    for (var i = 0; i < 90; i++) {
      z = (z * 1103515245 + 12345) & 0x7fffffff; var x = z % w;
      z = (z * 1103515245 + 12345) & 0x7fffffff; var y = z % h;
      a.push([x, y, (i % 3) + 1]);
    }
    return a;
  }
  function C_R(view) { return view.C.R_MAX; }
  function draw(ctx, s, view) {
    var W = view.w, H = view.h, cx = W / 2, cy = 70 + C_R(view), C = view.C, PY = cy + view.C.R_MAX + 8; // PY: alt bilgi paneli
    if (!stars) stars = makeStars(W, H);
    ctx.save();
    if (view.shake > 0) ctx.translate((Math.random() - 0.5) * view.shake, (Math.random() - 0.5) * view.shake);
    ctx.fillStyle = view.flash > 0 ? '#1a2440' : '#070a16';
    ctx.fillRect(-10, -10, W + 20, H + 20);
    for (var i = 0; i < stars.length; i++) {
      ctx.fillStyle = 'rgba(200,210,255,' + (0.15 * stars[i][2]) + ')';
      ctx.fillRect(stars[i][0], stars[i][1], 1.5, 1.5);
    }
    // sınır çemberi
    ctx.strokeStyle = 'rgba(255,90,90,0.35)'; ctx.setLineDash([4, 6]); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, C.R_MAX, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    // yıldız
    var g = ctx.createRadialGradient(cx, cy, 4, cx, cy, C.SUN_R * 2.2);
    g.addColorStop(0, '#fff6c8'); g.addColorStop(0.45, '#ffb43c'); g.addColorStop(1, 'rgba(255,120,30,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, C.SUN_R * 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd36a'; ctx.beginPath(); ctx.arc(cx, cy, C.SUN_R, 0, Math.PI * 2); ctx.fill();
    // tahmini yol
    var p = view.path || [], fate = '';
    if (p.length) {
      var lp = p[p.length - 1], lr = Math.sqrt(lp.x * lp.x + lp.y * lp.y);
      fate = lr > C.R_MAX ? 'kop' : lr < C.SUN_R + 3 ? 'dus' : '';
    }
    ctx.fillStyle = fate ? 'rgba(255,110,90,0.8)' : 'rgba(120,200,255,0.55)';
    for (i = 0; i < p.length; i++) ctx.fillRect(cx + p[i].x - 1, cy + p[i].y - 1, 2, 2);
    // işaret
    if (s.beacon && s.status === 'playing') {
      var pul = 1 + 0.25 * Math.sin(s.t * 6);
      ctx.strokeStyle = '#6dffb0'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx + s.beacon.x, cy + s.beacon.y, C.PICK * pul, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#6dffb0'; ctx.beginPath(); ctx.arc(cx + s.beacon.x, cy + s.beacon.y, 4, 0, Math.PI * 2); ctx.fill();
    }
    // iz
    var tr = view.trail || [];
    for (i = 0; i < tr.length; i++) {
      ctx.fillStyle = 'rgba(255,255,255,' + (i / tr.length * 0.5) + ')';
      ctx.fillRect(cx + tr[i].x - 1, cy + tr[i].y - 1, 2, 2);
    }
    // gemi
    var ang = Math.atan2(s.vy, s.vx);
    ctx.save(); ctx.translate(cx + s.x, cy + s.y); ctx.rotate(ang);
    if (s.burn && s.status === 'playing') {
      ctx.fillStyle = s.burn > 0 ? '#ff9a3c' : '#5cc8ff';
      var fl = 8 + Math.random() * 6;
      ctx.beginPath();
      if (s.burn > 0) { ctx.moveTo(-6, -3); ctx.lineTo(-6 - fl, 0); ctx.lineTo(-6, 3); }
      else { ctx.moveTo(8, -3); ctx.lineTo(8 + fl, 0); ctx.lineTo(8, 3); }
      ctx.fill();
    }
    ctx.fillStyle = s.status === 'over' ? '#ff5a5a' : '#e8f0ff';
    ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-6, -5); ctx.lineTo(-3, 0); ctx.lineTo(-6, 5); ctx.closePath(); ctx.fill();
    ctx.restore();
    // parçacıklar
    var ps = view.particles || [];
    for (i = 0; i < ps.length; i++) {
      ctx.fillStyle = 'rgba(' + ps[i].c + ',' + Math.max(0, ps[i].life / 0.6) + ')';
      ctx.fillRect(cx + ps[i].x - 1.5, cy + ps[i].y - 1.5, 3, 3);
    }
    ctx.restore();
    // gösterge: skor, yakıt, rekor (telefonda okunur: en az 15 mantıksal px)
    var touch = !!view.touch;
    ctx.fillStyle = '#e8f0ff'; ctx.font = 'bold 20px system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('İşaret: ' + s.score + ' / ' + C.WIN, 12, 26);
    ctx.textAlign = 'right'; ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('Rekor: ' + view.best + (view.muted ? '  · ses kapalı' : ''), W - 12, 24);
    var fw = 170, fx = 12, fy = 38, fr = s.fuel / C.FUEL0;
    ctx.strokeStyle = '#8aa0c8'; ctx.lineWidth = 1; ctx.strokeRect(fx, fy, fw, 12);
    ctx.fillStyle = fr < 0.25 ? '#ff5a5a' : '#ffc94a'; ctx.fillRect(fx + 1, fy + 1, (fw - 2) * fr, 10);
    ctx.textAlign = 'left'; ctx.fillStyle = '#8aa0c8'; ctx.font = '15px system-ui, sans-serif';
    ctx.fillText('yakıt (itki harcar)', fx + fw + 8, fy + 11);

    // alt panel: kural / kontrol (oyun alanının dışında)
    ctx.fillStyle = '#04060e'; ctx.fillRect(0, PY, W, H - PY);
    ctx.textAlign = 'center';
    if (s.status === 'playing' && !s.started) {
      ctx.fillStyle = '#ffe07a'; ctx.font = 'bold 17px system-ui, sans-serif';
      ctx.fillText(touch ? 'Başlamak için sağ yarıya kısa dokun' : 'Başlamak için Boşluk\'a kısa bas', W / 2, PY + 22);
      ctx.fillStyle = '#cfe0ff'; ctx.font = '15px system-ui, sans-serif';
      ctx.fillText('Hızlan → yörüngenin karşı tarafı yükselir; yavaşla → alçalır', W / 2, PY + 44);
      ctx.fillText('Mavi noktalar yolun. Yeşil halkaya değ, ' + C.WIN + ' işaret topla.', W / 2, PY + 64);
      ctx.fillText('Kırmızı sınırı aşma, yıldıza düşme. Yol kırmızıysa tehlike!', W / 2, PY + 84);
    } else if (s.status === 'playing') {
      if (fate) {
        ctx.fillStyle = '#ff7a6a'; ctx.font = 'bold 16px system-ui, sans-serif';
        ctx.fillText(fate === 'kop' ? 'Yol sınırı aşıyor: yavaşla!' : 'Yol yıldıza iniyor: hızlan!', W / 2, PY + 22);
      } else {
        ctx.fillStyle = '#9fb4dc'; ctx.font = '15px system-ui, sans-serif';
        ctx.fillText('Hızlan: karşı taraf yükselir · Yavaşla: alçalır', W / 2, PY + 22);
      }
      if (touch) {
        ctx.strokeStyle = 'rgba(160,180,220,0.35)'; ctx.beginPath(); ctx.moveTo(W / 2, PY + 34); ctx.lineTo(W / 2, H - 6); ctx.stroke();
        ctx.font = 'bold 18px system-ui, sans-serif';
        ctx.fillStyle = s.burn < 0 ? '#5cc8ff' : '#cfe0ff'; ctx.fillText('◀ yavaşla', W / 4, PY + 70);
        ctx.fillStyle = s.burn > 0 ? '#ff9a3c' : '#cfe0ff'; ctx.fillText('hızlan ▶', W * 3 / 4, PY + 70);
        ctx.fillStyle = '#7f8fb0'; ctx.font = '15px system-ui, sans-serif';
        ctx.fillText('(basılı tut)', W / 4, PY + 90); ctx.fillText('(basılı tut)', W * 3 / 4, PY + 90);
      } else {
        ctx.fillStyle = '#cfe0ff'; ctx.font = '15px system-ui, sans-serif';
        ctx.fillText('Boşluk/↑: hızlan · ↓/Shift: yavaşla (basılı tut) · R: yeniden', W / 2, PY + 50);
      }
    }
    if (s.status !== 'playing') {
      var my = cy;
      ctx.fillStyle = 'rgba(5,8,18,0.78)'; ctx.fillRect(0, my - 50, W, 100);
      ctx.textAlign = 'center';
      ctx.fillStyle = s.status === 'won' ? '#6dffb0' : '#ff7a7a'; ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.fillText((s.status === 'won' ? 'Kazandın: ' : '') + s.overReason, W / 2, my - 12);
      ctx.fillStyle = '#e8f0ff'; ctx.font = '16px system-ui, sans-serif';
      ctx.fillText('Skor ' + s.score + ' · ' + (touch ? 'dokun: yeniden' : 'R / Boşluk / tıkla: yeniden'), W / 2, my + 20);
    }
  }
  var api = { draw: draw };
  if (typeof module !== 'undefined') module.exports = api;
  if (typeof window !== 'undefined') window.GameRender = api;
})();
