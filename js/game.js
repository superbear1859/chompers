/* ============================================================================
 * My Chompers Are Ready! — Core Arcade Engine, AI, Boss Fight & Controls
 * ============================================================================ */
(function (global) {
  'use strict';

  const Chompers = (global.Chompers = global.Chompers || {});
  const TILE = 30;
  const COLS = 21;
  const ROWS = 21;
  const W = COLS * TILE;
  const H = ROWS * TILE;

  const DIRS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
  };
  const DIR_LIST = [DIRS.up, DIRS.left, DIRS.down, DIRS.right];

  // --- DOM REFERENCES ---
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const canvasFrame = document.getElementById('canvas-frame');

  const elStageLabel = document.getElementById('stage-label');
  const elScore = document.getElementById('score-val');
  const elHigh = document.getElementById('highscore-val');
  const elLives = document.getElementById('lives-val');
  const elChocoLeft = document.getElementById('choco-left');
  const elChocoWrap = document.getElementById('choco-counter-wrap');

  const elWaterWrap = document.getElementById('water-meter-wrap');
  const elWaterFill = document.getElementById('water-meter-fill');
  const elWaterHint = document.getElementById('water-hint');

  const elBossWrap = document.getElementById('boss-meter-wrap');
  const elBossFill = document.getElementById('boss-meter-fill');
  const elBossHpText = document.getElementById('boss-hp-text');

  const elBanner = document.getElementById('stage-banner');
  const elBannerTitle = document.getElementById('stage-banner-title');
  const elBannerSub = document.getElementById('stage-banner-sub');

  const overlayTitle = document.getElementById('overlay-title');
  const overlayStages = document.getElementById('overlay-stages');
  const overlayPause = document.getElementById('overlay-pause');
  const overlayGameOver = document.getElementById('overlay-gameover');
  const overlayCutscene = document.getElementById('overlay-cutscene');

  const elStageGrid = document.getElementById('stage-grid');
  const elGoScore = document.getElementById('go-score');
  const elGoHigh = document.getElementById('go-high');
  const elGoMsg = document.getElementById('gameover-msg');

  const elComicEp = document.getElementById('comic-episode-label');
  const elComicCounter = document.getElementById('comic-panel-counter');
  const elComicHost = document.getElementById('comic-svg-host');
  const btnComicNext = document.getElementById('btn-comic-next');
  const btnComicSkip = document.getElementById('btn-comic-skip');

  const btnMute = document.getElementById('btn-mute');
  const btnPause = document.getElementById('btn-pause');
  const btnDpadToggle = document.getElementById('btn-dpad-toggle');
  const elTouchControls = document.getElementById('touch-controls');
  const btnTouchSplash = document.getElementById('btn-touch-splash');
  const btnContinue = document.getElementById('btn-continue');

  // --- PERSISTENCE ---
  const SAVE_KEY = 'chompers_run_v1';
  let highScore = 0;
  let unlockedStage = 1;
  let autoSaveTimer = 0;
  try {
    highScore = parseInt(localStorage.getItem('chompers_highscore') || '0', 10) || 0;
    unlockedStage = Math.max(1, Math.min(Chompers.LEVELS.length, parseInt(localStorage.getItem('chompers_unlocked') || '1', 10) || 1));
  } catch (_) {}

  function saveProgress() {
    try {
      localStorage.setItem('chompers_highscore', String(highScore));
      localStorage.setItem('chompers_unlocked', String(unlockedStage));
    } catch (_) {}
  }

  function saveRunState() {
    if (!player || !grid || grid.length !== ROWS) return;
    if (mode !== 'playing' && mode !== 'paused' && mode !== 'ready') return;
    try {
      const payload = {
        levelIdx: currentLevelIdx,
        score,
        lives,
        totalChocos,
        chocosLeft,
        grid: grid.map((row) => row.join('')),
        player: {
          x: player.x,
          y: player.y,
          dir: player.dir,
          nextDir: player.nextDir
        },
        waterTimer,
        waterMax,
        bonusSpawned,
        bossPhase,
        bossHp: boss ? boss.hp : null,
        guardsLeft: (levelCfg.isBoss && bossPhase === 3) ? buckets.length : null
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    } catch (_) {}
  }

  function readRunState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (
        !data ||
        typeof data.levelIdx !== 'number' ||
        data.levelIdx < 0 ||
        data.levelIdx >= Chompers.LEVELS.length ||
        !Array.isArray(data.grid) ||
        data.grid.length !== ROWS ||
        typeof data.lives !== 'number' ||
        data.lives <= 0
      ) {
        return null;
      }
      return data;
    } catch (_) {
      return null;
    }
  }

  function clearRunState() {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch (_) {}
  }

  function updateContinueButton() {
    const saved = readRunState();
    if (saved) {
      const lvl = Chompers.LEVELS[saved.levelIdx];
      btnContinue.textContent = `▶ CONTINUE · STAGE ${lvl.id} (${saved.chocosLeft} 🍫)`;
      btnContinue.classList.remove('hidden');
    } else {
      btnContinue.classList.add('hidden');
    }
  }

  // --- GAME STATE ---
  let mode = 'title'; // 'title' | 'cutscene' | 'ready' | 'playing' | 'knockout' | 'paused' | 'stageclear' | 'gameover'
  let currentLevelIdx = 0;
  let score = 0;
  const STARTING_LIVES = 4;
  const BOSS_LIVES = 3;
  const maxLivesFor = (cfg) => {
    const base = cfg && cfg.isBoss ? BOSS_LIVES : STARTING_LIVES;
    return base + (cfg && cfg.id >= 31 ? 1 : 0);
  };
  let lives = STARTING_LIVES;
  let totalChocos = 0;
  let chocosLeft = 0;
  let grid = [];
  let levelCfg = Chompers.LEVELS[0];

  let player = null;
  let buckets = [];
  let boss = null;
  let bossPhase = 1;

  let waterTimer = 0;
  let waterMax = 8;
  let splashCooldown = 0;
  let bucketCombo = 0;

  let bonusItem = null;
  let bonusSpawned = false;
  let powerUpItem = null;
  let powerUpSpawnTimer = 0;
  let speedTimer = 0;
  let magnetTimer = 0;
  let hasShield = false;
  const elPowerupBadges = document.getElementById('powerup-badges');

  let splashes = [];
  let lavaDrops = [];
  let lavaPuddles = [];
  let particles = [];
  let floatTexts = [];

  let knockoutAnim = null;
  let readyTimer = 0;
  let stageClearTimer = 0;
  let aiWaveTimer = 0;
  let elapsedTime = 0;
  let lastFrameTs = 0;

  // Cutscene state
  let activeCutscene = null;
  let cutscenePanelIdx = 0;
  let cutsceneOnDone = null;

  // --- HELPERS ---
  function tileCenter(c, r) {
    return { x: c * TILE + TILE / 2, y: r * TILE + TILE / 2 };
  }

  function posToTile(x, y) {
    return {
      c: Math.floor(x / TILE),
      r: Math.floor(y / TILE)
    };
  }

  function isWall(c, r, allowGate = false) {
    if (r < 0 || r >= ROWS) return true;
    // Side wrap-around tunnel
    if (c < 0 || c >= COLS) return false;
    const ch = grid[r][c];
    if (ch === '#') return true;
    if (ch === '-' && !allowGate) return true;
    return false;
  }

  function addScore(pts, x, y, color = '#fde047') {
    score += pts;
    if (score > highScore) {
      highScore = score;
      saveProgress();
    }
    if (x !== undefined && y !== undefined) {
      floatTexts.push({ x, y, text: `+${pts}`, color, life: 0.9, maxLife: 0.9 });
    }
    syncHud();
  }

  function spawnParticles(x, y, color, count = 10, speed = 95) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = speed * (0.35 + Math.random() * 0.85);
      particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        r: 2 + Math.random() * 3.2,
        color,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7
      });
    }
  }

  function showBanner(title, sub) {
    elBannerTitle.textContent = title;
    elBannerSub.textContent = sub || '';
    elBanner.classList.remove('hidden');
  }

  function hideBanner() {
    elBanner.classList.add('hidden');
  }

  function hideAllOverlays() {
    overlayTitle.classList.add('hidden');
    overlayStages.classList.add('hidden');
    overlayPause.classList.add('hidden');
    overlayGameOver.classList.add('hidden');
    overlayCutscene.classList.add('hidden');
  }

  function syncHud() {
    elScore.textContent = score.toLocaleString();
    elHigh.textContent = highScore.toLocaleString();
    elLives.textContent = lives > 0 ? '😬'.repeat(lives) : '💀';
    elStageLabel.textContent = `STAGE ${levelCfg.id} · ${levelCfg.name.toUpperCase()}`;
    elChocoLeft.textContent = String(chocosLeft);

    // Water meter
    const bossMaxWater = levelCfg.isBoss && bossPhase >= 2;
    const showWater = (waterTimer > 0) || bossMaxWater;
    if (showWater) {
      elWaterWrap.classList.remove('hidden');
      const pct = bossMaxWater
        ? 100
        : Math.max(0, Math.min(100, (waterTimer / waterMax) * 100));
      elWaterFill.style.width = `${pct}%`;
      const isLow = !bossMaxWater && waterTimer < 2.2;
      elWaterFill.classList.toggle('low', isLow);
      elWaterHint.textContent = bossPhase === 3
        ? 'SPACE TO SPLASH GUARDS!'
        : (bossMaxWater ? 'MAX WATER · SPACE TO BLAST!' : 'SPACE / SPLASH!');
      btnTouchSplash.classList.remove('inactive');
    } else {
      elWaterWrap.classList.add('hidden');
      btnTouchSplash.classList.add('inactive');
    }

    // Boss meter
    if (levelCfg.isBoss && boss) {
      elBossWrap.classList.remove('hidden');
      const elBossLabel = document.getElementById('boss-phase-label');
      if (elBossLabel) {
        const variant = levelCfg.bossVariant || (levelCfg.isEmperor ? 'emperor' : 'king');
        const labelMap = {
          king: '👑 KING LAVA BUCKET',
          emperor: '👑 LAVA BUCKET EMPEROR',
          phantom: '👻 MAGMA PHANTOM',
          titan: '🌋 VOLCANO TITAN',
          overlord: '🌌 COSMIC LAVA OVERLORD'
        };
        elBossLabel.textContent = labelMap[variant] || '👑 KING LAVA BUCKET';
      }
      if (bossPhase === 3) {
        const totalG = levelCfg.guardCount || 2;
        const gPct = Math.max(0, (buckets.length / totalG) * 100);
        elBossFill.style.width = `${gPct}%`;
        elBossHpText.textContent = `PHASE 3 · GUARDS LEFT: ${buckets.length}/${totalG}`;
      } else {
        const hpPct = Math.max(0, (boss.hp / boss.maxHp) * 100);
        elBossFill.style.width = `${hpPct}%`;
        elBossHpText.textContent = bossPhase === 1
          ? `PHASE 1 · EAT CHOCOLATES (${chocosLeft})`
          : `PHASE 2 · HP ${boss.hp}/${boss.maxHp}`;
      }
      elChocoWrap.classList.toggle('hidden', bossPhase >= 2);
    } else {
      elBossWrap.classList.add('hidden');
      elChocoWrap.classList.remove('hidden');
    }

    // Active Power-Up badges (Stage 6+)
    if (elPowerupBadges) {
      const pills = [];
      if (hasShield) pills.push('<span class="pu-badge shield">🛡️ SHIELD</span>');
      if (speedTimer > 0) pills.push(`<span class="pu-badge speed">⚡ SPEED ${Math.ceil(speedTimer)}s</span>`);
      if (magnetTimer > 0) pills.push(`<span class="pu-badge magnet">🧲 MAGNET ${Math.ceil(magnetTimer)}s</span>`);
      elPowerupBadges.innerHTML = pills.join('');
    }

    // Canvas border glow matches stage neon color
    canvasFrame.style.borderColor = levelCfg.wallColor;
    canvasFrame.style.boxShadow = `0 0 28px ${levelCfg.wallColor}55, inset 0 0 24px ${levelCfg.wallColor}22`;
  }

  // --- CUTSCENES ---
  function startCutscene(key, onDone) {
    const cs = Chompers.Comics.CUTSCENES[key];
    if (!cs) {
      if (onDone) onDone();
      return;
    }
    Chompers.Audio.setBgm('none');
    mode = 'cutscene';
    activeCutscene = cs;
    cutscenePanelIdx = 0;
    cutsceneOnDone = onDone;
    hideAllOverlays();
    hideBanner();
    overlayCutscene.classList.remove('hidden');
    renderCutscenePanel();
  }

  function renderCutscenePanel() {
    if (!activeCutscene) return;
    elComicEp.textContent = activeCutscene.title;
    elComicCounter.textContent = `PANEL ${cutscenePanelIdx + 1} / ${activeCutscene.panels.length}`;
    elComicHost.innerHTML = activeCutscene.panels[cutscenePanelIdx];
    const isLast = cutscenePanelIdx >= activeCutscene.panels.length - 1;
    btnComicNext.textContent = isLast ? 'PLAY! ▶' : 'NEXT PANEL ▶';
    Chompers.Audio.sfx.comicPop();
  }

  function advanceCutscene() {
    if (mode !== 'cutscene' || !activeCutscene) return;
    if (cutscenePanelIdx < activeCutscene.panels.length - 1) {
      cutscenePanelIdx++;
      renderCutscenePanel();
    } else {
      finishCutscene();
    }
  }

  function finishCutscene() {
    const cb = cutsceneOnDone;
    activeCutscene = null;
    cutsceneOnDone = null;
    overlayCutscene.classList.add('hidden');
    if (cb) cb();
  }

  // --- STAGE LOADING ---
  function loadStage(idx, resetScoreAndLives = false) {
    currentLevelIdx = idx;
    levelCfg = Chompers.LEVELS[idx];
    if (resetScoreAndLives) {
      score = 0;
      lives = maxLivesFor(levelCfg);
    } else if (levelCfg.isBoss) {
      lives = maxLivesFor(levelCfg);
    }

    grid = levelCfg.map.map((row) => row.split(''));
    totalChocos = 0;
    chocosLeft = 0;

    let playerSpawn = tileCenter(10, 15);
    let penTiles = [];
    let gatePos = tileCenter(10, 8);
    let bossSpawn = tileCenter(10, 8);

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const ch = grid[r][c];
        if (ch === '.' || ch === 'O') {
          totalChocos++;
          chocosLeft++;
        } else if (ch === 'P') {
          playerSpawn = tileCenter(c, r);
          grid[r][c] = ' ';
        } else if (ch === 'B') {
          penTiles.push({ c, r });
        } else if (ch === '-') {
          gatePos = tileCenter(c, r);
        } else if (ch === 'K') {
          bossSpawn = tileCenter(c, r);
          grid[r][c] = ' ';
        }
      }
    }

    player = {
      x: playerSpawn.x,
      y: playerSpawn.y,
      spawnX: playerSpawn.x,
      spawnY: playerSpawn.y,
      dir: { x: 1, y: 0 },
      nextDir: { x: 1, y: 0 },
      speed: levelCfg.playerSpeed * TILE,
      chompPhase: 0,
      invulnTimer: 0
    };

    waterTimer = 0;
    waterMax = levelCfg.waterDuration;
    splashCooldown = 0;
    bucketCombo = 0;
    bonusItem = null;
    bonusSpawned = false;
    powerUpItem = null;
    powerUpSpawnTimer = levelCfg.id >= 6 ? 5.5 : 0;
    speedTimer = 0;
    magnetTimer = 0;
    hasShield = false;
    splashes = [];
    lavaDrops = [];
    lavaPuddles = [];
    particles = [];
    floatTexts = [];
    knockoutAnim = null;
    aiWaveTimer = 0;
    boss = null;
    bossPhase = 1;
    buckets = [];

    if (levelCfg.isBoss) {
      boss = {
        x: bossSpawn.x,
        y: bossSpawn.y,
        spawnX: bossSpawn.x,
        spawnY: bossSpawn.y,
        vx: levelCfg.bucketSpeed * TILE * 0.72,
        vy: levelCfg.bucketSpeed * TILE * 0.55,
        hp: levelCfg.bossMaxHp,
        maxHp: levelCfg.bossMaxHp,
        hitFlash: 0,
        flingTimer: 1.8,
        teleportTimer: 4.5,
        teleportTarget: null,
        teleportWarn: 0,
        attackCycle: 0,
        state: 'chase'
      };
    } else {
      const penCenter = penTiles.length
        ? tileCenter(penTiles[Math.floor(penTiles.length / 2)].c, penTiles[Math.floor(penTiles.length / 2)].r)
        : tileCenter(10, 9);
      const exitTarget = { x: gatePos.x, y: gatePos.y - TILE };

      Chompers.BUCKET_TYPES.forEach((bType, i) => {
        const pt = penTiles[Math.min(i * 2, Math.max(0, penTiles.length - 1))] || { c: 10, r: 9 };
        const pos = tileCenter(pt.c, pt.r);
        buckets.push({
          type: bType,
          x: i === 0 ? exitTarget.x : pos.x,
          y: i === 0 ? exitTarget.y : pos.y,
          homeX: penCenter.x,
          homeY: penCenter.y,
          exitX: exitTarget.x,
          exitY: exitTarget.y,
          dir: i % 2 === 0 ? { x: -1, y: 0 } : { x: 1, y: 0 },
          state: i === 0 ? 'chase' : 'pen', // 'pen' | 'exiting' | 'chase' | 'frightened' | 'cooled'
          releaseTimer: i === 0 ? 0 : 2.2 + i * 2.4,
          speed: levelCfg.bucketSpeed * TILE
        });
      });
    }

    hideAllOverlays();
    mode = 'ready';
    readyTimer = 1.65;
    showBanner(`STAGE ${levelCfg.id}: ${levelCfg.name.toUpperCase()}`, levelCfg.subtitle);
    Chompers.Audio.setBgm(levelCfg.isBoss ? 'boss' : 'normal');
    syncHud();
    saveRunState();
  }

  function resumeSavedRun() {
    const saved = readRunState();
    if (!saved) {
      loadStage(0, true);
      return;
    }
    loadStage(saved.levelIdx, false);
    score = saved.score || 0;
    const cap = maxLivesFor(levelCfg);
    lives = Math.min(cap, saved.lives || cap);
    totalChocos = saved.totalChocos || totalChocos;
    grid = saved.grid.map((row) => row.split(''));

    // Recompute chocosLeft from restored grid to guarantee exact sync
    let count = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (grid[r][c] === '.' || grid[r][c] === 'O') count++;
      }
    }
    chocosLeft = count;

    if (saved.player) {
      player.x = saved.player.x;
      player.y = saved.player.y;
      player.dir = { ...saved.player.dir };
      player.nextDir = { ...saved.player.nextDir };
      player.invulnTimer = 2.0;
    }
    waterTimer = saved.waterTimer || 0;
    waterMax = saved.waterMax || levelCfg.waterDuration;
    bonusSpawned = Boolean(saved.bonusSpawned);
    bossPhase = saved.bossPhase || 1;
    if (boss && typeof saved.bossHp === 'number') {
      boss.hp = Math.max(0, Math.min(boss.maxHp, saved.bossHp));
    }
    if (levelCfg.isBoss && bossPhase === 3 && boss) {
      boss.hp = 0;
      boss.state = 'cooled';
      waterTimer = 999;
      spawnBossGuards(saved.guardsLeft || levelCfg.guardCount || 2);
    }
    if (waterTimer > 0 && !levelCfg.isBoss) {
      buckets.forEach((b) => {
        if (b.state === 'chase') b.state = 'frightened';
      });
      Chompers.Audio.setBgm('water');
    }
    readyTimer = 1.25;
    showBanner(
      'WELCOME BACK!',
      bossPhase === 3
        ? `STAGE ${levelCfg.id} · BEAT THE ${buckets.length} GUARDS!`
        : `STAGE ${levelCfg.id} · ${chocosLeft} CHOCOLATES LEFT`
    );
    syncHud();
    saveRunState();
  }

  // --- WATER SPLASH ACTION (AUTO-AIM + MANUAL) ---
  function hasLineOfSight(x1, y1, x2, y2) {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.max(1, Math.ceil(dist / 10));
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const sx = x1 + (x2 - x1) * t;
      const sy = y1 + (y2 - y1) * t;
      const tile = posToTile(sx, sy);
      if (isWall(tile.c, tile.r, true)) return false;
    }
    return true;
  }

  function findWaterTarget() {
    if (!player) return null;
    if (levelCfg.isBoss && boss && bossPhase === 2 && boss.state !== 'cooled') {
      const dist = Math.hypot(boss.x - player.x, boss.y - player.y);
      if (dist <= TILE * 12 && hasLineOfSight(player.x, player.y, boss.x, boss.y)) {
        return { x: boss.x, y: boss.y };
      }
      return null;
    }

    let best = null;
    let bestDist = levelCfg.isBoss ? TILE * 11 : TILE * 8;
    for (const b of buckets) {
      if (b.state !== 'frightened' && b.state !== 'chase') continue;
      const d = Math.hypot(b.x - player.x, b.y - player.y);
      if (d < bestDist && hasLineOfSight(player.x, player.y, b.x, b.y)) {
        bestDist = d;
        best = { x: b.x, y: b.y };
      }
    }
    return best;
  }

  function fireWaterSplashAt(dx, dy, cooldown = 0.32) {
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    splashCooldown = cooldown;
    const speed = 14.5 * TILE;
    splashes.push({
      x: player.x + ux * 12,
      y: player.y + uy * 12,
      vx: ux * speed,
      vy: uy * speed,
      life: 0.72,
      radius: 16
    });
    Chompers.Audio.sfx.waterSplash();
    spawnParticles(player.x + ux * 14, player.y + uy * 14, '#7dd3fc', 7, 85);
  }

  function triggerWaterSplash() {
    if (mode !== 'playing') return;
    const hasWater = waterTimer > 0 || (levelCfg.isBoss && bossPhase >= 2);
    if (!hasWater || splashCooldown > 0) return;

    const target = findWaterTarget();
    if (target) {
      fireWaterSplashAt(target.x - player.x, target.y - player.y, 0.24);
    } else {
      fireWaterSplashAt(player.dir.x, player.dir.y, 0.24);
    }
  }

  // --- POWER-UPS (STAGE 6+) ---
  function spawnPowerUp() {
    if (levelCfg.id < 6 || !player) return;
    const candidates = [];
    for (let r = 1; r < ROWS - 1; r++) {
      for (let c = 1; c < COLS - 1; c++) {
        const ch = grid[r][c];
        if (ch === '#' || ch === '-' || ch === 'B') continue;
        const pos = tileCenter(c, r);
        if (Math.hypot(pos.x - player.x, pos.y - player.y) > TILE * 4) {
          candidates.push(pos);
        }
      }
    }
    if (!candidates.length) return;
    const spot = candidates[Math.floor(Math.random() * candidates.length)];
    const pool = ['speed'];
    if (!hasShield) pool.push('shield');
    if (chocosLeft > 0) pool.push('magnet');
    const type = pool[Math.floor(Math.random() * pool.length)];
    powerUpItem = { x: spot.x, y: spot.y, type, life: 13 };
    spawnParticles(spot.x, spot.y, '#fde047', 10, 80);
  }

  // --- MOVEMENT & AI ---
  function updatePlayer(dt) {
    if (player.invulnTimer > 0) {
      player.invulnTimer = Math.max(0, player.invulnTimer - dt);
    }

    let remaining = player.speed * (speedTimer > 0 ? 1.32 : 1) * dt;
    const tile = posToTile(player.x, player.y);
    const center = tileCenter(tile.c, tile.r);

    // 1. Instant 180-degree reversal anywhere in a corridor
    if (player.nextDir.x === -player.dir.x && player.nextDir.y === -player.dir.y) {
      player.dir = { ...player.nextDir };
    }

    // 2. Generous cornering assist (12px window around open intersections!)
    const wantsTurn = player.nextDir.x !== player.dir.x || player.nextDir.y !== player.dir.y;
    if (wantsTurn) {
      const canTurnHere = !isWall(tile.c + player.nextDir.x, tile.r + player.nextDir.y, false);
      if (canTurnHere) {
        const alongOffset = (player.x - center.x) * player.dir.x + (player.y - center.y) * player.dir.y;
        const distToCenter = Math.abs(alongOffset);
        // Either already within generous 12px cornering window, OR this frame crosses center
        const crossesCenter = alongOffset < 0 && (-alongOffset) <= remaining;
        if (distToCenter <= 12 || crossesCenter) {
          if (crossesCenter) {
            remaining = Math.max(0, remaining - (-alongOffset));
          }
          player.x = center.x;
          player.y = center.y;
          player.dir = { ...player.nextDir };
        }
      }
    }

    // 3. Smooth forward movement with zero wall-overshoot stutter
    const curTile = posToTile(player.x, player.y);
    const curCenter = tileCenter(curTile.c, curTile.r);
    const wallAhead = isWall(curTile.c + player.dir.x, curTile.r + player.dir.y, false);

    if (wallAhead) {
      // Glide cleanly up to tile center and stop without bouncing
      const distAhead = (curCenter.x - player.x) * player.dir.x + (curCenter.y - player.y) * player.dir.y;
      if (distAhead > 0.5) {
        const move = Math.min(remaining, distAhead);
        player.x += player.dir.x * move;
        player.y += player.dir.y * move;
        player.chompPhase += dt * 18;
      } else {
        player.x = curCenter.x;
        player.y = curCenter.y;
      }
    } else {
      player.x += player.dir.x * remaining;
      player.y += player.dir.y * remaining;
      // Keep cleanly centered on the corridor axis
      if (player.dir.x !== 0) {
        player.y += (curCenter.y - player.y) * Math.min(1, dt * 28);
      } else if (player.dir.y !== 0) {
        player.x += (curCenter.x - player.x) * Math.min(1, dt * 28);
      }
      player.chompPhase += dt * 18;
    }

    // Side tunnel wrap
    if (player.x < 0) player.x = W - 1;
    if (player.x >= W) player.x = 1;

    // Collect chocolates
    const cur = posToTile(player.x, player.y);
    if (cur.r >= 0 && cur.r < ROWS && cur.c >= 0 && cur.c < COLS) {
      const cell = grid[cur.r][cur.c];
      if (cell === '.') {
        grid[cur.r][cur.c] = ' ';
        chocosLeft--;
        addScore(10);
        Chompers.Audio.sfx.chomp();
        spawnParticles(center.x, center.y, '#a1562a', 4, 55);
        saveRunState();
        checkChocoMilestones();
      } else if (cell === 'O') {
        grid[cur.r][cur.c] = ' ';
        chocosLeft--;
        addScore(50, center.x, center.y, '#38bdf8');
        activateWaterPower();
        spawnParticles(center.x, center.y, '#38bdf8', 14, 120);
        saveRunState();
        checkChocoMilestones();
      }
    }

    // Choco Magnet pulls nearby regular chocolates within 2 tiles!
    if (magnetTimer > 0 && chocosLeft > 0) {
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const mr = cur.r + dr;
          const mc = cur.c + dc;
          if (mr < 0 || mr >= ROWS || mc < 0 || mc >= COLS) continue;
          if (grid[mr][mc] === '.') {
            const mp = tileCenter(mc, mr);
            if (Math.hypot(player.x - mp.x, player.y - mp.y) <= TILE * 2.3) {
              grid[mr][mc] = ' ';
              chocosLeft--;
              addScore(10);
              Chompers.Audio.sfx.chomp();
              spawnParticles(mp.x, mp.y, '#f472b6', 5, 75);
              saveRunState();
              checkChocoMilestones();
            }
          }
        }
      }
    }

    // Collect bonus treat
    if (bonusItem) {
      bonusItem.life -= dt;
      if (Math.hypot(player.x - bonusItem.x, player.y - bonusItem.y) < 18) {
        addScore(bonusItem.points, bonusItem.x, bonusItem.y, '#fbbf24');
        Chompers.Audio.sfx.bonus();
        spawnParticles(bonusItem.x, bonusItem.y, '#fbbf24', 16, 125);
        bonusItem = null;
      } else if (bonusItem.life <= 0) {
        bonusItem = null;
      }
    }

    // Collect Stage 6+ Power-Up
    if (powerUpItem) {
      powerUpItem.life -= dt;
      if (Math.hypot(player.x - powerUpItem.x, player.y - powerUpItem.y) < 20) {
        const pu = powerUpItem;
        powerUpItem = null;
        powerUpSpawnTimer = 14;
        Chompers.Audio.sfx.powerup();
        addScore(150);
        if (pu.type === 'speed') {
          speedTimer = 8.0;
          floatTexts.push({ x: pu.x, y: pu.y, text: '⚡ TURBO SPEED!', color: '#fde047', life: 1.1, maxLife: 1.1 });
          spawnParticles(pu.x, pu.y, '#fde047', 16, 120);
        } else if (pu.type === 'shield') {
          hasShield = true;
          floatTexts.push({ x: pu.x, y: pu.y, text: '🛡️ BUBBLE SHIELD!', color: '#4ade80', life: 1.1, maxLife: 1.1 });
          spawnParticles(pu.x, pu.y, '#4ade80', 16, 120);
        } else {
          magnetTimer = 9.0;
          floatTexts.push({ x: pu.x, y: pu.y, text: '🧲 CHOCO MAGNET!', color: '#f472b6', life: 1.1, maxLife: 1.1 });
          spawnParticles(pu.x, pu.y, '#f472b6', 16, 120);
        }
        syncHud();
      } else if (powerUpItem.life <= 0) {
        powerUpItem = null;
        powerUpSpawnTimer = 12;
      }
    }
  }

  function activateWaterPower() {
    Chompers.Audio.sfx.bigChoco();
    waterTimer = levelCfg.waterDuration;
    waterMax = levelCfg.waterDuration;
    bucketCombo = 0;

    buckets.forEach((b) => {
      if (b.state === 'chase') {
        b.state = 'frightened';
        b.dir = { x: -b.dir.x, y: -b.dir.y };
      }
    });

    if (!levelCfg.isBoss) {
      Chompers.Audio.setBgm('water');
    }
    syncHud();
  }

  function checkChocoMilestones() {
    // Mid-level bonus treat on Levels 1-4
    if (!levelCfg.isBoss && !bonusSpawned && chocosLeft <= Math.floor(totalChocos * 0.6)) {
      bonusSpawned = true;
      const ptsMap = { goldenChoco: 500, hotCocoa: 750, foldingChair: 1000 };
      const pos = tileCenter(10, 12);
      bonusItem = {
        x: pos.x,
        y: pos.y,
        type: levelCfg.bonusType,
        points: ptsMap[levelCfg.bonusType] || 500,
        life: 12
      };
    }

    if (chocosLeft <= 0) {
      if (levelCfg.isBoss) {
        // Trigger Boss Phase 2!
        if (bossPhase === 1) {
          bossPhase = 2;
          waterTimer = 999;
          Chompers.Audio.sfx.phaseTwo();
          showBanner('PHASE 2: WATER POWER MAX!!', 'DODGE LAVA DROPS & BLAST KING LAVA BUCKET!');
          setTimeout(() => {
            if (mode === 'playing') hideBanner();
          }, 2100);
          syncHud();
        }
      } else {
        completeStage();
      }
    }
  }

  function getBucketTarget(b) {
    const pTile = posToTile(player.x, player.y);
    const scatterMode = (aiWaveTimer % 22) < 9;
    if (scatterMode) return b.type.scatterTarget;

    if (b.type.id === 'chaser') {
      return pTile;
    }
    if (b.type.id === 'ambusher') {
      return {
        c: pTile.c + player.dir.x * 4,
        r: pTile.r + player.dir.y * 4
      };
    }
    if (b.type.id === 'flanker') {
      const chaser = buckets[0] || b;
      const cTile = posToTile(chaser.x, chaser.y);
      const aheadC = pTile.c + player.dir.x * 2;
      const aheadR = pTile.r + player.dir.y * 2;
      return {
        c: aheadC + (aheadC - cTile.c),
        r: aheadR + (aheadR - cTile.r)
      };
    }
    // Goofy: chases if far, scatters if close
    const d = Math.hypot(pTile.c - Math.floor(b.x / TILE), pTile.r - Math.floor(b.y / TILE));
    return d > 6 ? pTile : b.type.scatterTarget;
  }

  function coolBucket(b) {
    if (b.isGuard) {
      const idx = buckets.indexOf(b);
      if (idx !== -1) buckets.splice(idx, 1);
      addScore(400, b.x, b.y, '#7dd3fc');
      Chompers.Audio.sfx.lavaCool();
      spawnParticles(b.x, b.y, '#e0f2fe', 20, 140);
      spawnParticles(b.x, b.y, '#6366f1', 12, 95);
      syncHud();
      saveRunState();
      if (levelCfg.isBoss && bossPhase === 3 && buckets.length === 0) {
        completeStage();
      }
      return;
    }

    b.state = 'cooled';
    bucketCombo++;
    const pts = Math.min(1600, 200 * Math.pow(2, bucketCombo - 1));
    addScore(pts, b.x, b.y, '#7dd3fc');
    Chompers.Audio.sfx.lavaCool();
    spawnParticles(b.x, b.y, '#e0f2fe', 16, 120);
    spawnParticles(b.x, b.y, '#6366f1', 8, 80);
  }

  function updateBuckets(dt) {
    aiWaveTimer += dt;

    for (const b of buckets) {
      if (b.state === 'pen') {
        b.releaseTimer -= dt;
        // Bob inside pen
        b.y = b.homeY + Math.sin(elapsedTime * 6 + b.x) * 4;
        if (b.releaseTimer <= 0) {
          b.state = 'exiting';
        }
        continue;
      }

      if (b.state === 'exiting') {
        const dx = b.exitX - b.x;
        const dy = b.exitY - b.y;
        const dist = Math.hypot(dx, dy);
        const step = levelCfg.bucketSpeed * TILE * 0.85 * dt;
        if (dist <= step + 1) {
          b.x = b.exitX;
          b.y = b.exitY;
          b.state = waterTimer > 0 ? 'frightened' : 'chase';
          b.dir = Math.random() < 0.5 ? { x: -1, y: 0 } : { x: 1, y: 0 };
        } else {
          b.x += (dx / dist) * step;
          b.y += (dy / dist) * step;
        }
        continue;
      }

      if (b.state === 'cooled') {
        // Zip straight back to pen to re-melt
        const dx = b.homeX - b.x;
        const dy = b.homeY - b.y;
        const dist = Math.hypot(dx, dy);
        const step = levelCfg.bucketSpeed * TILE * 1.95 * dt;
        if (dist <= step + 2) {
          b.x = b.homeX;
          b.y = b.homeY;
          b.state = 'pen';
          b.releaseTimer = 3.2;
        } else {
          b.x += (dx / dist) * step;
          b.y += (dy / dist) * step;
        }
        continue;
      }

      // Normal 'chase' or 'frightened' tile navigation
      const spd = (b.state === 'frightened' ? levelCfg.frightSpeed : levelCfg.bucketSpeed) * TILE;
      const step = spd * dt;
      const tile = posToTile(b.x, b.y);
      const center = tileCenter(tile.c, tile.r);
      const distCenter = Math.hypot(b.x - center.x, b.y - center.y);

      if (distCenter <= Math.max(3.5, step + 1.5)) {
        // Pick best direction at tile center (avoid reversing unless dead-end)
        const valid = DIR_LIST.filter((d) => {
          if (d.x === -b.dir.x && d.y === -b.dir.y) return false;
          return !isWall(tile.c + d.x, tile.r + d.y, false);
        });

        let chosen = b.dir;
        if (valid.length === 0) {
          const rev = { x: -b.dir.x, y: -b.dir.y };
          if (!isWall(tile.c + rev.x, tile.r + rev.y, false)) chosen = rev;
        } else if (b.state === 'frightened') {
          chosen = valid[Math.floor(Math.random() * valid.length)];
        } else {
          const target = getBucketTarget(b);
          let bestDist = Infinity;
          for (const d of valid) {
            const nc = tile.c + d.x;
            const nr = tile.r + d.y;
            const distSq = (nc - target.c) ** 2 + (nr - target.r) ** 2;
            if (distSq < bestDist) {
              bestDist = distSq;
              chosen = d;
            }
          }
        }

        if (chosen.x !== b.dir.x || chosen.y !== b.dir.y) {
          b.x = center.x;
          b.y = center.y;
          b.dir = { ...chosen };
        }
      }

      const nx = b.x + b.dir.x * step;
      const ny = b.y + b.dir.y * step;
      const ac = Math.floor((nx + b.dir.x * (TILE * 0.42)) / TILE);
      const ar = Math.floor((ny + b.dir.y * (TILE * 0.42)) / TILE);
      if (!isWall(ac, ar, false)) {
        b.x = nx;
        b.y = ny;
      } else {
        b.x = center.x;
        b.y = center.y;
        b.dir = { x: -b.dir.x, y: -b.dir.y };
      }

      if (b.x < 0) b.x = W - 1;
      if (b.x >= W) b.x = 1;

      // Player collision (generous when splashing scared buckets, forgiving when dodging)
      const pDist = Math.hypot(player.x - b.x, player.y - b.y);
      if (b.state === 'frightened' && pDist < 23) {
        coolBucket(b);
      } else if (b.state !== 'frightened' && pDist < 16 && player.invulnTimer <= 0) {
        triggerKnockout(b.type, false);
        return;
      }
    }
  }

  // --- BOSS & ROYAL GUARDS (STAGES 5, 10, 15) ---
  function spawnBossGuards(count) {
    const corners = [
      { c: 1, r: 1 },
      { c: 19, r: 1 },
      { c: 1, r: 19 },
      { c: 19, r: 19 },
      { c: 10, r: 1 },
      { c: 10, r: 19 }
    ];
    // Sort spawn corners farthest from Weird Guy so guards never spawn on top of him
    corners.sort((a, b) => {
      const da = Math.hypot(tileCenter(a.c, a.r).x - player.x, tileCenter(a.c, a.r).y - player.y);
      const db = Math.hypot(tileCenter(b.c, b.r).x - player.x, tileCenter(b.c, b.r).y - player.y);
      return db - da;
    });
    buckets = [];
    for (let i = 0; i < count; i++) {
      const spot = corners[i % corners.length];
      const pos = tileCenter(spot.c, spot.r);
      buckets.push({
        type: Chompers.BUCKET_TYPES[i % Chompers.BUCKET_TYPES.length],
        x: pos.x,
        y: pos.y,
        homeX: pos.x,
        homeY: pos.y,
        exitX: pos.x,
        exitY: pos.y,
        dir: spot.c < 10 ? { x: 1, y: 0 } : { x: -1, y: 0 },
        state: 'chase',
        isGuard: true,
        releaseTimer: 0,
        speed: (levelCfg.guardSpeed || 3.6) * TILE
      });
    }
  }

  function updateBoss(dt) {
    if (!boss || boss.state === 'cooled') return;
    if (boss.hitFlash > 0) boss.hitFlash = Math.max(0, boss.hitFlash - dt);

    // Smooth arena patrol + gentle homing toward Weird Guy
    const speedMult = bossPhase === 2 ? 1.05 : 0.82;
    const dxToP = player.x - boss.x;
    const dyToP = player.y - boss.y;
    const distToP = Math.max(1, Math.hypot(dxToP, dyToP));

    // Gently steer velocity toward player
    const desiredVx = (dxToP / distToP) * levelCfg.bucketSpeed * TILE * speedMult;
    const desiredVy = (dyToP / distToP) * levelCfg.bucketSpeed * TILE * speedMult;
    boss.vx += (desiredVx - boss.vx) * Math.min(1, dt * 1.1);
    boss.vy += (desiredVy - boss.vy) * Math.min(1, dt * 1.1);

    // Move & bounce off arena boundary/walls cleanly
    const margin = TILE * 1.5;
    let nx = boss.x + boss.vx * dt;
    let ny = boss.y + boss.vy * dt;
    if (nx < margin || nx > W - margin) {
      boss.vx *= -1;
      nx = Math.max(margin, Math.min(W - margin, nx));
    }
    if (ny < margin || ny > H - margin) {
      boss.vy *= -1;
      ny = Math.max(margin, Math.min(H - margin, ny));
    }
    boss.x = nx;
    boss.y = ny;

    const variant = levelCfg.bossVariant || (levelCfg.isEmperor ? 'emperor' : 'king');

    // Phantom & Overlord fair teleportation (0.85s warning ring at destination)
    if (variant === 'phantom' || variant === 'overlord') {
      if (boss.teleportTarget) {
        boss.teleportWarn -= dt;
        if (boss.teleportWarn <= 0) {
          spawnParticles(boss.x, boss.y, '#a855f7', 16, 120);
          boss.x = boss.teleportTarget.x;
          boss.y = boss.teleportTarget.y;
          spawnParticles(boss.x, boss.y, '#e879f9', 18, 130);
          boss.teleportTarget = null;
          boss.teleportTimer = variant === 'overlord' ? 5.2 : 4.2;
          Chompers.Audio.sfx.comicPop();
        }
      } else {
        boss.teleportTimer -= dt;
        if (boss.teleportTimer <= 0) {
          const spots = [
            tileCenter(4, 4), tileCenter(16, 4),
            tileCenter(4, 15), tileCenter(16, 15),
            tileCenter(10, 6), tileCenter(10, 13)
          ].filter((s) => Math.hypot(s.x - player.x, s.y - player.y) > TILE * 4.5);
          if (spots.length) {
            boss.teleportTarget = spots[Math.floor(Math.random() * spots.length)];
            boss.teleportWarn = 0.85;
          } else {
            boss.teleportTimer = 2.0;
          }
        }
      }
    }

    // Fling lava drops / wall-piercing fireballs / eruption rings!
    boss.flingTimer -= dt;
    if (boss.flingTimer <= 0) {
      boss.attackCycle = (boss.attackCycle || 0) + 1;
      const isEmp = variant === 'emperor';
      const isTitan = variant === 'titan';
      const isOverlord = variant === 'overlord';
      const isPhantom = variant === 'phantom';

      if (isTitan || (isOverlord && boss.attackCycle % 2 === 0)) {
        // Radial lava eruption ring!
        const spokes = isTitan ? (bossPhase === 2 ? 8 : 4) : 6;
        const offset = (boss.attackCycle % 2) * (Math.PI / spokes);
        const spd = (bossPhase === 2 ? 4.6 : 3.9) * TILE;
        for (let i = 0; i < spokes; i++) {
          const a = offset + (i / spokes) * Math.PI * 2;
          lavaDrops.push({
            x: boss.x,
            y: boss.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            life: isOverlord ? 2.6 : 1.9,
            pierceWalls: isOverlord,
            isFireball: isOverlord
          });
        }
        boss.flingTimer = isTitan ? (bossPhase === 2 ? 2.1 : 2.9) : 1.95;
        spawnParticles(boss.x, boss.y, '#f97316', 16, 120);
        Chompers.Audio.sfx.bossFling();
      } else {
        const useFireball = isEmp || isOverlord;
        boss.flingTimer = useFireball
          ? (bossPhase === 2 ? 1.7 : 2.35)
          : (isPhantom ? (bossPhase === 2 ? 1.55 : 2.3) : (bossPhase === 2 ? 1.75 : 2.8));
        const count = useFireball
          ? (bossPhase === 2 ? 3 : 1)
          : (bossPhase === 2 ? 2 : 1);
        const baseAng = Math.atan2(player.y - boss.y, player.x - boss.x);
        for (let i = 0; i < count; i++) {
          const spread = count === 1
            ? 0
            : (count === 3 ? (i - 1) * 0.25 : (i === 0 ? -0.22 : 0.22));
          const a = baseAng + spread;
          const spd = (useFireball ? (bossPhase === 2 ? 5.2 : 4.4) : (bossPhase === 2 ? 5.0 : 4.2)) * TILE;
          lavaDrops.push({
            x: boss.x,
            y: boss.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            life: useFireball ? 3.2 : 1.7,
            pierceWalls: useFireball,
            isFireball: useFireball
          });
        }
        Chompers.Audio.sfx.bossFling();
      }
    }

    // Direct contact with Boss
    if (Math.hypot(player.x - boss.x, player.y - boss.y) < 25 && player.invulnTimer <= 0) {
      triggerKnockout(Chompers.BUCKET_TYPES[0], true);
    }
  }

  function updateProjectiles(dt) {
    // Player Water Splashes
    for (let i = splashes.length - 1; i >= 0; i--) {
      const s = splashes[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;

      const t = posToTile(s.x, s.y);
      let remove = s.life <= 0 || isWall(t.c, t.r, true);

      // Hit regular lava buckets or boss guards
      if (!remove) {
        for (const b of buckets) {
          if ((b.state === 'frightened' || b.state === 'chase') && Math.hypot(s.x - b.x, s.y - b.y) < 22) {
            coolBucket(b);
            remove = true;
            break;
          }
        }
      }

      // Hit Boss in Phase 2!
      if (!remove && boss && bossPhase === 2 && Math.hypot(s.x - boss.x, s.y - boss.y) < 34) {
        remove = true;
        boss.hp = Math.max(0, boss.hp - 1);
        boss.hitFlash = 0.25;
        addScore(250, boss.x, boss.y - 16, '#38bdf8');
        Chompers.Audio.sfx.bossHit();
        spawnParticles(boss.x, boss.y, '#7dd3fc', 16, 140);
        spawnParticles(boss.x, boss.y, '#e2e8f0', 10, 90);
        syncHud();

        if (boss.hp <= 0) {
          boss.state = 'cooled';
          bossPhase = 3;
          waterTimer = 999;
          lavaDrops = [];
          lavaPuddles = [];
          addScore(1500, boss.x, boss.y, '#fbbf24');
          spawnParticles(boss.x, boss.y, '#38bdf8', 32, 180);
          spawnBossGuards(levelCfg.guardCount || 2);
          Chompers.Audio.sfx.phaseTwo();
          showBanner('BOSS COOLED!! BEAT THE GUARDS!', `SPLASH ALL ${buckets.length} ROYAL LAVA GUARDS!`);
          setTimeout(() => {
            if (mode === 'playing') hideBanner();
          }, 2200);
          syncHud();
          saveRunState();
          return;
        }
      }

      if (remove) {
        spawnParticles(s.x, s.y, '#7dd3fc', 5, 65);
        splashes.splice(i, 1);
      }
    }

    // Boss Lava Drops
    for (let i = lavaDrops.length - 1; i >= 0; i--) {
      const d = lavaDrops[i];
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.life -= dt;

      const t = posToTile(d.x, d.y);
      const outOfBounds = d.x < 0 || d.x > W || d.y < 0 || d.y > H;
      const hitWall = d.pierceWalls ? outOfBounds : isWall(t.c, t.r, false);

      if (Math.hypot(player.x - d.x, player.y - d.y) < (d.isFireball ? 18 : 16) && player.invulnTimer <= 0) {
        lavaDrops.splice(i, 1);
        triggerKnockout(Chompers.BUCKET_TYPES[0], true);
        return;
      }

      if (d.life <= 0 || hitWall) {
        if (bossPhase === 2 && !hitWall && !d.isFireball) {
          lavaPuddles.push({ x: d.x, y: d.y, radius: 14, life: 2.8 });
        }
        spawnParticles(d.x, d.y, d.isFireball ? '#e879f9' : '#f97316', 6, 70);
        lavaDrops.splice(i, 1);
      }
    }

    // Boss Magma Puddles
    for (let i = lavaPuddles.length - 1; i >= 0; i--) {
      const p = lavaPuddles[i];
      p.life -= dt;
      if (Math.hypot(player.x - p.x, player.y - p.y) < p.radius + 1 && player.invulnTimer <= 0) {
        triggerKnockout(Chompers.BUCKET_TYPES[1], true);
        return;
      }
      if (p.life <= 0) {
        lavaPuddles.splice(i, 1);
      }
    }
  }

  // --- KNOCK-OUT (LAVA POUR!) & STAGE CLEAR ---
  function triggerKnockout(bucketType, isBoss) {
    if (hasShield) {
      hasShield = false;
      player.invulnTimer = 2.0;
      Chompers.Audio.sfx.shieldBreak();
      spawnParticles(player.x, player.y, '#4ade80', 20, 140);
      floatTexts.push({ x: player.x, y: player.y - 12, text: '🛡️ SHIELD BLOCKED!', color: '#4ade80', life: 1.1, maxLife: 1.1 });
      syncHud();
      return;
    }
    mode = 'knockout';
    knockoutAnim = {
      x: player.x,
      y: player.y,
      bucketType,
      isBoss,
      elapsed: 0,
      duration: 0.85
    };
    Chompers.Audio.sfx.lavaPour();
    spawnParticles(player.x, player.y - 6, '#f97316', 14, 95);
    spawnParticles(player.x, player.y - 6, '#fde047', 8, 70);
  }

  function finishKnockout() {
    lives--;
    syncHud();
    if (lives <= 0) {
      mode = 'gameover';
      clearRunState();
      Chompers.Audio.setBgm('none');
      elGoScore.textContent = score.toLocaleString();
      elGoHigh.textContent = highScore.toLocaleString();
      elGoMsg.textContent = levelCfg.isBoss
        ? 'King Lava Bucket toasted your chompers! Try again!'
        : `The lava buckets got you on Stage ${levelCfg.id}!`;
      overlayGameOver.classList.remove('hidden');
      return;
    }

    // Respawn Weird Guy with brief invincibility & clear immediate hazards
    player.x = player.spawnX;
    player.y = player.spawnY;
    player.dir = { x: 1, y: 0 };
    player.nextDir = { x: 1, y: 0 };
    player.invulnTimer = 3.2;
    lavaDrops = [];
    lavaPuddles = [];

    // Nudge any bucket that is right on top of spawn
    buckets.forEach((b) => {
      if (Math.hypot(b.x - player.x, b.y - player.y) < TILE * 3.5 && b.state !== 'pen') {
        b.x = b.exitX;
        b.y = b.exitY;
      }
    });

    knockoutAnim = null;
    mode = 'playing';
    saveRunState();
  }

  function completeStage() {
    mode = 'stageclear';
    stageClearTimer = 2.1;
    Chompers.Audio.setBgm('none');

    const nextUnlock = Math.min(Chompers.LEVELS.length, levelCfg.id + 1);
    if (nextUnlock > unlockedStage) {
      unlockedStage = nextUnlock;
      saveProgress();
    }

    const isFinalStage = currentLevelIdx === Chompers.LEVELS.length - 1;
    if (isFinalStage) {
      clearRunState();
      Chompers.Audio.sfx.victory();
      showBanner('CAMPAIGN COMPLETE!!', 'KING LAVA BUCKET & ALL GUARDS DEFEATED!!');
    } else if (levelCfg.isBoss) {
      Chompers.Audio.sfx.stageClear();
      showBanner('GUARDS DEFEATED!!', 'WAIT... KING LAVA BUCKET IS REHEATING!!');
    } else {
      Chompers.Audio.sfx.stageClear();
      showBanner(`STAGE ${levelCfg.id} CLEAR!`, 'GET READY FOR THE NEXT MAZE!');
    }
  }

  // --- MAIN UPDATE ---
  function update(dt) {
    elapsedTime += dt;

    // Update particles & floating texts in all active visual modes
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const ft = floatTexts[i];
      ft.y -= 28 * dt;
      ft.life -= dt;
      if (ft.life <= 0) floatTexts.splice(i, 1);
    }

    if (mode === 'ready') {
      readyTimer -= dt;
      if (readyTimer <= 0) {
        mode = 'playing';
        hideBanner();
      }
      return;
    }

    if (mode === 'knockout' && knockoutAnim) {
      knockoutAnim.elapsed += dt;
      if (knockoutAnim.elapsed >= knockoutAnim.duration) {
        finishKnockout();
      }
      return;
    }

    if (mode === 'stageclear') {
      stageClearTimer -= dt;
      if (stageClearTimer <= 0) {
        hideBanner();
        if (currentLevelIdx < Chompers.LEVELS.length - 1) {
          const wasBoss = levelCfg.isBoss;
          const prevStageId = levelCfg.id;
          const nextIdx = currentLevelIdx + 1;
          // Reset lives/hearts to full after completing any level (4 normal, 3 boss)
          lives = maxLivesFor(Chompers.LEVELS[nextIdx]);
          if (wasBoss) {
            const obsidianKey = levelCfg.obsidianCutscene || 'bossObsidian1';
            startCutscene(obsidianKey, () => loadStage(nextIdx, false));
          } else if (Chompers.LEVELS[nextIdx].isBoss) {
            startCutscene(Chompers.LEVELS[nextIdx].bossCutscene || 'boss', () => loadStage(nextIdx, false));
          } else {
            loadStage(nextIdx, false);
          }
        } else {
          // Campaign Victory!
          startCutscene('victory', () => showTitleScreen());
        }
      }
      return;
    }

    if (mode !== 'playing') return;

    autoSaveTimer += dt;
    if (autoSaveTimer >= 1.0) {
      autoSaveTimer = 0;
      saveRunState();
    }

    if (splashCooldown > 0) splashCooldown = Math.max(0, splashCooldown - dt);

    // Stage 6+ Power-Up timers & spawning
    let puHudDirty = false;
    if (speedTimer > 0) {
      const prev = Math.ceil(speedTimer);
      speedTimer = Math.max(0, speedTimer - dt);
      if (Math.ceil(speedTimer) !== prev) puHudDirty = true;
    }
    if (magnetTimer > 0) {
      const prev = Math.ceil(magnetTimer);
      magnetTimer = Math.max(0, magnetTimer - dt);
      if (Math.ceil(magnetTimer) !== prev) puHudDirty = true;
    }
    if (puHudDirty) syncHud();

    if (levelCfg.id >= 6 && !powerUpItem) {
      powerUpSpawnTimer -= dt;
      if (powerUpSpawnTimer <= 0) {
        spawnPowerUp();
      }
    }

    // Water power countdown (non-boss or boss phase 1)
    if (waterTimer > 0 && !(levelCfg.isBoss && bossPhase >= 2)) {
      waterTimer -= dt;
      if (waterTimer <= 0) {
        waterTimer = 0;
        buckets.forEach((b) => {
          if (b.state === 'frightened') b.state = 'chase';
        });
        if (!levelCfg.isBoss) {
          Chompers.Audio.setBgm('normal');
        }
      }
      syncHud();
    }

    updatePlayer(dt);
    if (mode !== 'playing') return;

    if (levelCfg.isBoss) {
      if (bossPhase === 3) {
        updateBuckets(dt);
      } else {
        updateBoss(dt);
      }
    } else {
      updateBuckets(dt);
    }
    if (mode !== 'playing') return;

    updateProjectiles(dt);
  }

  // --- RENDERING ---
  function drawMaze() {
    ctx.fillStyle = levelCfg.floorTint;
    ctx.fillRect(0, 0, W, H);

    // Subtle arcade grid glow on floor
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
    ctx.lineWidth = 1;
    for (let i = 1; i < COLS; i++) {
      ctx.beginPath();
      ctx.moveTo(i * TILE, 0);
      ctx.lineTo(i * TILE, H);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * TILE);
      ctx.lineTo(W, i * TILE);
      ctx.stroke();
    }

    // Neon walls
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const ch = grid[r][c];
        const x = c * TILE;
        const y = r * TILE;
        if (ch === '#') {
          ctx.fillStyle = levelCfg.wallFill;
          ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);
          ctx.strokeStyle = levelCfg.wallColor;
          ctx.lineWidth = 2;
          ctx.shadowColor = levelCfg.wallColor;
          ctx.shadowBlur = 7;
          ctx.strokeRect(x + 3, y + 3, TILE - 6, TILE - 6);
          ctx.shadowBlur = 0;
        } else if (ch === '-') {
          // Bucket pen neon gate
          ctx.strokeStyle = '#fb923c';
          ctx.lineWidth = 4;
          ctx.shadowColor = '#f97316';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.moveTo(x + 2, y + TILE / 2);
          ctx.lineTo(x + TILE - 2, y + TILE / 2);
          ctx.stroke();
          ctx.shadowBlur = 0;
        } else if (ch === '.') {
          Chompers.Sprites.drawChocolate(ctx, x + TILE / 2, y + TILE / 2);
        } else if (ch === 'O') {
          Chompers.Sprites.drawBigChocolate(ctx, x + TILE / 2, y + TILE / 2, elapsedTime);
        }
      }
    }
  }

  function render() {
    drawMaze();

    // Bonus treat
    if (bonusItem) {
      Chompers.Sprites.drawBonusTreat(ctx, bonusItem.x, bonusItem.y, bonusItem.type, elapsedTime);
    }

    // Stage 6+ Power-Up orb
    if (powerUpItem) {
      Chompers.Sprites.drawPowerUp(ctx, powerUpItem.x, powerUpItem.y, powerUpItem.type, elapsedTime);
    }

    // Lava puddles
    for (const p of lavaPuddles) {
      Chompers.Sprites.drawLavaPuddle(ctx, p, elapsedTime);
    }

    // Lava drops & Emperor wall-piercing fireballs
    for (const d of lavaDrops) {
      if (d.isFireball) {
        Chompers.Sprites.drawFireball(ctx, d, elapsedTime);
      } else {
        Chompers.Sprites.drawLavaDrop(ctx, d, elapsedTime);
      }
    }

    // Water splashes
    for (const s of splashes) {
      Chompers.Sprites.drawWaterSplash(ctx, s, elapsedTime);
    }

    // Knock-out animation OR normal Weird Guy + enemies
    if (mode === 'knockout' && knockoutAnim) {
      Chompers.Sprites.drawLavaPourKnockout(ctx, knockoutAnim, elapsedTime);
    } else if (player) {
      const waterActive = waterTimer > 0 || (levelCfg.isBoss && bossPhase >= 2);
      const waterFlashing = !(levelCfg.isBoss && bossPhase >= 2) && waterTimer > 0 && waterTimer < 2.2;
      Chompers.Sprites.drawWeirdGuy(ctx, player.x, player.y, {
        dir: player.dir,
        chompPhase: player.chompPhase,
        waterActive,
        waterFlashing,
        hasShield,
        speedActive: speedTimer > 0,
        magnetActive: magnetTimer > 0,
        invuln: player.invulnTimer > 0,
        time: elapsedTime
      });
    }

    // Buckets
    for (const b of buckets) {
      Chompers.Sprites.drawLavaBucket(ctx, b.x, b.y, {
        type: b.type,
        state: b.state === 'pen' || b.state === 'exiting' ? 'chase' : b.state,
        flashing: waterTimer > 0 && waterTimer < 2.2,
        time: elapsedTime
      });
    }

    // Boss teleport warning ring (Magma Phantom & Cosmic Overlord)
    if (boss && boss.teleportTarget && boss.state !== 'cooled') {
      ctx.save();
      ctx.translate(boss.teleportTarget.x, boss.teleportTarget.y);
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(0, 0, 22 + Math.sin(elapsedTime * 22) * 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Boss (King, Emperor, Phantom, Titan, or Overlord!)
    if (boss) {
      const variant = levelCfg.bossVariant || (levelCfg.isEmperor ? 'emperor' : 'king');
      const scaleMap = { king: 1.85, phantom: 1.9, emperor: 2.05, titan: 2.15, overlord: 2.2 };
      const bossFlash = boss.hitFlash > 0 && Math.floor(elapsedTime * 30) % 2 === 0;
      Chompers.Sprites.drawLavaBucket(ctx, boss.x, boss.y, {
        type: variant === 'phantom' ? Chompers.BUCKET_TYPES[2] : Chompers.BUCKET_TYPES[0],
        state: boss.state === 'cooled' ? 'cooled' : (bossFlash ? 'frightened' : 'chase'),
        flashing: bossFlash,
        scale: scaleMap[variant] || 1.85,
        isBoss: true,
        isEmperor: Boolean(levelCfg.isEmperor),
        bossVariant: variant,
        bossHpRatio: boss.hp / boss.maxHp,
        time: elapsedTime
      });
    }

    // Particles
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating score popups
    for (const ft of floatTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = "900 14px 'Trebuchet MS', sans-serif";
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#1e1b24';
      ctx.lineWidth = 3.5;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  function loop(ts) {
    if (!lastFrameTs) lastFrameTs = ts;
    const dt = Math.min(0.05, (ts - lastFrameTs) / 1000);
    lastFrameTs = ts;

    update(dt);
    render();
    global.requestAnimationFrame(loop);
  }

  // --- UI & NAVIGATION ---
  function showTitleScreen() {
    if (mode === 'playing' || mode === 'paused') {
      saveRunState();
    }
    mode = 'title';
    Chompers.Audio.setBgm('none');
    hideAllOverlays();
    hideBanner();
    updateContinueButton();
    overlayTitle.classList.remove('hidden');
    syncHud();
  }

  function buildStageSelect() {
    elStageGrid.innerHTML = '';
    Chompers.LEVELS.forEach((lvl, idx) => {
      const unlocked = lvl.id <= unlockedStage;
      const btn = document.createElement('button');
      btn.className = 'stage-btn';
      btn.disabled = !unlocked;
      btn.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px;">
          <span class="stage-swatch" style="background:${lvl.wallColor};box-shadow:0 0 8px ${lvl.wallColor};"></span>
          <div>
            <div class="stage-btn-name">Stage ${lvl.id}: ${lvl.name}${lvl.isBoss ? ' 👑' : ''}</div>
            <div class="stage-btn-desc">${unlocked ? lvl.subtitle : 'Beat previous stage to unlock'}</div>
          </div>
        </div>
        <span>${unlocked ? '▶' : '🔒'}</span>
      `;
      btn.addEventListener('click', () => {
        Chompers.Audio.sfx.unlock();
        if (lvl.id === 1) {
          startCutscene('intro', () => loadStage(0, true));
        } else if (lvl.isBoss) {
          startCutscene(lvl.bossCutscene || 'boss', () => loadStage(idx, true));
        } else {
          loadStage(idx, true);
        }
      });
      elStageGrid.appendChild(btn);
    });
  }

  function togglePause() {
    if (mode === 'playing') {
      mode = 'paused';
      overlayPause.classList.remove('hidden');
    } else if (mode === 'paused') {
      mode = 'playing';
      overlayPause.classList.add('hidden');
    }
  }

  function updateMuteIcon() {
    btnMute.textContent = Chompers.Audio.isMuted() ? '🔇' : '🔊';
  }

  // --- INPUT HANDLERS ---
  const heldDirs = [];
  function keyToDir(key) {
    if (key === 'arrowup' || key === 'w') return 'up';
    if (key === 'arrowdown' || key === 's') return 'down';
    if (key === 'arrowleft' || key === 'a') return 'left';
    if (key === 'arrowright' || key === 'd') return 'right';
    return null;
  }

  function setDesiredDir(dirKey) {
    const d = DIRS[dirKey];
    if (!d || !player) return;
    player.nextDir = { ...d };
  }

  global.addEventListener('keydown', (e) => {
    Chompers.Audio.sfx.unlock();
    const key = e.key.toLowerCase();

    if (mode === 'cutscene') {
      if (key === ' ' || key === 'enter' || key === 'arrowright') {
        e.preventDefault();
        advanceCutscene();
      } else if (key === 'escape') {
        e.preventDefault();
        finishCutscene();
      }
      return;
    }

    if (key === 'm') {
      Chompers.Audio.toggleMute();
      updateMuteIcon();
      return;
    }

    if (key === 'p' || key === 'escape') {
      if (mode === 'playing' || mode === 'paused') {
        e.preventDefault();
        togglePause();
      }
      return;
    }

    const dir = keyToDir(key);
    if (dir) {
      e.preventDefault();
      const idx = heldDirs.indexOf(dir);
      if (idx !== -1) heldDirs.splice(idx, 1);
      heldDirs.push(dir);
      setDesiredDir(dir);
    } else if (key === ' ' || key === 'z') {
      e.preventDefault();
      triggerWaterSplash();
    }
  });

  global.addEventListener('keyup', (e) => {
    const dir = keyToDir(e.key.toLowerCase());
    if (!dir) return;
    const idx = heldDirs.indexOf(dir);
    if (idx !== -1) heldDirs.splice(idx, 1);
    if (heldDirs.length > 0) {
      setDesiredDir(heldDirs[heldDirs.length - 1]);
    }
  });

  global.addEventListener('blur', () => {
    heldDirs.length = 0;
  });

  // Swipe controls on canvas frame
  let touchStartX = 0;
  let touchStartY = 0;
  canvasFrame.addEventListener('touchstart', (e) => {
    Chompers.Audio.sfx.unlock();
    if (!e.touches.length) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  canvasFrame.addEventListener('touchmove', (e) => {
    if (!e.touches.length || mode !== 'playing') return;
    const dx = e.touches[0].clientX - touchStartX;
    const dy = e.touches[0].clientY - touchStartY;
    if (Math.hypot(dx, dy) > 14) {
      if (Math.abs(dx) > Math.abs(dy)) {
        setDesiredDir(dx > 0 ? 'right' : 'left');
      } else {
        setDesiredDir(dy > 0 ? 'down' : 'up');
      }
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }
  }, { passive: true });

  // On-screen D-Pad + Splash button
  document.querySelectorAll('.dpad-btn[data-dir]').forEach((btn) => {
    const dir = btn.getAttribute('data-dir');
    const handler = (e) => {
      e.preventDefault();
      Chompers.Audio.sfx.unlock();
      setDesiredDir(dir);
    };
    btn.addEventListener('pointerdown', handler);
  });

  btnTouchSplash.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    Chompers.Audio.sfx.unlock();
    triggerWaterSplash();
  });

  // Auto-show touch controls on touch devices, plus manual HUD toggle
  const isTouchDevice = ('ontouchstart' in global) || (navigator.maxTouchPoints > 0);
  if (isTouchDevice) {
    elTouchControls.classList.remove('hidden');
    btnDpadToggle.classList.add('active');
  }
  btnDpadToggle.addEventListener('click', () => {
    elTouchControls.classList.toggle('hidden');
    btnDpadToggle.classList.toggle('active', !elTouchControls.classList.contains('hidden'));
  });

  // Buttons
  btnContinue.addEventListener('click', () => {
    Chompers.Audio.sfx.unlock();
    resumeSavedRun();
  });

  document.getElementById('btn-start-campaign').addEventListener('click', () => {
    Chompers.Audio.sfx.unlock();
    clearRunState();
    startCutscene('intro', () => loadStage(0, true));
  });

  const btnResetProgress = document.getElementById('btn-reset-progress');
  let resetConfirmArmed = false;
  function disarmResetBtn() {
    resetConfirmArmed = false;
    btnResetProgress.textContent = '🗑️ RESET PROGRESS';
  }

  document.getElementById('btn-stage-select').addEventListener('click', () => {
    Chompers.Audio.sfx.unlock();
    disarmResetBtn();
    buildStageSelect();
    overlayTitle.classList.add('hidden');
    overlayStages.classList.remove('hidden');
  });

  document.getElementById('btn-stages-back').addEventListener('click', () => {
    disarmResetBtn();
    overlayStages.classList.add('hidden');
    updateContinueButton();
    overlayTitle.classList.remove('hidden');
  });

  btnResetProgress.addEventListener('click', () => {
    Chompers.Audio.sfx.unlock();
    if (!resetConfirmArmed) {
      resetConfirmArmed = true;
      btnResetProgress.textContent = '⚠️ CONFIRM RESET?';
      return;
    }
    disarmResetBtn();
    unlockedStage = 1;
    highScore = 0;
    score = 0;
    lives = STARTING_LIVES;
    currentLevelIdx = 0;
    levelCfg = Chompers.LEVELS[0];
    grid = Chompers.LEVELS[0].map.map((row) => row.split(''));
    chocosLeft = 0;
    clearRunState();
    saveProgress();
    buildStageSelect();
    updateContinueButton();
    syncHud();
    Chompers.Audio.sfx.comicPop();
  });

  btnMute.addEventListener('click', () => {
    Chompers.Audio.toggleMute();
    updateMuteIcon();
  });

  btnPause.addEventListener('click', () => togglePause());
  document.getElementById('btn-resume').addEventListener('click', () => togglePause());
  document.getElementById('btn-restart-stage').addEventListener('click', () => {
    overlayPause.classList.add('hidden');
    loadStage(currentLevelIdx, false);
  });
  document.getElementById('btn-quit-title').addEventListener('click', () => showTitleScreen());

  document.getElementById('btn-retry-stage').addEventListener('click', () => {
    lives = maxLivesFor(levelCfg);
    loadStage(currentLevelIdx, false);
  });
  document.getElementById('btn-go-title').addEventListener('click', () => showTitleScreen());

  btnComicNext.addEventListener('click', () => advanceCutscene());
  btnComicSkip.addEventListener('click', () => finishCutscene());

  // Always flush progress on page refresh / tab switch
  global.addEventListener('beforeunload', () => saveRunState());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') saveRunState();
  });

  // --- INIT ---
  document.getElementById('title-hero-art').innerHTML = Chompers.Comics.renderTitleHeroSvg();
  updateMuteIcon();
  // Preload saved maze (or Stage 1) behind title screen so progress is visible right away
  const initialSave = readRunState();
  if (initialSave) {
    currentLevelIdx = initialSave.levelIdx;
    levelCfg = Chompers.LEVELS[currentLevelIdx];
    grid = initialSave.grid.map((row) => row.split(''));
    score = initialSave.score || 0;
    const cap = maxLivesFor(levelCfg);
    lives = Math.min(cap, initialSave.lives || cap);
    chocosLeft = initialSave.chocosLeft || 0;
  } else {
    grid = Chompers.LEVELS[0].map.map((row) => row.split(''));
  }
  updateContinueButton();
  syncHud();
  global.requestAnimationFrame(loop);
})(window);
