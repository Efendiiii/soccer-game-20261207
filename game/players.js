// players.js — the footballers: formation spots, movement, stamina, passing,
// shooting, and drawing readable kits with numbers and stamina bars.
(function () {
  'use strict';
  var Soccer = window.Soccer;
  var P = Soccer.PITCH;

  // Formation spots as fractions of the pitch, from each team's own left.
  // [goalkeeper, defender, defender, midfielder, striker]
  var SPOTS = [
    { x: 0.05, y: 0.50, role: 'GK' },
    { x: 0.24, y: 0.26, role: 'DF' },
    { x: 0.24, y: 0.74, role: 'DF' },
    { x: 0.52, y: 0.50, role: 'MF' },
    { x: 0.76, y: 0.50, role: 'FW' }
  ];
  var NAMES = [
    ['Bima', 'Raka', 'Dimas', 'Fajar', 'Agus'],
    ['Sena', 'Tegar', 'Yoga', 'Rian', 'Dika']
  ];

  function Player(team, index) {
    this.team = team;            // 'home' | 'away'
    this.index = index;
    this.number = index + 1;
    this.name = NAMES[team === 'home' ? 0 : 1][index];
    this.role = SPOTS[index].role;
    this.x = 0; this.y = 0;
    this.vx = 0; this.vy = 0;
    this.faceX = team === 'home' ? 1 : -1;
    this.faceY = 0;
    this.stamina = Soccer.STAMINA_MAX;
    this.hasBall = false;
    this.kickCooldown = 0;
    this.controlled = false;     // the human's current player
  }

  Player.prototype.homeSpot = function () {
    var s = SPOTS[this.index];
    var fx = this.team === 'home' ? s.x : 1 - s.x;
    return { x: P.x + P.w * fx, y: P.y + P.h * s.y };
  };

  Player.prototype.placeAtKickoff = function (kickingOff) {
    var spot = this.homeSpot();
    if (kickingOff && this.index === 4) { // striker takes the kickoff
      this.x = P.x + P.w / 2 + (this.team === 'home' ? -22 : 22);
      this.y = P.y + P.h / 2;
    } else {
      this.x = spot.x;
      this.y = spot.y;
    }
    this.vx = 0; this.vy = 0;
    this.stamina = Soccer.STAMINA_MAX;
    this.hasBall = false;
    this.kickCooldown = 0;
  };

  Player.prototype.moveToward = function (tx, ty, speed) {
    var dx = tx - this.x, dy = ty - this.y;
    var d = Math.hypot(dx, dy);
    if (d < 2) return;
    var sp = Math.min(speed, d);
    this.vx = (dx / d) * sp;
    this.vy = (dy / d) * sp;
    this.x += this.vx;
    this.y += this.vy;
    this.faceX = dx / d;
    this.faceY = dy / d;
    var c = Soccer.pitch.clampToPitch(this.x, this.y, Soccer.PLAYER_R + 2);
    this.x = c.x; this.y = c.y;
  };

  Player.prototype.applyMove = function (mx, my, sprinting) {
    var wantSprint = sprinting && this.stamina > 5 && (mx !== 0 || my !== 0);
    var speed = wantSprint ? Soccer.SPRINT_SPEED : Soccer.WALK_SPEED;
    if (wantSprint) this.stamina = Math.max(0, this.stamina - Soccer.STAMINA_DRAIN);
    else this.stamina = Math.min(Soccer.STAMINA_MAX, this.stamina + Soccer.STAMINA_REGEN);
    if (mx !== 0 || my !== 0) {
      this.faceX = mx; this.faceY = my;
    }
    this.x += mx * speed;
    this.y += my * speed;
    var c = Soccer.pitch.clampToPitch(this.x, this.y, Soccer.PLAYER_R + 2);
    this.x = c.x; this.y = c.y;
  };

  Player.prototype.distanceTo = function (x, y) { return Math.hypot(this.x - x, this.y - y); };

  Player.prototype.draw = function (ctx) {
    var team = this.team === 'home' ? Soccer.HOME : Soccer.AWAY;
    // Selection ring under the human's player.
    if (this.controlled) {
      ctx.strokeStyle = '#ffe14d';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.x, this.y, Soccer.PLAYER_R + 6, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(this.x, this.y + Soccer.PLAYER_R - 3, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Kit disc with trim ring and number.
    ctx.fillStyle = team.kit;
    ctx.strokeStyle = team.trim;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(this.x, this.y, Soccer.PLAYER_R, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Facing tick.
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x + this.faceX * (Soccer.PLAYER_R + 5), this.y + this.faceY * (Soccer.PLAYER_R + 5));
    ctx.stroke();
    // Number + name.
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(this.number), this.x, this.y + 0.5);
    ctx.font = 'bold 11px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.fillText(this.name, this.x, this.y - Soccer.PLAYER_R - 10);
    // Stamina bar under the player.
    var bw = 34;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(this.x - bw / 2, this.y + Soccer.PLAYER_R + 4, bw, 5);
    ctx.fillStyle = this.stamina > 35 ? '#7CFC00' : '#ffcf3d';
    ctx.fillRect(this.x - bw / 2, this.y + Soccer.PLAYER_R + 4, bw * (this.stamina / Soccer.STAMINA_MAX), 5);
  };

  Soccer.makeTeam = function (team) {
    var players = [];
    for (var i = 0; i < Soccer.TEAM_SIZE; i++) players.push(new Player(team, i));
    return players;
  };

  // Pass: the ball carrier picks the best teammate ahead of him and feeds it.
  Soccer.passBall = function (players, carrier, ball) {
    var best = null, bestScore = -1;
    for (var i = 0; i < players.length; i++) {
      var p = players[i];
      if (p === carrier) continue;
      var dx = p.x - carrier.x, dy = p.y - carrier.y;
      var d = Math.hypot(dx, dy);
      if (d < 40 || d > 520) continue;
      var ahead = (dx * carrier.faceX + dy * carrier.faceY) / d; // 1 = straight ahead
      var score = ahead * 2 + (1 - d / 520);
      if (score > bestScore) { bestScore = score; best = p; }
    }
    if (!best) return false;
    ball.kick(best.x - carrier.x, best.y - carrier.y, Soccer.PASS_SPEED, 1.5);
    ball.lastTouch = carrier.team;
    carrier.hasBall = false;
    carrier.kickCooldown = 12;
    Soccer.audio.pass();
    return true;
  };

  // Shoot: aim at the opponent's goal mouth, with lift so the shot rises.
  Soccer.shootBall = function (carrier, ball) {
    var goalSide = carrier.team === 'home' ? 1 : 0;
    var goal = Soccer.pitch.goalCenter(goalSide);
    var aimY = goal.y + (Math.random() * 60 - 30);
    ball.kick(goal.x - carrier.x, aimY - carrier.y, Soccer.SHOT_SPEED, 4.5);
    ball.lastTouch = carrier.team;
    carrier.hasBall = false;
    carrier.kickCooldown = 16;
    Soccer.audio.kick(true);
  };
})();
