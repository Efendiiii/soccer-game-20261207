// input.js — keyboard + mouse state, and the ?scene= / ?selftest=1 URL hooks
// used by the screenshot driver. Nothing here touches the network.
(function () {
  'use strict';
  var Soccer = window.Soccer;

  var keys = {};
  var pressed = {};   // edge-triggered: true only on the frame the key went down
  var mouse = { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0 };

  var params = new URLSearchParams(window.location.search);
  Soccer.scene = params.get('scene') || '';
  Soccer.selftest = params.get('selftest') === '1';

  window.addEventListener('keydown', function (e) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].indexOf(e.key) >= 0) {
      e.preventDefault();
    }
    if (!keys[e.key]) pressed[e.key] = true;
    keys[e.key] = true;
    if (e.key === 'm' || e.key === 'M') Soccer.audio.toggleMute();
  });
  window.addEventListener('keyup', function (e) { keys[e.key] = false; });
  window.addEventListener('blur', function () { keys = {}; });

  var canvas = document.getElementById('game');
  canvas.addEventListener('mousemove', function (e) {
    var r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('click', function (e) {
    var r = canvas.getBoundingClientRect();
    mouse.clickX = (e.clientX - r.left) * (canvas.width / r.width);
    mouse.clickY = (e.clientY - r.top) * (canvas.height / r.height);
    mouse.clicked = true;
    Soccer.audio.click();
  });

  Soccer.input = {
    // Held-down movement: WASD or arrow keys.
    moveVector: function () {
      var x = 0, y = 0;
      if (keys['a'] || keys['A'] || keys['ArrowLeft']) x -= 1;
      if (keys['d'] || keys['D'] || keys['ArrowRight']) x += 1;
      if (keys['w'] || keys['W'] || keys['ArrowUp']) y -= 1;
      if (keys['s'] || keys['S'] || keys['ArrowDown']) y += 1;
      if (x !== 0 && y !== 0) { x *= 0.7071; y *= 0.7071; }
      return { x: x, y: y };
    },
    sprinting: function () { return !!(keys['Shift']); },
    // Edge-triggered actions, consumed once per frame by the game loop.
    passPressed: function () { return !!pressed[' '] || !!pressed['Spacebar']; },
    shootPressed: function () { return !!(pressed['x'] || pressed['X']); },
    consumePressed: function () { pressed = {}; },
    // Mouse click this frame (canvas coordinates), or null.
    takeClick: function () {
      if (!mouse.clicked) return null;
      mouse.clicked = false;
      return { x: mouse.clickX, y: mouse.clickY };
    },
    mousePos: function () { return { x: mouse.x, y: mouse.y }; },
    // Test helpers: the self-test script injects real KeyboardEvents through these.
    pressKey: function (key) {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: key, bubbles: true }));
    },
    releaseKey: function (key) {
      window.dispatchEvent(new KeyboardEvent('keyup', { key: key, bubbles: true }));
    }
  };
})();
