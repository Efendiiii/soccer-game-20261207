// audio.js — all sound is synthesized with WebAudio; no audio files.
(function () {
  'use strict';
  var Soccer = window.Soccer;

  var ctx = null;
  var muted = false;

  function ensureCtx() {
    if (!ctx) {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
      } catch (e) { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    var ac = ensureCtx();
    if (!ac) return;
    try {
      var osc = ac.createOscillator();
      var gain = ac.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, ac.currentTime);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
      gain.gain.setValueAtTime(vol || 0.12, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + dur);
    } catch (e) { /* audio is decoration, never fatal */ }
  }

  function noiseBurst(dur, vol, lowpass) {
    if (muted) return;
    var ac = ensureCtx();
    if (!ac) return;
    try {
      var len = Math.floor(ac.sampleRate * dur);
      var buf = ac.createBuffer(1, len, ac.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      var src = ac.createBufferSource();
      src.buffer = buf;
      var filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = lowpass || 1200;
      var gain = ac.createGain();
      gain.gain.value = vol || 0.2;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ac.destination);
      src.start();
    } catch (e) { /* decoration only */ }
  }

  Soccer.audio = {
    isMuted: function () { return muted; },
    toggleMute: function () { muted = !muted; return muted; },
    kick: function (hard) { tone(hard ? 150 : 190, 0.09, 'triangle', hard ? 0.22 : 0.14, 70); },
    pass: function () { tone(420, 0.07, 'sine', 0.1, 300); },
    bounce: function () { tone(240, 0.05, 'square', 0.05, 160); },
    whistle: function (long) {
      tone(2350, long ? 0.7 : 0.28, 'square', 0.07);
      setTimeout(function () { tone(2350, long ? 0.5 : 0.2, 'square', 0.07); }, long ? 750 : 300);
      if (long) setTimeout(function () { tone(2350, 0.6, 'square', 0.07); }, 1450);
    },
    goalCheer: function () {
      noiseBurst(1.6, 0.28, 1600);
      tone(523, 0.35, 'triangle', 0.12);
      setTimeout(function () { tone(659, 0.35, 'triangle', 0.12); }, 180);
      setTimeout(function () { tone(784, 0.6, 'triangle', 0.14); }, 360);
    },
    click: function () { tone(660, 0.05, 'sine', 0.08); }
  };
})();
