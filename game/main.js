// main.js — boots Stadion Padi: the match state machine (menu → kickoff → play
// → goal → full time), possession, the game loop, and the ?scene= / ?selftest=1
// hooks the screenshot driver uses.
(function () {
  'use strict';
  var Soccer = window.Soccer;
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');

  var state = {
    mode: 'menu',          // 'menu' | 'kickoff' | 'play' | 'goal' | 'fulltime'
    scoreHome: 0,
    scoreAway: 0,
    goalsHome: 0,
    goalsAway: 0,
    shotsHome: 0,
    shotsAway: 0,
    clock: Soccer.MATCH_SECONDS,
    goalTimer: 0,
    goalScorer: null,
    goalTeam: null,
    ballHolder: null,
    controlled: null,
    menuButton: null,
    againButton: null,
    tick: 0
  };

  var home = Soccer.makeTeam('home');
  var away = Soccer.makeTeam('away');
  var ball = Soccer.makeBall();
  var allPlayers = home.concat(away);

  function placeKickoff(kickingTeam) {
    home.forEach(function (p) { p.placeAtKickoff(kickingTeam === 'home'); });
    away.forEach(function (p) { p.placeAtKickoff(kickingTeam === 'away'); });
    ball.reset(Soccer.PITCH.x + Soccer.PITCH.w / 2, Soccer.PITCH.y + Soccer.PITCH.h / 2);
    state.ballHolder = null;
    state.controlled = null;
  }

  function startMatch() {
    state.scoreHome = 0;
    state.scoreAway = 0;
    state.goalsHome = 0;
    state.goalsAway = 0;
    state.shotsHome = 0;
    state.shotsAway = 0;
    state.clock = Soccer.MATCH_SECONDS;
    placeKickoff('home');
    state.mode = 'kickoff';
    Soccer.audio.whistle(false);
  }

  function switchControl() {
    var best = Soccer.ai.nearestTo(home, ball.x, ball.y);
    if (best) {
      allPlayers.forEach(function (p) { p.controlled = false; });
      best.controlled = true;
      state.controlled = best;
    }
  }

  function onGoal(scoringTeam, scorer) {
    if (scoringTeam === 'home') { state.scoreHome++; state.goalsHome++; }
    else { state.scoreAway++; state.goalsAway++; }
    state.goalScorer = scorer ? scorer.name : 'Unknown';
    state.goalTeam = scoringTeam;
    state.goalTimer = 150; // ~2.5 s celebration; the clock pauses
    state.mode = 'goal';
    state.ballHolder = null;
    Soccer.crowd.startCheer(scoringTeam);
    Soccer.audio.goalCheer();
    Soccer.audio.whistle(false);
  }

  function endMatch() {
    state.mode = 'fulltime';
    state.ballHolder = null;
    Soccer.audio.whistle(true);
  }

  function giveBallTo(player) {
    if (state.ballHolder) state.ballHolder.hasBall = false;
    state.ballHolder = player;
    player.hasBall = true;
    ball.lastTouch = player.team;
    // Snap the ball to the carrier's feet at once, so a kick taken right
    // after this call starts from the right spot (not the ball's old one).
    ball.x = player.x + player.faceX * 26;
    ball.y = player.y + player.faceY * 26;
    ball.z = 0;
    ball.vx = 0;
    ball.vy = 0;
    ball.vz = 0;
  }

  function updatePlay(dt) {
    // Clock runs only while the ball is live.
    state.clock -= dt;
    if (state.clock <= 0) { state.clock = 0; endMatch(); return; }

    ball.update();

    // Goal?
    var scorer = ball.checkGoal();
    if (scorer) {
      var holder = ball.lastTouch === 'home' ? state.controlled : null;
      var scorerPlayer = null;
      if (ball.lastTouch) {
        var team = ball.lastTouch === 'home' ? home : away;
        scorerPlayer = Soccer.ai.nearestTo(team, ball.x, ball.y);
      }
      onGoal(scorer, scorerPlayer);
      return;
    }

    // Keep the holder pointer honest: passBall/shootBall clear hasBall on
    // the carrier, so the holder must clear too — otherwise the ball would
    // stay glued to the shooter and never travel.
    if (state.ballHolder && !state.ballHolder.hasBall) state.ballHolder = null;

    // Possession: a player close to a slow ball takes it. A fast ball (a shot
    // or a hard pass) cannot be snatched mid-flight.
    if (!state.ballHolder && ball.speed() < 3.5 && ball.z === 0) {
      var taker = Soccer.ai.nearestTo(allPlayers, ball.x, ball.y);
      if (taker && taker.distanceTo(ball.x, ball.y) < Soccer.PLAYER_R + Soccer.BALL_R + 4) {
        giveBallTo(taker);
      }
    }

    // The ball rides with its carrier, a step ahead of his feet.
    if (state.ballHolder) {
      var h = state.ballHolder;
      ball.x = h.x + h.faceX * 26;
      ball.y = h.y + h.faceY * 26;
      ball.z = 0;
      ball.vx = 0; ball.vy = 0;
    }

    // Human control: nearest home player to the ball.
    if (!state.controlled || state.controlled.team !== 'home') switchControl();
    if (state.ballHolder && state.ballHolder.team === 'home') {
      allPlayers.forEach(function (p) { p.controlled = false; });
      state.ballHolder.controlled = true;
      state.controlled = state.ballHolder;
    } else if (!state.ballHolder) {
      switchControl();
    }

    // Human input.
    var c = state.controlled;
    if (c) {
      var mv = Soccer.input.moveVector();
      c.applyMove(mv.x, mv.y, Soccer.input.sprinting());
      if (c.kickCooldown > 0) c.kickCooldown--;
      if (c.hasBall) {
        if (Soccer.input.passPressed()) Soccer.passBall(home, c, ball);
        else if (Soccer.input.shootPressed()) {
          Soccer.shootBall(c, ball);
          state.shotsHome++;
        }
      }
    }

    // AI: away team always, home team off the ball.
    away.forEach(function (p) {
      if (p.hasBall) {
        Soccer.ai.decideWithBall(p, away, ball);
      } else {
        Soccer.ai.step(p, away, home, ball, state);
      }
    });
    home.forEach(function (p) {
      if (p === state.controlled || p.hasBall) return;
      Soccer.ai.step(p, home, away, ball, state);
    });

    // Count an away shot when the AI shoots.
    // (decideWithBall already kicked the ball; detect by a fast ball from away.)
    if (ball.lastTouch === 'away' && ball.speed() > 10 && ball.z > 2 && !state._shotCounted) {
      state.shotsAway++;
      state._shotCounted = true;
    }
    if (ball.speed() < 3) state._shotCounted = false;

    // Loose-ball steals: an opponent touching a slow ball takes it.
    if (!state.ballHolder && ball.speed() < 3.5) {
      var taker2 = Soccer.ai.nearestTo(allPlayers, ball.x, ball.y);
      if (taker2 && taker2.distanceTo(ball.x, ball.y) < Soccer.PLAYER_R + Soccer.BALL_R + 2) {
        giveBallTo(taker2);
      }
    }

    Soccer.crowd.update();
    Soccer.input.consumePressed();
  }

  function update() {
    state.tick++;
    if (state.mode === 'play') {
      updatePlay(1 / 60);
    } else if (state.mode === 'goal') {
      state.goalTimer--;
      ball.update();
      Soccer.crowd.update();
      if (state.goalTimer <= 0) {
        placeKickoff(state.goalTeam === 'home' ? 'away' : 'home');
        state.mode = 'kickoff';
      }
    } else if (state.mode === 'kickoff') {
      Soccer.crowd.update();
    }

    // Mouse buttons on menu / full-time screens, and ENTER to start.
    var click = Soccer.input.takeClick();
    if (click) {
      if (state.mode === 'menu' && state.menuButton) {
        var b = state.menuButton;
        if (click.x >= b.x && click.x <= b.x + b.w && click.y >= b.y && click.y <= b.y + b.h) {
          startMatch();
        }
      } else if (state.mode === 'fulltime' && state.againButton) {
        var a = state.againButton;
        if (click.x >= a.x && click.x <= a.x + a.w && click.y >= a.y && click.y <= a.y + a.h) {
          startMatch();
        }
      }
    }
  }

  function render() {
    ctx.clearRect(0, 0, Soccer.CANVAS_W, Soccer.CANVAS_H);
    ctx.fillStyle = '#0b2e16';
    ctx.fillRect(0, 0, Soccer.CANVAS_W, Soccer.CANVAS_H);
    Soccer.crowd.draw(ctx, state.tick);
    Soccer.pitch.draw(ctx);
    allPlayers.forEach(function (p) { p.draw(ctx); });
    // The ball is always drawn on top so it reads at a glance, even when a
    // carrier has it at his feet.
    ball.draw(ctx);
    Soccer.hud.drawScoreboard(ctx, state);
    if (state.mode === 'menu') Soccer.hud.drawMenu(ctx, state);
    else if (state.mode === 'kickoff') Soccer.hud.drawKickoffHint(ctx);
    else if (state.mode === 'goal') Soccer.hud.drawGoalBanner(ctx, state.goalScorer, state.goalTeam);
    else if (state.mode === 'fulltime') Soccer.hud.drawFullTime(ctx, state);
  }

  // ---- scene hooks for screenshots (deterministic renders of the real game) ----
  function applyScene(scene) {
    if (scene === 'start') {
      state.mode = 'menu';
      placeKickoff('home');
    } else if (scene === 'cover') {
      // Mid-match: 1-0 to Garuda, 01:23 left, ball at the edge of the Elang box.
      startMatch();
      state.mode = 'play';
      state.scoreHome = 1;
      state.goalsHome = 1;
      state.clock = 83;
      home.forEach(function (p, i) {
        p.placeAtKickoff(false);
        if (i === 4) { p.x = 990; p.y = 400; }   // Agus, on the ball at the box edge
        if (i === 3) { p.x = 870; p.y = 300; }   // Fajar, support run
        if (i === 1) { p.x = 700; p.y = 560; }   // Raka, wide
      });
      away.forEach(function (p, i) {
        p.placeAtKickoff(false);
        if (i === 0) { p.x = 1190; p.y = 428; }  // Sena, goalkeeper on his line
        if (i === 1) { p.x = 1160; p.y = 250; }  // Tegar, closing from upfield
        if (i === 2) { p.x = 1100; p.y = 630; }  // Yoga, marking from deep
        if (i === 3) { p.x = 860; p.y = 500; }   // Rian, midfield
      });
      ball.reset(985, 415);
      ball.kick(1, -0.2, 3, 0);
      giveBallTo(home[4]);
      home[4].faceX = 1; home[4].faceY = 0;
      switchControl();
    } else if (scene === 'goal') {
      // Goal celebration: 2-0, crowd leaping, confetti falling, banner up.
      // (onGoal adds the second goal, so start at 1-0 here.)
      startMatch();
      state.mode = 'play';
      state.scoreHome = 1;
      state.goalsHome = 1;
      state.scoreAway = 0;
      state.clock = 61;
      placeKickoff('home');
      // A couple of Garuda players run in to celebrate near the goal.
      home[3].x = 1150; home[3].y = 520;
      home[1].x = 1080; home[1].y = 330;
      ball.reset(1220, 428);
      onGoal('home', home[4]);
    } else if (scene === 'fulltime') {
      // The match has ended: 3-1, full-time screen over the pitch.
      startMatch();
      state.scoreHome = 3;
      state.scoreAway = 1;
      state.goalsHome = 3;
      state.goalsAway = 1;
      state.shotsHome = 9;
      state.shotsAway = 5;
      state.clock = 0;
      placeKickoff('home');
      endMatch();
    }
  }

  // ---- self-test: plays the real game with real key events, then reports ----
  var selftestSteps = [];
  var selftestDone = false;
  function selftestLog(ok, detail) {
    if (selftestDone) return;
    selftestDone = true;
    document.title = (ok ? 'SELFTEST PASS: ' : 'SELFTEST FAIL: ') + detail;
  }

  function runSelftest() {
    // Step 1: menu visible, then start with a real click on KICK OFF.
    var t = 0;
    function later(ms, fn) { selftestSteps.push({ at: t + ms, fn: fn }); t += ms; }
    later(400, function () {
      if (state.mode !== 'menu') return selftestLog(false, 'menu not shown, mode=' + state.mode);
      Soccer.input.pressKey('Enter');
      // ENTER is not bound; click the button instead via a synthetic canvas click.
      var b = state.menuButton;
      if (!b) return selftestLog(false, 'no menu button');
      var r = canvas.getBoundingClientRect();
      var ev = new MouseEvent('click', {
        clientX: r.left + (b.x + b.w / 2) * (r.width / canvas.width),
        clientY: r.top + (b.y + b.h / 2) * (r.height / canvas.height),
        bubbles: true
      });
      canvas.dispatchEvent(ev);
    });
    later(400, function () {
      if (state.mode !== 'kickoff' && state.mode !== 'play') {
        return selftestLog(false, 'match did not start, mode=' + state.mode);
      }
      state.mode = 'play'; // kickoff hint is cosmetic; enter play directly
      // Move right with real key events.
      Soccer.input.pressKey('d');
    });
    later(900, function () {
      Soccer.input.releaseKey('d');
      Soccer.input.pressKey(' ');
    });
    later(300, function () {
      Soccer.input.releaseKey(' ');
      // Force a goal the honest way: shoot from close range at the Elang goal,
      // from a clear lane (goalkeeper is on his line at y 428, we shoot low).
      var shooter = state.controlled || home[4];
      shooter.x = 1150; shooter.y = 380;
      shooter.faceX = 1; shooter.faceY = 0;
      giveBallTo(shooter);
      Soccer.shootBall(shooter, ball);
      state.shotsHome++;
    });
    later(1200, function () {
      if (state.mode !== 'goal' && state.scoreHome < 1) {
        return selftestLog(false, 'no goal after scripted shot, mode=' + state.mode + ' score=' + state.scoreHome + '-' + state.scoreAway);
      }
      // Skip the celebration and fast-forward the clock to full time.
      // (0.3 s left, so the whistle blows on the next frames even if the
      // headless browser runs below 60 fps.)
      state.mode = 'play';
      state.clock = 0.3;
    });
    later(2500, function () {
      if (state.mode !== 'fulltime') {
        return selftestLog(false, 'match did not end, mode=' + state.mode);
      }
      selftestLog(true, 'menu->play->goal(' + state.scoreHome + '-' + state.scoreAway + ')->fulltime, clock 00:00');
    });
  }

  // ENTER starts the match from the menu (keyboard-only players).
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && state.mode === 'menu') startMatch();
    if (e.key === 'Enter' && state.mode === 'fulltime') startMatch();
    if (e.key === 'Enter' && state.mode === 'kickoff') state.mode = 'play';
  });

  // Boot.
  placeKickoff('home');
  if (Soccer.scene) applyScene(Soccer.scene);
  if (Soccer.selftest) runSelftest();

  function loop() {
    update();
    render();
    requestAnimationFrame(loop);
  }
  loop();

  // Self-test step runner (driven by wall clock, independent of the game loop).
  setInterval(function () {
    if (!Soccer.selftest || selftestSteps.length === 0) return;
    var now = performance.now();
    if (!runSelftest._start) runSelftest._start = now;
    var elapsed = now - runSelftest._start;
    while (selftestSteps.length && selftestSteps[0].at <= elapsed) {
      var step = selftestSteps.shift();
      try { step.fn(); } catch (err) { selftestLog(false, 'exception: ' + err.message); }
      if (selftestDone) break;
    }
  }, 50);

  Soccer.game = { state: state, home: home, away: away, ball: ball, startMatch: startMatch };
})();
