// Yercekimi Tuneli - sadece cizim, state degistirmez

(function () {
  var VIEW_W = 480;
  var VIEW_H = 270;
  var WALL_T = 10;
  var BALL_R = 8;
  var BALL_X = 90;
  var OBSTACLE_W = 22;

  function wrap(ctx, text, x, y, maxW, lh) {
    var words = text.split(' '), line = '', n = 0, i, t;
    for (i = 0; i < words.length; i++) {
      t = line ? line + ' ' + words[i] : words[i];
      if (line && ctx.measureText(t).width > maxW) { ctx.fillText(line, x, y + n * lh); n++; line = words[i]; } else line = t;
    }
    if (line) { ctx.fillText(line, x, y + n * lh); n++; }
    return n;
  }

  // Dunya: tunel soldan saga akar (x ileri, y asagi). Dikey telefonda ayni dunya 90 derece dondurulur:
  // kure yukari ilerler, yercekimi sola / saga ceker.
  function drawWorld(ctx, state) {
    ctx.fillStyle = '#0b1220';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    ctx.fillStyle = state.gravityDir > 0 ? '#1a2b4a' : '#3a1a2b';
    ctx.fillRect(0, 0, VIEW_W, WALL_T);
    ctx.fillRect(0, VIEW_H - WALL_T, VIEW_W, WALL_T);
    // yercekiminin cektigi duvar parlak: kure oraya duser
    ctx.fillStyle = state.gravityDir > 0 ? '#4fc3f7' : '#f76d8e';
    ctx.fillRect(0, state.gravityDir > 0 ? VIEW_H - 3 : 0, VIEW_W, 3);

    ctx.fillStyle = '#f0a500';
    for (var i = 0; i < state.obstacles.length; i++) {
      var o = state.obstacles[i];
      var sx = o.x - state.worldX + BALL_X;
      if (sx < -OBSTACLE_W || sx > VIEW_W + OBSTACLE_W) continue;
      var top = o.gapY - o.gapH / 2;
      var bottom = o.gapY + o.gapH / 2;
      ctx.fillRect(sx - OBSTACLE_W / 2, WALL_T, OBSTACLE_W, top - WALL_T);
      ctx.fillRect(sx - OBSTACLE_W / 2, bottom, OBSTACLE_W, VIEW_H - WALL_T - bottom);
    }

    var col = state.gravityDir > 0 ? '#4fc3f7' : '#f76d8e';
    ctx.beginPath();
    ctx.fillStyle = col;
    ctx.arc(BALL_X, state.y, BALL_R, 0, Math.PI * 2);
    ctx.fill();
    // yercekimi yonu oku
    var g = state.gravityDir, ay = state.y + g * (BALL_R + 5);
    ctx.beginPath();
    ctx.moveTo(BALL_X - 5, ay);
    ctx.lineTo(BALL_X + 5, ay);
    ctx.lineTo(BALL_X, ay + g * 7);
    ctx.closePath();
    ctx.fill();
  }

  function draw(ctx, state, view) {
    view = view || {};
    var scale = view.scale ? view.scale : 1;
    var portrait = !!view.portrait, touch = !!view.touch;
    var SW = portrait ? VIEW_H : VIEW_W, SH = portrait ? VIEW_W : VIEW_H;
    ctx.save();
    ctx.scale(scale, scale);

    ctx.save();
    if (portrait) { ctx.translate(0, VIEW_W); ctx.rotate(-Math.PI / 2); }
    drawWorld(ctx, state);
    ctx.restore();

    ctx.fillStyle = '#e8ecf1';
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Mesafe: ' + state.score, portrait ? 16 : 10, portrait ? 22 : 26);
    ctx.textAlign = 'right';
    ctx.fillText('Rekor: ' + state.best, SW - (portrait ? 16 : 10), portrait ? 22 : 26);

    var flipText = touch ? 'Dokun: yerçekimini ters çevir' : 'Boşluk / ↑: yerçekimini ters çevir';
    if (state.status === 'playing' && state.score < 40) {
      ctx.textAlign = 'center';
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillStyle = '#c8d3e6';
      ctx.fillText(flipText, SW / 2, portrait ? SH - 18 : SH - 18);
    }

    if (state.status === 'ready') {
      ctx.fillStyle = 'rgba(0,0,0,0.72)';
      ctx.fillRect(0, 0, SW, SH);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      var y = portrait ? 120 : 62, lh = portrait ? 19 : 18, mw = SW - 36;
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.fillText('Yerçekimi Tüneli', SW / 2, y);
      y += portrait ? 38 : 30;
      ctx.font = '14px system-ui, sans-serif';
      var lines = [
        flipText + '.',
        'Kenar duvarlara değmek serbest: küre orada kayar.',
        'Turuncu engellere çarpma, aradaki boşluktan geç.'
      ];
      for (var k = 0; k < lines.length; k++) y += lh * wrap(ctx, lines[k], SW / 2, y, mw, lh) + (portrait ? 8 : 4);
      ctx.font = 'bold 16px system-ui, sans-serif';
      ctx.fillStyle = '#ffd24a';
      ctx.fillText(touch ? 'Başlamak için dokun' : 'Başlamak için Boşluk / tık', SW / 2, y + (portrait ? 30 : 14));
    }

    if (state.status === 'over') {
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(0, 0, SW, SH);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.fillText('Kaybettin', SW / 2, SH / 2 - 26);
      ctx.font = '14px system-ui, sans-serif';
      ctx.fillText(state.overReason, SW / 2, SH / 2 - 4);
      ctx.fillText('Mesafe: ' + state.score + '  Rekor: ' + state.best, SW / 2, SH / 2 + 18);
      ctx.font = '13px system-ui, sans-serif';
      ctx.fillStyle = '#c8d3e6';
      ctx.fillText(touch ? 'Yeniden başlamak için dokun' : 'Yeniden başlamak için R / Boşluk / tık', SW / 2, SH / 2 + 42);
    }

    ctx.restore();
  }

  if (typeof module !== 'undefined') {
    module.exports = { draw: draw };
  }
  if (typeof window !== 'undefined') {
    window.GameRender = { draw: draw };
  }
})();
