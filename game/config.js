// config.js — every constant that shapes Stadion Padi: pitch, teams, match.
(function () {
  'use strict';
  var Soccer = window.Soccer || (window.Soccer = {});

  Soccer.CANVAS_W = 1280;
  Soccer.CANVAS_H = 800;
  Soccer.HUD_H = 64;

  // Pitch rectangle (inside the canvas, below the scoreboard bar).
  Soccer.PITCH = { x: 36, y: 96, w: 1208, h: 664 };
  Soccer.GOAL_MOUTH = 150;      // goal mouth height in px
  Soccer.GOAL_DEPTH = 26;       // how far the net sticks out past the line
  Soccer.MATCH_SECONDS = 120;   // a full match lasts two minutes
  Soccer.TEAM_SIZE = 5;         // 5v5

  Soccer.STADIUM = 'STADION PADI';
  Soccer.HOME = {
    name: 'Garuda Muda',
    short: 'GARUDA',
    kit: '#e5322d',      // red shirts
    trim: '#ffffff',
    sock: '#e5322d'
  };
  Soccer.AWAY = {
    name: 'Elang Biru',
    short: 'ELANG',
    kit: '#2563eb',      // blue shirts
    trim: '#ffffff',
    sock: '#2563eb'
  };

  // Ball physics.
  Soccer.BALL_R = 9;
  Soccer.BALL_FRICTION = 0.985;   // per frame at 60fps
  Soccer.BALL_MAX_SPEED = 14;
  Soccer.PASS_SPEED = 9.5;
  Soccer.SHOT_SPEED = 13.5;
  Soccer.GRAVITY = 0.32;          // pulls a rising shot back down

  // Players.
  Soccer.PLAYER_R = 17;
  Soccer.WALK_SPEED = 2.6;
  Soccer.SPRINT_SPEED = 4.1;
  Soccer.STAMINA_MAX = 100;
  Soccer.STAMINA_DRAIN = 0.9;     // per frame while sprinting
  Soccer.STAMINA_REGEN = 0.35;    // per frame while not sprinting

  // Crowd.
  Soccer.CROWD_ROWS = 3;
})();
