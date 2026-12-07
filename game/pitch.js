// pitch.js — draws Stadion Padi: striped grass, marked areas, goals with nets.
(function () {
  'use strict';
  var Soccer = window.Soccer;
  var P = Soccer.PITCH;

  function drawStripes(ctx) {
    var stripes = 12;
    var sw = P.w / stripes;
    for (var i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#2f9e44' : '#2a8f3d';
      ctx.fillRect(P.x + i * sw, P.y, sw + 1, P.h);
    }
    // Mow rings around the centre for a lived-in look.
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    ctx.beginPath();
    ctx.arc(P.x + P.w / 2, P.y + P.h / 2, 150, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawLines(ctx) {
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 3;
    ctx.strokeRect(P.x, P.y, P.w, P.h);
    // Halfway line + centre circle + spot.
    ctx.beginPath();
    ctx.moveTo(P.x + P.w / 2, P.y);
    ctx.lineTo(P.x + P.w / 2, P.y + P.h);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(P.x + P.w / 2, P.y + P.h / 2, 88, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(P.x + P.w / 2, P.y + P.h / 2, 5, 0, Math.PI * 2);
    ctx.fill();
    // Penalty boxes, six-yard boxes and penalty spots, both ends.
    var cy = P.y + P.h / 2;
    var boxW = 150, boxH = 330, sixW = 62, sixH = 190;
    [0, 1].forEach(function (side) {
      var bx = side === 0 ? P.x : P.x + P.w - boxW;
      ctx.strokeRect(bx, cy - boxH / 2, boxW, boxH);
      var sx = side === 0 ? P.x : P.x + P.w - sixW;
      ctx.strokeRect(sx, cy - sixH / 2, sixW, sixH);
      // Penalty spot.
      ctx.beginPath();
      ctx.arc(side === 0 ? P.x + 108 : P.x + P.w - 108, cy, 5, 0, Math.PI * 2);
      ctx.fill();
      // Penalty arc.
      ctx.beginPath();
      if (side === 0) ctx.arc(P.x + 108, cy, 78, -0.9, 0.9);
      else ctx.arc(P.x + P.w - 108, cy, 78, Math.PI - 0.9, Math.PI + 0.9);
      ctx.stroke();
      // Corner arcs.
      ctx.beginPath();
      var cornerY = side === 0 ? P.y : P.y + P.h;
      ctx.arc(P.x, cornerY, 22, side === 0 ? 0 : -Math.PI / 2, side === 0 ? Math.PI / 2 : Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(P.x + P.w, cornerY, 22, side === 0 ? Math.PI / 2 : Math.PI, side === 0 ? Math.PI : Math.PI * 1.5);
      ctx.stroke();
    });
  }

  function drawGoal(ctx, side) {
    // side 0 = left goal (away defends), 1 = right goal (home defends).
    var cy = P.y + P.h / 2;
    var mouth = Soccer.GOAL_MOUTH;
    var depth = Soccer.GOAL_DEPTH;
    var gx = side === 0 ? P.x - depth : P.x + P.w;
    // Net: white mesh on a dark frame.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(gx, cy - mouth / 2 - 6, depth, mouth + 12);
    ctx.strokeStyle = 'rgba(120,120,120,0.9)';
    ctx.lineWidth = 1;
    for (var i = 0; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(gx, cy - mouth / 2 + (mouth * i) / 4);
      ctx.lineTo(gx + depth, cy - mouth / 2 + (mouth * i) / 4);
      ctx.stroke();
    }
    for (var j = 0; j <= 3; j++) {
      ctx.beginPath();
      ctx.moveTo(gx + (depth * j) / 3, cy - mouth / 2);
      ctx.lineTo(gx + (depth * j) / 3, cy + mouth / 2);
      ctx.stroke();
    }
    // Posts and crossbar.
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(side === 0 ? P.x - 4 : P.x + P.w, cy - mouth / 2 - 5, 5, mouth + 10);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(side === 0 ? P.x : P.x + P.w, cy - mouth / 2);
    ctx.lineTo(side === 0 ? P.x : P.x + P.w, cy + mouth / 2);
    ctx.stroke();
  }

  Soccer.pitch = {
    draw: function (ctx) {
      drawStripes(ctx);
      drawLines(ctx);
      drawGoal(ctx, 0);
      drawGoal(ctx, 1);
    },
    // Goal mouth centre for a side: 0 = left goal, 1 = right goal.
    goalCenter: function (side) {
      return {
        x: side === 0 ? P.x : P.x + P.w,
        y: P.y + P.h / 2
      };
    },
    clampToPitch: function (x, y, margin) {
      return {
        x: Math.max(P.x + margin, Math.min(P.x + P.w - margin, x)),
        y: Math.max(P.y + margin, Math.min(P.y + P.h - margin, y))
      };
    }
  };
})();
