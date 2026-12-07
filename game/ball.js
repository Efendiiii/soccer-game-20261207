// ball.js — the ball: friction, bouncing off the frame, rising shots (z height),
// a motion trail so it still reads at speed, and goal detection.
(function () {
  'use strict';
  var Soccer = window.Soccer;
  var P = Soccer.PITCH;

  function Ball() {
    this.reset(P.x + P.w / 2, P.y + P.h / 2);
    this.trail = [];
  }

  Ball.prototype.reset = function (x, y) {
    this.x = x;
    this.y = y;
    this.z = 0;      // height above the grass; shots rise
    this.vz = 0;
    this.vx = 0;
    this.vy = 0;
    this.lastTouch = null;   // 'home' | 'away'
    this.trail = [];
  };

  Ball.prototype.kick = function (dx, dy, speed, lift) {
    var len = Math.hypot(dx, dy) || 1;
    this.vx = (dx / len) * speed;
    this.vy = (dy / len) * speed;
    this.vz = lift || 0;
  };

  Ball.prototype.update = function () {
    this.x += this.vx;
    this.y += this.vy;
    this.z += this.vz;
    if (this.z > 0) {
      this.vz -= Soccer.GRAVITY;
      if (this.z <= 0) { this.z = 0; this.vz = 0; Soccer.audio.bounce(); }
    } else if (this.z < 0) {
      this.z = 0;
      this.vz = 0;
    }
    this.vx *= Soccer.BALL_FRICTION;
    this.vy *= Soccer.BALL_FRICTION;
    if (Math.abs(this.vx) < 0.05) this.vx = 0;
    if (Math.abs(this.vy) < 0.05) this.vy = 0;

    // Bounce off the frame, except inside a goal mouth where it may cross.
    var cy = P.y + P.h / 2;
    var mouth = Soccer.GOAL_MOUTH / 2;
    var inMouth = Math.abs(this.y - cy) < mouth - 4;
    if (this.x < P.x + Soccer.BALL_R) {
      if (!inMouth) { this.x = P.x + Soccer.BALL_R; this.vx = Math.abs(this.vx) * 0.55; }
    }
    if (this.x > P.x + P.w - Soccer.BALL_R) {
      if (!inMouth) { this.x = P.x + P.w - Soccer.BALL_R; this.vx = -Math.abs(this.vx) * 0.55; }
    }
    if (this.y < P.y + Soccer.BALL_R) { this.y = P.y + Soccer.BALL_R; this.vy = Math.abs(this.vy) * 0.55; }
    if (this.y > P.y + P.h - Soccer.BALL_R) { this.y = P.y + P.h - Soccer.BALL_R; this.vy = -Math.abs(this.vy) * 0.55; }

    // Trail for the motion read.
    this.trail.push({ x: this.x, y: this.y - this.z });
    if (this.trail.length > 10) this.trail.shift();
  };

  // Returns 'home' when the home team scored, 'away' when the away team scored, else null.
  Ball.prototype.checkGoal = function () {
    var cy = P.y + P.h / 2;
    var mouth = Soccer.GOAL_MOUTH / 2;
    if (Math.abs(this.y - cy) > mouth - 2) return null;
    if (this.x < P.x - 4) return 'away';   // ball crossed the left line: away scored
    if (this.x > P.x + P.w + 4) return 'home';
    return null;
  };

  Ball.prototype.speed = function () { return Math.hypot(this.vx, this.vy); };

  Ball.prototype.draw = function (ctx) {
    var drawY = this.y - this.z;
    // Shadow on the grass stays put while the ball rises.
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(this.x, this.y + 4, 10 - Math.min(4, this.z * 0.08), 4, 0, 0, Math.PI * 2);
    ctx.fill();
    // Motion trail.
    for (var i = 0; i < this.trail.length; i++) {
      var t = this.trail[i];
      ctx.fillStyle = 'rgba(255,255,255,' + (0.05 + 0.22 * (i / this.trail.length)) + ')';
      ctx.beginPath();
      ctx.arc(t.x, t.y, 3 + 5 * (i / this.trail.length), 0, Math.PI * 2);
      ctx.fill();
    }
    // The ball: white with black patches, outlined so it reads at speed.
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(this.x, drawY, Soccer.BALL_R, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#111111';
    ctx.beginPath();
    ctx.arc(this.x - 2, drawY - 2, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(this.x + 4, drawY + 3, 2, 0, Math.PI * 2);
    ctx.fill();
  };

  Soccer.makeBall = function () { return new Ball(); };
})();
