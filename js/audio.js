/* ============================================================================
 * My Chompers Are Ready! — Procedural Web Audio Engine (Zero External Files)
 * Synthesized retro arcade SFX + cartoon effects + upbeat chiptune BGM
 * ============================================================================ */
(function (global) {
  'use strict';

  const Chompers = (global.Chompers = global.Chompers || {});

  let ctx = null;
  let muted = false;
  let chompToggle = false;
  let bgmTimer = null;
  let bgmMode = 'none'; // 'none' | 'normal' | 'water' | 'boss'
  let bgmStep = 0;

  try {
    muted = localStorage.getItem('chompers_muted') === '1';
  } catch (_) {}

  function ensureCtx() {
    if (!ctx) {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function isMuted() {
    return muted;
  }

  function setMuted(val) {
    muted = Boolean(val);
    try {
      localStorage.setItem('chompers_muted', muted ? '1' : '0');
    } catch (_) {}
    if (muted) {
      stopBgmTimerOnly();
    } else if (bgmMode !== 'none') {
      startBgmLoop();
    }
  }

  function toggleMute() {
    setMuted(!muted);
    return muted;
  }

  function playTone(freq, duration, opts = {}) {
    if (muted) return;
    const ac = ensureCtx();
    if (!ac) return;
    const {
      type = 'square',
      gain = 0.12,
      freqEnd = null,
      delay = 0,
      attack = 0.006
    } = opts;

    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(25, freqEnd), now + duration);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(g);
    g.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNoise(duration, opts = {}) {
    if (muted) return;
    const ac = ensureCtx();
    if (!ac) return;
    const {
      gain = 0.12,
      delay = 0,
      filterType = 'bandpass',
      freqStart = 1200,
      freqEnd = 400,
      q = 1.2
    } = opts;

    const now = ac.currentTime + delay;
    const bufferSize = Math.max(1, Math.floor(ac.sampleRate * duration));
    const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = ac.createBufferSource();
    src.buffer = buffer;

    const filter = ac.createBiquadFilter();
    filter.type = filterType;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(freqStart, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(60, freqEnd), now + duration);

    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(ac.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  // --- SFX LIBRARY ---
  const sfx = {
    unlock() {
      ensureCtx();
    },

    chomp() {
      chompToggle = !chompToggle;
      if (chompToggle) {
        playTone(340, 0.07, { type: 'triangle', gain: 0.14, freqEnd: 520 });
      } else {
        playTone(460, 0.07, { type: 'triangle', gain: 0.14, freqEnd: 290 });
      }
    },

    bigChoco() {
      playTone(392, 0.09, { type: 'square', gain: 0.13, delay: 0 });
      playTone(523.25, 0.09, { type: 'square', gain: 0.13, delay: 0.07 });
      playTone(659.25, 0.09, { type: 'square', gain: 0.13, delay: 0.14 });
      playTone(783.99, 0.22, { type: 'square', gain: 0.15, delay: 0.21 });
    },

    waterSplash() {
      playNoise(0.18, { gain: 0.16, filterType: 'bandpass', freqStart: 2200, freqEnd: 550, q: 1.5 });
      playTone(620, 0.11, { type: 'sine', gain: 0.1, freqEnd: 260 });
    },

    lavaCool() {
      // Hissing steam + satisfying arcade pop
      playNoise(0.32, { gain: 0.22, filterType: 'highpass', freqStart: 3600, freqEnd: 1100, q: 0.9 });
      playTone(520, 0.12, { type: 'square', gain: 0.14, freqEnd: 880, delay: 0.04 });
      playTone(880, 0.14, { type: 'triangle', gain: 0.14, freqEnd: 1175, delay: 0.14 });
    },

    lavaPour() {
      // Glug-glug pour + cartoon sizzle + sad descending slide
      playTone(190, 0.12, { type: 'sawtooth', gain: 0.16, freqEnd: 110, delay: 0 });
      playTone(230, 0.12, { type: 'sawtooth', gain: 0.16, freqEnd: 130, delay: 0.12 });
      playNoise(0.45, { gain: 0.2, filterType: 'bandpass', freqStart: 1800, freqEnd: 420, delay: 0.18 });
      playTone(480, 0.42, { type: 'sawtooth', gain: 0.14, freqEnd: 120, delay: 0.26 });
    },

    bonus() {
      const notes = [587.33, 739.99, 880, 1174.66];
      notes.forEach((f, i) => {
        playTone(f, 0.1, { type: 'square', gain: 0.12, delay: i * 0.065 });
      });
    },

    bossHit() {
      playNoise(0.24, { gain: 0.24, filterType: 'bandpass', freqStart: 2800, freqEnd: 700 });
      playTone(220, 0.18, { type: 'sawtooth', gain: 0.18, freqEnd: 95 });
      playTone(660, 0.14, { type: 'square', gain: 0.14, freqEnd: 990, delay: 0.06 });
    },

    bossFling() {
      playTone(320, 0.15, { type: 'sawtooth', gain: 0.1, freqEnd: 140 });
    },

    phaseTwo() {
      const notes = [440, 554.37, 659.25, 880, 1108.73];
      notes.forEach((f, i) => {
        playTone(f, 0.12, { type: 'square', gain: 0.14, delay: i * 0.07 });
      });
    },

    stageClear() {
      const melody = [
        [523.25, 0.11], [659.25, 0.11], [783.99, 0.11],
        [1046.5, 0.26], [783.99, 0.11], [1046.5, 0.34]
      ];
      let t = 0;
      melody.forEach(([f, d]) => {
        playTone(f, d, { type: 'square', gain: 0.13, delay: t });
        t += d * 0.92;
      });
    },

    victory() {
      const melody = [
        [523.25, 0.12], [659.25, 0.12], [783.99, 0.12], [1046.5, 0.2],
        [987.77, 0.12], [1046.5, 0.12], [1318.5, 0.38]
      ];
      let t = 0;
      melody.forEach(([f, d]) => {
        playTone(f, d, { type: 'square', gain: 0.14, delay: t });
        playTone(f * 0.5, d, { type: 'triangle', gain: 0.1, delay: t });
        t += d * 0.95;
      });
    },

    comicPop() {
      playTone(420, 0.06, { type: 'triangle', gain: 0.12, freqEnd: 680 });
    },

    powerup() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        playTone(f, 0.085, { type: 'triangle', gain: 0.14, delay: i * 0.05 });
      });
    },

    shieldBreak() {
      playTone(680, 0.12, { type: 'sine', gain: 0.16, freqEnd: 240 });
      playNoise(0.16, { gain: 0.15, filterType: 'bandpass', freqStart: 1900, freqEnd: 600 });
    }
  };

  // --- CHIPTUNE BACKGROUND MUSIC ---
  const BGM_PATTERNS = {
    normal: {
      tempoMs: 175,
      lead: [330, 0, 392, 440, 523, 0, 440, 392, 349, 0, 440, 392, 330, 294, 262, 0],
      bass: [131, 131, 165, 165, 175, 175, 196, 196, 175, 175, 165, 165, 147, 147, 131, 196]
    },
    water: {
      tempoMs: 135,
      lead: [523, 659, 784, 659, 880, 784, 659, 523, 587, 740, 880, 740, 1046, 880, 784, 659],
      bass: [262, 196, 262, 196, 294, 220, 294, 220, 262, 196, 262, 196, 330, 247, 294, 220]
    },
    boss: {
      tempoMs: 145,
      lead: [220, 233, 220, 0, 294, 262, 233, 220, 196, 220, 233, 262, 294, 330, 294, 0],
      bass: [110, 110, 110, 117, 110, 110, 147, 131, 98, 98, 110, 117, 131, 147, 165, 147]
    }
  };

  function stopBgmTimerOnly() {
    if (bgmTimer !== null) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  function startBgmLoop() {
    stopBgmTimerOnly();
    if (muted || bgmMode === 'none') return;
    const pat = BGM_PATTERNS[bgmMode];
    if (!pat) return;

    bgmTimer = setInterval(() => {
      if (muted || bgmMode === 'none') return;
      const idx = bgmStep % pat.lead.length;
      const l = pat.lead[idx];
      const b = pat.bass[idx];
      if (l > 0) {
        playTone(l, (pat.tempoMs / 1000) * 0.78, { type: 'square', gain: 0.042 });
      }
      if (b > 0) {
        playTone(b, (pat.tempoMs / 1000) * 0.85, { type: 'triangle', gain: 0.055 });
      }
      bgmStep++;
    }, pat.tempoMs);
  }

  function setBgm(mode) {
    if (bgmMode === mode && bgmTimer !== null) return;
    bgmMode = mode;
    bgmStep = 0;
    if (mode === 'none') {
      stopBgmTimerOnly();
    } else {
      startBgmLoop();
    }
  }

  Chompers.Audio = {
    sfx,
    setBgm,
    isMuted,
    setMuted,
    toggleMute
  };
})(window);
