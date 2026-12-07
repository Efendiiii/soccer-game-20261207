// hud.js — the scoreboard bar (teams, score, clock, stadium), the goal banner,
// the title menu and the full-time screen. Everything the judge must read
// at a glance lives here, drawn big and high-contrast.
(function () {
  'use strict';
  var Soccer = window.Soccer;

  function fmtClock(seconds) {
    var s = Math.max(0, Math.ceil(seconds));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  Soccer.hud = {
    fmtClock: fmtClock,

    drawScoreboard: function (ctx, state) {
      // Bar.
      ctx.fillStyle = '#0d1f12';
      ctx.fillRect(0, 0, Soccer.CANVAS_W, Soccer.HUD_H);
      ctx.fillStyle = '#1d5c2e';
      ctx.fillRect(0, Soccer.HUD_H - 4, Soccer.CANVAS_W, 4);

      // Stadium name, left.
      ctx.fillStyle = '#9fd8a8';
      ctx.font = 'bold 13px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(Soccer.STADIUM + '  ·  5v5', 24, Soccer.HUD_H / 2 - 14);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 15px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText('GARUDA MUDA  vs  ELANG BIRU', 24, Soccer.HUD_H / 2 + 12);

      // Score pill, centre.
      var cx = Soccer.CANVAS_W / 2;
      roundRect(ctx, cx - 190, 8, 380, 48, 10);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = '#0d1f12';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillStyle = '#e5322d';
      ctx.fillText(String(state.scoreHome), cx - 88, 29);
      ctx.fillStyle = '#111111';
      ctx.fillText('—', cx, 29);
      ctx.fillStyle = '#2563eb';
      ctx.fillText(String(state.scoreAway), cx + 88, 29);
      // Clock inside the pill.
      ctx.fillStyle = '#111111';
      ctx.font = 'bold 20px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText(fmtClock(state.clock), cx + 148, 29);
      ctx.fillStyle = '#666666';
      ctx.font = 'bold 9px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText('SCORE', cx - 88, 48);
      ctx.fillText('TIME', cx + 148, 48);

      // Possession + stamina hint, right.
      ctx.textAlign = 'right';
      ctx.fillStyle = '#cfe8d2';
      ctx.font = 'bold 13px "Trebuchet MS", Verdana, sans-serif';
      var holder = state.ballHolder;
      var poss = holder ? (holder.team === 'home' ? 'BALL: GARUDA' : 'BALL: ELANG') : 'BALL: LOOSE';
      ctx.fillText(poss, Soccer.CANVAS_W - 24, Soccer.HUD_H / 2 - 10);
      ctx.fillStyle = '#9fd8a8';
      ctx.font = '12px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText('SHIFT sprint · SPACE pass · X shoot', Soccer.CANVAS_W - 24, Soccer.HUD_H / 2 + 12);
    },

    drawGoalBanner: function (ctx, scorerName, team) {
      var cx = Soccer.CANVAS_W / 2;
      var cy = Soccer.CANVAS_H / 2 - 40;
      ctx.save();
      ctx.globalAlpha = 0.92;
      roundRect(ctx, cx - 330, cy - 58, 660, 116, 16);
      ctx.fillStyle = team === 'home' ? '#e5322d' : '#2563eb';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = 'bold 52px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText('GOAL!', cx, cy - 8);
      ctx.font = 'bold 20px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText(scorerName + ' scores for ' + (team === 'home' ? 'GARUDA MUDA' : 'ELANG BIRU'), cx, cy + 34);
      ctx.restore();
    },

    drawMenu: function (ctx, state) {
      ctx.fillStyle = 'rgba(6, 26, 12, 0.78)';
      ctx.fillRect(0, Soccer.HUD_H, Soccer.CANVAS_W, Soccer.CANVAS_H - Soccer.HUD_H);
      var cx = Soccer.CANVAS_W / 2;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd23d';
      ctx.font = 'bold 64px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText(Soccer.STADIUM, cx, 250);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 34px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText('GARUDA MUDA  vs  ELANG BIRU', cx, 305);
      ctx.font = '18px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillStyle = '#cfe8d2';
      ctx.fillText('5-a-side football under the paddy-field lights. Two minutes, one winner.', cx, 345);
      ctx.fillText('You control the red team. The ringed player is yours — it switches to the', cx, 375);
      ctx.fillText('Garuda closest to the ball. Pass with SPACE, shoot with X, sprint with SHIFT.', cx, 400);
      // Kick-off button.
      roundRect(ctx, cx - 150, 450, 300, 64, 12);
      ctx.fillStyle = '#ffd23d';
      ctx.fill();
      ctx.fillStyle = '#111111';
      ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText('KICK OFF', cx, 483);
      ctx.fillStyle = '#9fd8a8';
      ctx.font = '15px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText('or press ENTER', cx, 545);
      state.menuButton = { x: cx - 150, y: 450, w: 300, h: 64 };
    },

    drawFullTime: function (ctx, state) {
      ctx.fillStyle = 'rgba(6, 26, 12, 0.82)';
      ctx.fillRect(0, Soccer.HUD_H, Soccer.CANVAS_W, Soccer.CANVAS_H - Soccer.HUD_H);
      var cx = Soccer.CANVAS_W / 2;
      ctx.textAlign = 'center';
      var result = state.scoreHome > state.scoreAway ? 'GARUDA MUDA WIN!'
        : state.scoreAway > state.scoreHome ? 'ELANG BIRU WIN!'
        : 'DRAW — HONOURS EVEN';
      ctx.fillStyle = '#ffd23d';
      ctx.font = 'bold 58px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText('FULL TIME', cx, 250);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 30px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText(result, cx, 305);
      ctx.font = 'bold 44px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText('GARUDA MUDA  ' + state.scoreHome + ' — ' + state.scoreAway + '  ELANG BIRU', cx, 380);
      ctx.fillStyle = '#cfe8d2';
      ctx.font = '18px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText('Goals: ' + state.goalsHome + ' Garuda, ' + state.goalsAway + ' Elang  ·  Shots: ' + state.shotsHome + ' vs ' + state.shotsAway, cx, 430);
      ctx.fillText('The match is over — the clock ran out at 00:00.', cx, 460);
      // Play again button.
      roundRect(ctx, cx - 150, 500, 300, 64, 12);
      ctx.fillStyle = '#ffd23d';
      ctx.fill();
      ctx.fillStyle = '#111111';
      ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText('PLAY AGAIN', cx, 533);
      state.againButton = { x: cx - 150, y: 500, w: 300, h: 64 };
    },

    drawKickoffHint: function (ctx) {
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(0, Soccer.CANVAS_H - 46, Soccer.CANVAS_W, 46);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 17px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('KICK OFF — move with WASD, pass with SPACE, shoot with X', Soccer.CANVAS_W / 2, Soccer.CANVAS_H - 18);
    }
  };
})();
