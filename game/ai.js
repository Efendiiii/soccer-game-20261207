// ai.js — the away team and the home team's off-ball runners: a chaser presses
// the ball carrier, the goalkeeper guards his line, the rest hold shape and
// make support runs. Simple, readable, and it keeps the match alive.
(function () {
  'use strict';
  var Soccer = window.Soccer;
  var P = Soccer.PITCH;

  function nearestTo(players, x, y) {
    var best = null, bestD = Infinity;
    for (var i = 0; i < players.length; i++) {
      var d = players[i].distanceTo(x, y);
      if (d < bestD) { bestD = d; best = players[i]; }
    }
    return best;
  }

  function goalieSpot(player, ball) {
    var goal = Soccer.pitch.goalCenter(player.team === 'home' ? 0 : 1);
    var offset = player.team === 'home' ? 34 : -34;
    // Shuffle along the line with the ball's height, a few steps out.
    var y = goal.y + (ball.y - goal.y) * 0.28;
    return { x: goal.x + offset, y: y };
  }

  Soccer.ai = {
    nearestTo: nearestTo,

    // One frame of AI for a single player.
    step: function (player, own, foes, ball, state) {
      if (player.kickCooldown > 0) player.kickCooldown--;
      var homeSpot = player.homeSpot();
      var goal = Soccer.pitch.goalCenter(player.team === 'home' ? 1 : 0);

      if (player.role === 'GK') {
        var spot = goalieSpot(player, ball);
        if (ball.x !== undefined && player.distanceTo(ball.x, ball.y) < 90 && ball.speed() < 6) {
          // Smother a loose ball close to goal.
          player.moveToward(ball.x, ball.y, Soccer.WALK_SPEED + 0.7);
        } else {
          player.moveToward(spot.x, spot.y, Soccer.WALK_SPEED * 0.8);
        }
        return;
      }

      var isChaser = nearestTo(own, ball.x, ball.y) === player;
      var ownHasBall = own.some(function (p) { return p.hasBall; });
      var ballLoose = ball.speed() > 0.5 && !ownHasBall && !foes.some(function (p) { return p.hasBall; });

      if (isChaser && (ballLoose || foes.some(function (p) { return p.hasBall; }))) {
        // Press: chase the ball, sprint when it is far.
        var dist = player.distanceTo(ball.x, ball.y);
        var sprint = dist > 200 && player.stamina > 20;
        if (sprint) player.stamina = Math.max(0, player.stamina - Soccer.STAMINA_DRAIN);
        else player.stamina = Math.min(Soccer.STAMINA_MAX, player.stamina + Soccer.STAMINA_REGEN);
        player.moveToward(ball.x, ball.y, sprint ? Soccer.SPRINT_SPEED : Soccer.WALK_SPEED + 0.4);
        return;
      }

      if (ownHasBall) {
        // Support run: push up the pitch, spread wide.
        var laneY = homeSpot.y + (player.index % 2 === 0 ? -70 : 70);
        var pushX = player.team === 'home'
          ? Math.min(homeSpot.x + 130, P.x + P.w - 60)
          : Math.max(homeSpot.x - 130, P.x + 60);
        player.moveToward(pushX, laneY, Soccer.WALK_SPEED * 0.75);
        return;
      }

      // Hold shape, drifting toward the ball's half.
      var drift = (ball.x - (P.x + P.w / 2)) * 0.18;
      player.moveToward(homeSpot.x + drift, homeSpot.y, Soccer.WALK_SPEED * 0.7);
    },

    // The AI team's decision when one of its players wins the ball.
    decideWithBall: function (player, own, ball) {
      var goal = Soccer.pitch.goalCenter(player.team === 'home' ? 1 : 0);
      var distGoal = player.distanceTo(goal.x, goal.y);
      if (distGoal < 300 && player.kickCooldown <= 0) {
        Soccer.shootBall(player, ball);
        return 'shoot';
      }
      if (player.kickCooldown <= 0 && Math.random() < 0.5) {
        if (Soccer.passBall(own, player, ball)) return 'pass';
      }
      // Otherwise dribble toward goal.
      player.moveToward(goal.x, goal.y, Soccer.WALK_SPEED + 0.3);
      return 'dribble';
    }
  };
})();
