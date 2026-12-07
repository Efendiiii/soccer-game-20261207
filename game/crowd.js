// crowd.js — the stands around the pitch: thousands of tiny fans who wave,
// and on a goal they leap, flash their colours and throw confetti.
(function () {
  'use strict';
  var Soccer = window.Soccer;
  var P = Soccer.PITCH;

  var FANS = [];
  var CONFETTI = [];
  var cheer = 0;        // 0..1, decays after a goal
  var cheerTeam = null; // 'home' | 'away' | null

  function seededRandom(seed) {
    var s = seed;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function buildFans() {
    var rnd = seededRandom(20261207);
    var palette = ['#ff5a5a', '#ffd23d', '#5ab4ff', '#7CFC00', '#ff9ff3', '#ffffff', '#ffa94d'];
    // Top and bottom stands.
    for (var i = 0; i < 520; i++) {
      var top = i % 2 === 0;
      FANS.push({
        x: P.x + rnd() * P.w,
        y: top ? 8 + rnd() * 52 : P.y + P.h + 8 + rnd() * 26,
        color: palette[Math.floor(rnd() * palette.length)],
        phase: rnd() * Math.PI * 2,
        speed: 0.6 + rnd() * 1.4
      });
    }
    // Side stands.
    for (var j = 0; j < 160; j++) {
      var left = j % 2 === 0;
      FANS.push({
        x: left ? 4 + rnd() * 22 : P.x + P.w + 6 + rnd() * 22,
        y: P.y + rnd() * P.h,
        color: palette[Math.floor(rnd() * palette.length)],
        phase: rnd() * Math.PI * 2,
        speed: 0.6 + rnd() * 1.4
      });
    }
  }
  buildFans();

  Soccer.crowd = {
    cheerLevel: function () { return cheer; },
    startCheer: function (team) {
      cheer = 1;
      cheerTeam = team;
      var goal = Soccer.pitch.goalCenter(team === 'home' ? 1 : 0);
      for (var i = 0; i < 140; i++) {
        CONFETTI.push({
          x: goal.x + (Math.random() * 240 - 120),
          y: goal.y + (Math.random() * 120 - 60),
          vx: Math.random() * 3 - 1.5,
          vy: Math.random() * 2 + 1,
          color: ['#ffd23d', '#ff5a5a', '#ffffff', '#5ab4ff'][i % 4],
          life: 90 + Math.random() * 60
        });
      }
    },
    update: function () {
      if (cheer > 0) cheer = Math.max(0, cheer - 0.006);
      for (var i = CONFETTI.length - 1; i >= 0; i--) {
        var c = CONFETTI[i];
        c.x += c.vx; c.y += c.vy; c.vy += 0.05; c.life--;
        if (c.life <= 0) CONFETTI.splice(i, 1);
      }
    },
    draw: function (ctx, t) {
      // Stands: dark green terraces.
      ctx.fillStyle = '#123f1e';
      ctx.fillRect(0, 0, Soccer.CANVAS_W, P.y - 6);
      ctx.fillRect(0, P.y + P.h + 6, Soccer.CANVAS_W, Soccer.CANVAS_H - P.y - P.h - 6);
      ctx.fillRect(0, P.y, P.x - 6, P.h);
      ctx.fillRect(P.x + P.w + 6, P.y, Soccer.CANVAS_W - P.x - P.w - 6, P.h);
      // Fans wave; on a goal they jump.
      for (var i = 0; i < FANS.length; i++) {
        var f = FANS[i];
        var jump = cheer > 0.25 ? Math.abs(Math.sin(t * 0.25 + f.phase)) * 7 * cheer : 0;
        var wave = Math.sin(t * 0.06 * f.speed + f.phase) * 1.5;
        ctx.fillStyle = f.color;
        ctx.fillRect(f.x + wave, f.y - jump, 4, 5);
      }
      // Confetti rain after a goal.
      for (var j = 0; j < CONFETTI.length; j++) {
        var c = CONFETTI[j];
        ctx.fillStyle = c.color;
        ctx.fillRect(c.x, c.y, 5, 3);
      }
    }
  };
})();
