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
  const overlayCharSelect = document.getElementById('overlay-charselect');
  const overlayStages = document.getElementById('overlay-stages');
  const overlayPractice = document.getElementById('overlay-practice');
  const overlayPause = document.getElementById('overlay-pause');
  const overlayGameOver = document.getElementById('overlay-gameover');
  const overlayCutscene = document.getElementById('overlay-cutscene');

  const elCharSelectRows = document.getElementById('charselect-rows');
  const elCharSelectSub = document.getElementById('charselect-sub');
  const btnCharSelectDone = document.getElementById('btn-charselect-done');
  const elStageGrid = document.getElementById('stage-grid');
  const elPracticeGrid = document.getElementById('practice-grid');
  const elPracticeSub = document.getElementById('practice-sub');
  const btnPracticeTabLevels = document.getElementById('btn-practice-tab-levels');
  const btnPracticeTabBosses = document.getElementById('btn-practice-tab-bosses');
  const btnPausePractice = document.getElementById('btn-pause-practice');
  const btnGoPractice = document.getElementById('btn-go-practice');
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
  const btnMode1p = document.getElementById('btn-mode-1p');
  const btnMode2p = document.getElementById('btn-mode-2p');
  const btnMode3p = document.getElementById('btn-mode-3p');
  const btnMode4p = document.getElementById('btn-mode-4p');
  const elControlsLegend = document.getElementById('controls-legend');

  // --- PERSISTENCE ---
  const SAVE_KEY = 'chompers_run_v1';
  const VALID_CHARS = ['weird', 'interrupting', 'wrong', 'cabilo'];
  let highScore = 0;
  let unlockedStage = 1;
  let playerCount = 1;
  let playerChars = ['weird', 'interrupting', 'wrong', 'cabilo'];
  let isPracticeMode = false;
  let practiceTab = 'levels'; // 'levels' | 'bosses'
  let autoSaveTimer = 0;
  try {
    highScore = parseInt(localStorage.getItem('chompers_highscore') || '0', 10) || 0;
    unlockedStage = Math.max(1, Math.min(Chompers.LEVELS.length, parseInt(localStorage.getItem('chompers_unlocked') || '1', 10) || 1));
    const savedPc = parseInt(localStorage.getItem('chompers_player_count') || '0', 10);
    if (savedPc >= 1 && savedPc <= 4) playerCount = savedPc;
    else if (localStorage.getItem('chompers_two_player') === '1') playerCount = 2;
    const savedCharsRaw = localStorage.getItem('chompers_player_chars');
    if (savedCharsRaw) {
      const parsed = JSON.parse(savedCharsRaw);
      if (Array.isArray(parsed) && parsed.length === 4 && parsed.every((c) => VALID_CHARS.includes(c))) {
        playerChars = parsed;
      }
    }
  } catch (_) {}

  function saveProgress() {
    try {
      localStorage.setItem('chompers_highscore', String(highScore));
      localStorage.setItem('chompers_unlocked', String(unlockedStage));
      localStorage.setItem('chompers_player_count', String(playerCount));
      localStorage.setItem('chompers_player_chars', JSON.stringify(playerChars));
    } catch (_) {}
  }

  function saveRunState() {
    if (isPracticeMode) return;
    if (!player || !grid || grid.length !== ROWS) return;
    if (mode !== 'playing' && mode !== 'paused' && mode !== 'ready') return;
    try {
      const totalLives = activePlayers().reduce((sum, p) => sum + Math.max(0, p.lives || 0), 0);
      const payload = {
        levelIdx: currentLevelIdx,
        playerCount,
        playerChars: [...playerChars],
        score,
        lives: totalLives,
        totalChocos,
        chocosLeft,
        grid: grid.map((row) => row.join('')),
        player: {
          x: player.x,
          y: player.y,
          dir: player.dir,
          nextDir: player.nextDir,
          lives: player.lives
        },
        player2: player2 ? {
          x: player2.x,
          y: player2.y,
          dir: player2.dir,
          nextDir: player2.nextDir,
          lives: player2.lives
        } : null,
        player3: player3 ? {
          x: player3.x,
          y: player3.y,
          dir: player3.dir,
          nextDir: player3.nextDir,
          lives: player3.lives
        } : null,
        player4: player4 ? {
          x: player4.x,
          y: player4.y,
          dir: player4.dir,
          nextDir: player4.nextDir,
          lives: player4.lives
        } : null,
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
      const pc = saved.playerCount || (saved.twoPlayer ? 2 : 1);
      const tag = pc > 1 ? `${pc}P · ` : '';
      btnContinue.textContent = `▶ CONTINUE · ${tag}STAGE ${lvl.id} (${saved.chocosLeft} 🍫)`;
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
  const maxLivesFor = (cfg, count = playerCount, practice = isPracticeMode) => {
    if (cfg && cfg.id >= 61) {
      return practice ? 8 : 4;
    }
    const bonus20 = (cfg && cfg.id >= 20) ? 1 : 0;
    const bonus31 = (cfg && cfg.id >= 31) ? 1 : 0;
    const bonus60 = (cfg && cfg.id >= 60) ? 1 : 0;
    const perPlayer = (cfg && cfg.isBoss ? BOSS_LIVES : STARTING_LIVES) + bonus20 + bonus31 + bonus60;
    return practice ? perPlayer * 2 : perPlayer;
  };
  let lives = STARTING_LIVES;
  let totalChocos = 0;
  let chocosLeft = 0;
  let grid = [];
  let levelCfg = Chompers.LEVELS[0];

  let player = null;
  let player2 = null;
  let player3 = null;
  let player4 = null;
  let buckets = [];
  let boss = null;
  let bossPhase = 1;

  let waterTimer = 0;
  let waterMax = 8;
  let splashCooldown = 0;
  let splashCooldown2 = 0;
  let splashCooldown3 = 0;
  let splashCooldown4 = 0;
  let bucketCombo = 0;

  function activePlayers() {
    const list = [];
    if (player && player.lives > 0) list.push(player);
    if (player2 && player2.lives > 0) list.push(player2);
    if (player3 && player3.lives > 0) list.push(player3);
    if (player4 && player4.lives > 0) list.push(player4);
    return list;
  }

  function getNearestPlayer(x, y) {
    const list = activePlayers();
    if (!list.length) return player;
    let best = list[0];
    let bestD = Math.hypot(best.x - x, best.y - y);
    for (let i = 1; i < list.length; i++) {
      const d = Math.hypot(list[i].x - x, list[i].y - y);
      if (d < bestD) {
        bestD = d;
        best = list[i];
      }
    }
    return best;
  }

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

  let bannerTimer = null;
  function showBanner(title, sub, autoHideMs = 0) {
    if (bannerTimer) {
      clearTimeout(bannerTimer);
      bannerTimer = null;
    }
    elBannerTitle.textContent = title;
    elBannerSub.textContent = sub || '';
    elBanner.classList.remove('hidden');
    if (autoHideMs > 0) {
      bannerTimer = setTimeout(() => {
        bannerTimer = null;
        if (mode === 'playing') hideBanner();
      }, autoHideMs);
    }
  }

  function hideBanner() {
    if (bannerTimer) {
      clearTimeout(bannerTimer);
      bannerTimer = null;
    }
    elBanner.classList.add('hidden');
  }

  function hideAllOverlays() {
    overlayTitle.classList.add('hidden');
    overlayCharSelect.classList.add('hidden');
    overlayStages.classList.add('hidden');
    overlayPractice.classList.add('hidden');
    overlayPause.classList.add('hidden');
    overlayGameOver.classList.add('hidden');
    overlayCutscene.classList.add('hidden');
  }

  function syncHud() {
    elScore.textContent = score.toLocaleString();
    elHigh.textContent = highScore.toLocaleString();
    const perMax = maxLivesFor(levelCfg, playerCount);
    const inRun = mode !== 'title';
    const shieldLife = (inRun && hasShield) ? '<span class="shield-life" title="Bubble Shield">😬</span>' : '';
    const fmtLives = (n) => (n <= 0 ? '💀' : `${n <= 5 ? '😬'.repeat(n) : `😬×${n}`}${shieldLife}`);
    if (playerCount > 1) {
      const p1L = (inRun && player) ? player.lives : perMax;
      const p2L = (inRun && player2) ? player2.lives : perMax;
      const parts = [
        `P1:${fmtLives(p1L)}`,
        `P2:${fmtLives(p2L)}`
      ];
      if (playerCount >= 3) {
        const p3L = (inRun && player3) ? player3.lives : perMax;
        parts.push(`P3:${fmtLives(p3L)}`);
      }
      if (playerCount >= 4) {
        const p4L = (inRun && player4) ? player4.lives : perMax;
        parts.push(`P4:${fmtLives(p4L)}`);
      }
      elLives.innerHTML = parts.join(' ');
    } else {
      const p1L = (inRun && player) ? player.lives : perMax;
      elLives.innerHTML = fmtLives(p1L);
    }
    const prefix = isPracticeMode ? '🎯 PRACTICE · ' : '';
    elStageLabel.textContent = `${prefix}STAGE ${levelCfg.id} · ${levelCfg.name.toUpperCase()}`;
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
        const iconMap = {
          king: '👑',
          emperor: '👑',
          phantom: '👻',
          titan: '🌋',
          overlord: '🌌'
        };
        const cleanName = (levelCfg.name || 'KING LAVA BUCKET').replace(/!+$/, '').toUpperCase();
        elBossLabel.textContent = `${iconMap[variant] || '👑'} ${cleanName}`;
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
    const cs = Chompers.Comics.getCutscene(key, playerCount, playerChars);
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
    let playerSpawnTile = { c: 10, r: 15 };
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
          playerSpawnTile = { c, r };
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

    const perPlayerLives = maxLivesFor(levelCfg, playerCount);
    lives = perPlayerLives;

    player = {
      x: playerSpawn.x,
      y: playerSpawn.y,
      spawnX: playerSpawn.x,
      spawnY: playerSpawn.y,
      dir: { x: 1, y: 0 },
      nextDir: { x: 1, y: 0 },
      speed: levelCfg.playerSpeed * TILE,
      chompPhase: 0,
      invulnTimer: 0,
      lives: perPlayerLives,
      charId: playerChars[0],
      isPlayer2: false,
      isPlayer3: false,
      isPlayer4: false
    };

    const openAdj = [];
    for (const [dc, dr] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const nc = playerSpawnTile.c + dc;
      const nr = playerSpawnTile.r + dr;
      if (!isWall(nc, nr, false)) {
        openAdj.push(tileCenter(nc, nr));
      }
    }

    if (playerCount >= 2) {
      const p2Spawn = openAdj[0] || playerSpawn;
      player2 = {
        x: p2Spawn.x,
        y: p2Spawn.y,
        spawnX: p2Spawn.x,
        spawnY: p2Spawn.y,
        dir: { x: -1, y: 0 },
        nextDir: { x: -1, y: 0 },
        speed: levelCfg.playerSpeed * TILE,
        chompPhase: 0,
        invulnTimer: 0,
        lives: perPlayerLives,
        charId: playerChars[1],
        isPlayer2: true,
        isPlayer3: false,
        isPlayer4: false
      };
    } else {
      player2 = null;
    }

    if (playerCount >= 3) {
      const p3Spawn = openAdj[1] || openAdj[0] || playerSpawn;
      player3 = {
        x: p3Spawn.x,
        y: p3Spawn.y,
        spawnX: p3Spawn.x,
        spawnY: p3Spawn.y,
        dir: { x: 1, y: 0 },
        nextDir: { x: 1, y: 0 },
        speed: levelCfg.playerSpeed * TILE,
        chompPhase: 0,
        invulnTimer: 0,
        lives: perPlayerLives,
        charId: playerChars[2],
        isPlayer2: false,
        isPlayer3: true,
        isPlayer4: false
      };
    } else {
      player3 = null;
    }

    if (playerCount >= 4) {
      const p4Spawn = openAdj[2] || openAdj[1] || openAdj[0] || playerSpawn;
      player4 = {
        x: p4Spawn.x,
        y: p4Spawn.y,
        spawnX: p4Spawn.x,
        spawnY: p4Spawn.y,
        dir: { x: -1, y: 0 },
        nextDir: { x: -1, y: 0 },
        speed: levelCfg.playerSpeed * TILE,
        chompPhase: 0,
        invulnTimer: 0,
        lives: perPlayerLives,
        charId: playerChars[3],
        isPlayer2: false,
        isPlayer3: false,
        isPlayer4: true
      };
    } else {
      player4 = null;
    }

    waterTimer = 0;
    waterMax = levelCfg.waterDuration;
    splashCooldown = 0;
    splashCooldown2 = 0;
    splashCooldown3 = 0;
    splashCooldown4 = 0;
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
    const savedPc = saved.playerCount || (saved.twoPlayer ? 2 : 1);
    if (Array.isArray(saved.playerChars) && saved.playerChars.length === 4 && saved.playerChars.every((c) => VALID_CHARS.includes(c))) {
      playerChars = [...saved.playerChars];
    }
    if (savedPc >= 1 && savedPc <= 4) {
      playerCount = savedPc;
      syncModeUi();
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
      player.lives = typeof saved.player.lives === 'number'
        ? Math.max(0, Math.min(cap, saved.player.lives))
        : cap;
      player.invulnTimer = 2.0;
    }
    if (player2 && saved.player2) {
      player2.x = saved.player2.x;
      player2.y = saved.player2.y;
      player2.dir = { ...saved.player2.dir };
      player2.nextDir = { ...saved.player2.nextDir };
      player2.lives = typeof saved.player2.lives === 'number'
        ? Math.max(0, Math.min(cap, saved.player2.lives))
        : cap;
      player2.invulnTimer = 2.0;
    }
    if (player3 && saved.player3) {
      player3.x = saved.player3.x;
      player3.y = saved.player3.y;
      player3.dir = { ...saved.player3.dir };
      player3.nextDir = { ...saved.player3.nextDir };
      player3.lives = typeof saved.player3.lives === 'number'
        ? Math.max(0, Math.min(cap, saved.player3.lives))
        : cap;
      player3.invulnTimer = 2.0;
    }
    if (player4 && saved.player4) {
      player4.x = saved.player4.x;
      player4.y = saved.player4.y;
      player4.dir = { ...saved.player4.dir };
      player4.nextDir = { ...saved.player4.nextDir };
      player4.lives = typeof saved.player4.lives === 'number'
        ? Math.max(0, Math.min(cap, saved.player4.lives))
        : cap;
      player4.invulnTimer = 2.0;
    }
    lives = activePlayers().reduce((sum, p) => sum + p.lives, 0);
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

  // --- WATER SPLASH ACTION (AUTO-AIM + MANUAL FOR ALL CO-OP PLAYERS) ---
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

  function findWaterTarget(shooter = player) {
    if (!shooter) return null;
    if (levelCfg.isBoss && boss && bossPhase === 2 && boss.state !== 'cooled') {
      const dist = Math.hypot(boss.x - shooter.x, boss.y - shooter.y);
      if (dist <= TILE * 12 && hasLineOfSight(shooter.x, shooter.y, boss.x, boss.y)) {
        return { x: boss.x, y: boss.y };
      }
      return null;
    }

    let best = null;
    let bestDist = levelCfg.isBoss ? TILE * 11 : TILE * 8;
    for (const b of buckets) {
      if (b.state !== 'frightened' && b.state !== 'chase') continue;
      const d = Math.hypot(b.x - shooter.x, b.y - shooter.y);
      if (d < bestDist && hasLineOfSight(shooter.x, shooter.y, b.x, b.y)) {
        bestDist = d;
        best = { x: b.x, y: b.y };
      }
    }
    return best;
  }

  function fireWaterSplashAt(shooter, dx, dy, cooldown = 0.24) {
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    if (shooter === player4) splashCooldown4 = cooldown;
    else if (shooter === player3) splashCooldown3 = cooldown;
    else if (shooter === player2) splashCooldown2 = cooldown;
    else splashCooldown = cooldown;
    const speed = 14.5 * TILE;
    splashes.push({
      x: shooter.x + ux * 12,
      y: shooter.y + uy * 12,
      vx: ux * speed,
      vy: uy * speed,
      life: 0.72,
      radius: 16
    });
    Chompers.Audio.sfx.waterSplash();
    spawnParticles(shooter.x + ux * 14, shooter.y + uy * 14, '#7dd3fc', 7, 85);
  }

  function triggerWaterSplash(playerIdx = 0) {
    if (mode !== 'playing') return;
    const idx = playerIdx === true ? 1 : (playerIdx === false ? 0 : playerIdx);
    const shooter = idx === 3 ? player4 : (idx === 2 ? player3 : (idx === 1 ? player2 : player));
    if (!shooter || shooter.lives <= 0) return;
    const cd = idx === 3 ? splashCooldown4 : (idx === 2 ? splashCooldown3 : (idx === 1 ? splashCooldown2 : splashCooldown));
    const hasWater = waterTimer > 0 || (levelCfg.isBoss && bossPhase >= 2);
    if (!hasWater || cd > 0) return;

    const target = findWaterTarget(shooter);
    if (target) {
      fireWaterSplashAt(shooter, target.x - shooter.x, target.y - shooter.y, 0.24);
    } else {
      fireWaterSplashAt(shooter, shooter.dir.x, shooter.dir.y, 0.24);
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
  function updateSinglePlayer(p, dt) {
    if (!p) return;
    if (p.invulnTimer > 0) {
      p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    }

    let remaining = p.speed * (speedTimer > 0 ? 1.32 : 1) * dt;
    const tile = posToTile(p.x, p.y);
    const center = tileCenter(tile.c, tile.r);

    // 1. Instant 180-degree reversal anywhere in a corridor
    if (p.nextDir.x === -p.dir.x && p.nextDir.y === -p.dir.y) {
      p.dir = { ...p.nextDir };
    }

    // 2. Generous cornering assist (12px window around open intersections!)
    const wantsTurn = p.nextDir.x !== p.dir.x || p.nextDir.y !== p.dir.y;
    if (wantsTurn) {
      const canTurnHere = !isWall(tile.c + p.nextDir.x, tile.r + p.nextDir.y, false);
      if (canTurnHere) {
        const alongOffset = (p.x - center.x) * p.dir.x + (p.y - center.y) * p.dir.y;
        const distToCenter = Math.abs(alongOffset);
        const crossesCenter = alongOffset < 0 && (-alongOffset) <= remaining;
        if (distToCenter <= 12 || crossesCenter) {
          if (crossesCenter) {
            remaining = Math.max(0, remaining - (-alongOffset));
          }
          p.x = center.x;
          p.y = center.y;
          p.dir = { ...p.nextDir };
        }
      }
    }

    // 3. Smooth forward movement with zero wall-overshoot stutter
    const curTile = posToTile(p.x, p.y);
    const curCenter = tileCenter(curTile.c, curTile.r);
    const wallAhead = isWall(curTile.c + p.dir.x, curTile.r + p.dir.y, false);

    if (wallAhead) {
      const distAhead = (curCenter.x - p.x) * p.dir.x + (curCenter.y - p.y) * p.dir.y;
      if (distAhead > 0.5) {
        const move = Math.min(remaining, distAhead);
        p.x += p.dir.x * move;
        p.y += p.dir.y * move;
        p.chompPhase += dt * 18;
      } else {
        p.x = curCenter.x;
        p.y = curCenter.y;
      }
    } else {
      p.x += p.dir.x * remaining;
      p.y += p.dir.y * remaining;
      if (p.dir.x !== 0) {
        p.y += (curCenter.y - p.y) * Math.min(1, dt * 28);
      } else if (p.dir.y !== 0) {
        p.x += (curCenter.x - p.x) * Math.min(1, dt * 28);
      }
      p.chompPhase += dt * 18;
    }

    // Side tunnel wrap
    if (p.x < 0) p.x = W - 1;
    if (p.x >= W) p.x = 1;

    // Collect chocolates
    const cur = posToTile(p.x, p.y);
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
            if (Math.hypot(p.x - mp.x, p.y - mp.y) <= TILE * 2.3) {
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
    if (bonusItem && Math.hypot(p.x - bonusItem.x, p.y - bonusItem.y) < 18) {
      addScore(bonusItem.points, bonusItem.x, bonusItem.y, '#fbbf24');
      Chompers.Audio.sfx.bonus();
      spawnParticles(bonusItem.x, bonusItem.y, '#fbbf24', 16, 125);
      bonusItem = null;
    }

    // Collect Stage 6+ Power-Up
    if (powerUpItem && Math.hypot(p.x - powerUpItem.x, p.y - powerUpItem.y) < 20) {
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
    }
  }

  function updatePlayer(dt) {
    if (bonusItem) {
      bonusItem.life -= dt;
      if (bonusItem.life <= 0) bonusItem = null;
    }
    if (powerUpItem) {
      powerUpItem.life -= dt;
      if (powerUpItem.life <= 0) {
        powerUpItem = null;
        powerUpSpawnTimer = 12;
      }
    }
    for (const p of activePlayers()) {
      updateSinglePlayer(p, dt);
      if (mode !== 'playing') return;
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
          showBanner('PHASE 2: WATER POWER MAX!!', 'BLAST THE BOSS WITH WATER!', 1400);
          syncHud();
        }
      } else {
        completeStage();
      }
    }
  }

  function getBucketTarget(b) {
    const tp = getNearestPlayer(b.x, b.y) || player;
    const pTile = posToTile(tp.x, tp.y);
    const scatterMode = (aiWaveTimer % 22) < 9;
    if (scatterMode) return b.type.scatterTarget;

    if (b.type.id === 'chaser') {
      return pTile;
    }
    if (b.type.id === 'ambusher') {
      return {
        c: pTile.c + tp.dir.x * 4,
        r: pTile.r + tp.dir.y * 4
      };
    }
    if (b.type.id === 'flanker') {
      const chaser = buckets[0] || b;
      const cTile = posToTile(chaser.x, chaser.y);
      const aheadC = pTile.c + tp.dir.x * 2;
      const aheadR = pTile.r + tp.dir.y * 2;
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
      for (const p of activePlayers()) {
        const pDist = Math.hypot(p.x - b.x, p.y - b.y);
        if (b.state === 'frightened' && pDist < 23) {
          coolBucket(b);
          break;
        } else if (b.state !== 'frightened' && pDist < 16 && p.invulnTimer <= 0) {
          triggerKnockout(b.type, false, p);
          return;
        }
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
      { c: 10, r: 19 },
      { c: 1, r: 9 },
      { c: 19, r: 9 }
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

    // Smooth arena patrol + gentle homing toward nearest player
    const targetP = getNearestPlayer(boss.x, boss.y) || player;
    const speedMult = bossPhase === 2 ? 1.05 : 0.82;
    const dxToP = targetP.x - boss.x;
    const dyToP = targetP.y - boss.y;
    const distToP = Math.max(1, Math.hypot(dxToP, dyToP));

    // Gently steer velocity toward target player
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
          ].filter((s) => activePlayers().every((p) => Math.hypot(s.x - p.x, s.y - p.y) > TILE * 4.2));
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
        const baseAng = Math.atan2(targetP.y - boss.y, targetP.x - boss.x);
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
    for (const p of activePlayers()) {
      if (Math.hypot(p.x - boss.x, p.y - boss.y) < 25 && p.invulnTimer <= 0) {
        triggerKnockout(Chompers.BUCKET_TYPES[0], true, p);
        return;
      }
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
          showBanner('BOSS COOLED!! BEAT THE GUARDS!', `SPLASH ALL ${buckets.length} GUARDS!`, 1400);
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

      for (const p of activePlayers()) {
        if (Math.hypot(p.x - d.x, p.y - d.y) < (d.isFireball ? 18 : 16) && p.invulnTimer <= 0) {
          lavaDrops.splice(i, 1);
          triggerKnockout(Chompers.BUCKET_TYPES[0], true, p);
          return;
        }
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
      for (const pl of activePlayers()) {
        if (Math.hypot(pl.x - p.x, pl.y - p.y) < p.radius + 1 && pl.invulnTimer <= 0) {
          triggerKnockout(Chompers.BUCKET_TYPES[1], true, pl);
          return;
        }
      }
      if (p.life <= 0) {
        lavaPuddles.splice(i, 1);
      }
    }
  }

  // --- KNOCK-OUT (LAVA POUR!) & STAGE CLEAR ---
  function triggerKnockout(bucketType, isBoss, victim = player) {
    const hitP = victim || player;
    if (hasShield) {
      hasShield = false;
      hitP.invulnTimer = 2.0;
      Chompers.Audio.sfx.shieldBreak();
      spawnParticles(hitP.x, hitP.y, '#4ade80', 20, 140);
      floatTexts.push({ x: hitP.x, y: hitP.y - 12, text: '🛡️ SHIELD BLOCKED!', color: '#4ade80', life: 1.1, maxLife: 1.1 });
      syncHud();
      return;
    }
    mode = 'knockout';
    knockoutAnim = {
      x: hitP.x,
      y: hitP.y,
      victim: hitP,
      charId: hitP.charId,
      isPlayer2: hitP === player2,
      isPlayer3: hitP === player3,
      isPlayer4: hitP === player4,
      bucketType,
      isBoss,
      isPractice: isPracticeMode,
      elapsed: 0,
      duration: 0.85
    };
    Chompers.Audio.sfx.lavaPour();
    spawnParticles(hitP.x, hitP.y - 6, isPracticeMode ? '#0ea5e9' : '#f97316', 14, 95);
    spawnParticles(hitP.x, hitP.y - 6, isPracticeMode ? '#bae6fd' : '#fde047', 8, 70);
  }

  function finishKnockout() {
    const victim = (knockoutAnim && knockoutAnim.victim) || player;
    victim.lives = Math.max(0, (victim.lives || 1) - 1);
    lives = activePlayers().reduce((sum, p) => sum + p.lives, 0);
    syncHud();

    if (activePlayers().length === 0) {
      mode = 'gameover';
      if (!isPracticeMode) clearRunState();
      Chompers.Audio.setBgm('none');
      elGoScore.textContent = score.toLocaleString();
      elGoHigh.textContent = highScore.toLocaleString();
      elGoMsg.textContent = levelCfg.isBoss
        ? 'The boss toasted your team! Try again!'
        : `The buckets got you on Stage ${levelCfg.id}!`;
      btnGoPractice.classList.toggle('hidden', !isPracticeMode);
      overlayGameOver.classList.remove('hidden');
      return;
    }

    if (victim.lives > 0) {
      // Respawn the hit player with brief invincibility & clear immediate hazards
      victim.x = victim.spawnX;
      victim.y = victim.spawnY;
      victim.dir = (victim.isPlayer2 || victim.isPlayer4) ? { x: -1, y: 0 } : { x: 1, y: 0 };
      victim.nextDir = { ...victim.dir };
      victim.invulnTimer = 3.2;
      // Nudge any bucket that is right on top of respawn
      buckets.forEach((b) => {
        if (Math.hypot(b.x - victim.x, b.y - victim.y) < TILE * 3.5 && b.state !== 'pen') {
          b.x = b.exitX;
          b.y = b.exitY;
        }
      });
    } else {
      const label = victim.isPlayer4 ? 'P4 KO!' : (victim.isPlayer3 ? 'P3 KO!' : (victim.isPlayer2 ? 'P2 KO!' : 'P1 KO!'));
      floatTexts.push({ x: victim.x, y: victim.y - 14, text: `💀 ${label}`, color: '#f87171', life: 1.4, maxLife: 1.4 });
    }

    lavaDrops = [];
    lavaPuddles = [];
    knockoutAnim = null;
    mode = 'playing';
    saveRunState();
  }

  function completeStage() {
    mode = 'stageclear';
    stageClearTimer = 2.1;
    Chompers.Audio.setBgm('none');

    if (isPracticeMode) {
      Chompers.Audio.sfx.stageClear();
      showBanner(
        levelCfg.isBoss ? 'BOSS PRACTICE CLEAR!!' : 'PRACTICE CLEAR!!',
        'RETURNING TO PRACTICE MENU...'
      );
      return;
    }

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
        if (isPracticeMode) {
          showPracticeScreen();
          return;
        }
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
    if (splashCooldown2 > 0) splashCooldown2 = Math.max(0, splashCooldown2 - dt);
    if (splashCooldown3 > 0) splashCooldown3 = Math.max(0, splashCooldown3 - dt);
    if (splashCooldown4 > 0) splashCooldown4 = Math.max(0, splashCooldown4 - dt);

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

    // Knock-out animation + active Weird Guy (P1) & Interrupting Guy (P2)
    if (mode === 'knockout' && knockoutAnim) {
      Chompers.Sprites.drawLavaPourKnockout(ctx, knockoutAnim, elapsedTime);
    }
    const waterActive = waterTimer > 0 || (levelCfg.isBoss && bossPhase >= 2);
    const waterFlashing = !(levelCfg.isBoss && bossPhase >= 2) && waterTimer > 0 && waterTimer < 2.2;
    for (const p of activePlayers()) {
      if (mode === 'knockout' && knockoutAnim && knockoutAnim.victim === p) continue;
      Chompers.Sprites.drawWeirdGuy(ctx, p.x, p.y, {
        dir: p.dir,
        chompPhase: p.chompPhase,
        waterActive,
        waterFlashing,
        hasShield,
        speedActive: speedTimer > 0,
        magnetActive: magnetTimer > 0,
        invuln: p.invulnTimer > 0,
        charId: p.charId,
        isInterruptingGuy: Boolean(p.isPlayer2),
        isWrongGuy: Boolean(p.isPlayer3),
        isCabilo: Boolean(p.isPlayer4),
        time: elapsedTime
      });
    }

    // Buckets
    for (const b of buckets) {
      Chompers.Sprites.drawLavaBucket(ctx, b.x, b.y, {
        type: b.type,
        state: b.state === 'pen' || b.state === 'exiting' ? 'chase' : b.state,
        flashing: waterTimer > 0 && waterTimer < 2.2,
        isPractice: isPracticeMode,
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
        isPractice: isPracticeMode,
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
    isPracticeMode = false;
    mode = 'title';
    Chompers.Audio.setBgm('none');
    hideAllOverlays();
    hideBanner();
    updateContinueButton();
    overlayTitle.classList.remove('hidden');
    syncHud();
  }

  function showPracticeScreen(tab = practiceTab) {
    practiceTab = tab;
    mode = 'title';
    Chompers.Audio.setBgm('none');
    hideAllOverlays();
    hideBanner();
    buildPracticeMenu();
    overlayPractice.classList.remove('hidden');
    syncHud();
  }

  function buildPracticeMenu() {
    elPracticeGrid.innerHTML = '';
    const isBossTab = practiceTab === 'bosses';
    btnPracticeTabLevels.classList.toggle('active', !isBossTab);
    btnPracticeTabLevels.setAttribute('aria-selected', String(!isBossTab));
    btnPracticeTabBosses.classList.toggle('active', isBossTab);
    btnPracticeTabBosses.setAttribute('aria-selected', String(isBossTab));
    elPracticeSub.textContent = isBossTab
      ? 'Choose any boss fight to practice straight away!'
      : `Choose any of the ${Chompers.LEVELS.length} stages to practice — won't change campaign progress!`;

    const variantIcon = {
      king: '👑',
      emperor: '🔥👑',
      phantom: '👻',
      titan: '🌋',
      overlord: '🌌'
    };

    Chompers.LEVELS.forEach((lvl, idx) => {
      if (isBossTab && !lvl.isBoss) return;
      const btn = document.createElement('button');
      btn.className = 'stage-btn';
      const variant = lvl.bossVariant || (lvl.isEmperor ? 'emperor' : 'king');
      const icon = lvl.isBoss ? (variantIcon[variant] || '👑') : '';
      const meta = lvl.isBoss
        ? `${lvl.bossMaxHp || 14} HP · ${lvl.guardCount || 2} Guards · ${lvl.subtitle}`
        : lvl.subtitle;
      btn.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px;">
          <span class="stage-swatch" style="background:${lvl.wallColor};box-shadow:0 0 8px ${lvl.wallColor};"></span>
          <div>
            <div class="stage-btn-name">${isBossTab ? `${icon} ${lvl.name} (Stage ${lvl.id})` : `Stage ${lvl.id}: ${lvl.name}${lvl.isBoss ? ' 👑' : ''}`}</div>
            <div class="stage-btn-desc">${meta}</div>
          </div>
        </div>
        <span>🎯</span>
      `;
      btn.addEventListener('click', () => {
        Chompers.Audio.sfx.unlock();
        isPracticeMode = true;
        loadStage(idx, true);
      });
      elPracticeGrid.appendChild(btn);
    });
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
        isPracticeMode = false;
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
      btnPausePractice.classList.toggle('hidden', !isPracticeMode);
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
  const heldDirs2 = [];
  const heldDirs3 = [];
  const heldDirs4 = [];
  function keyToArrowDir(key) {
    if (key === 'arrowup') return 'up';
    if (key === 'arrowdown') return 'down';
    if (key === 'arrowleft') return 'left';
    if (key === 'arrowright') return 'right';
    return null;
  }
  function keyToWasdDir(key) {
    if (key === 'w') return 'up';
    if (key === 's') return 'down';
    if (key === 'a') return 'left';
    if (key === 'd') return 'right';
    return null;
  }
  function keyToIjklDir(key) {
    if (key === 'i') return 'up';
    if (key === 'k') return 'down';
    if (key === 'j') return 'left';
    if (key === 'l') return 'right';
    return null;
  }
  function keyToP4Dir(key, code) {
    if (key === 't' || code === 'Numpad8') return 'up';
    if (key === 'g' || code === 'Numpad5') return 'down';
    if (key === 'f' || code === 'Numpad4') return 'left';
    if (key === 'h' || code === 'Numpad6') return 'right';
    return null;
  }

  function setDesiredDir(dirKey, playerIdx = 0) {
    const d = DIRS[dirKey];
    const idx = playerIdx === true ? 1 : (playerIdx === false ? 0 : playerIdx);
    const target = idx === 3 ? player4 : (idx === 2 ? player3 : (idx === 1 ? player2 : player));
    if (!d || !target) return;
    target.nextDir = { ...d };
  }

  function charDisplayName(charId) {
    const found = (Chompers.Comics.CHARACTERS || []).find((c) => c.id === charId);
    return found ? found.name : 'Weird Guy';
  }

  function syncModeUi() {
    btnMode1p.classList.toggle('active', playerCount === 1);
    btnMode2p.classList.toggle('active', playerCount === 2);
    btnMode3p.classList.toggle('active', playerCount === 3);
    btnMode4p.classList.toggle('active', playerCount === 4);
    document.getElementById('title-hero-art').innerHTML = Chompers.Comics.renderTitleHeroSvg(playerCount, playerChars);
    if (elControlsLegend) {
      const n1 = charDisplayName(playerChars[0]);
      const n2 = charDisplayName(playerChars[1]);
      const n3 = charDisplayName(playerChars[2]);
      const n4 = charDisplayName(playerChars[3]);
      if (playerCount === 4) {
        elControlsLegend.innerHTML =
          `<span><strong>P1 (${n1}):</strong> Arrows + Space</span>` +
          `<span><strong>P2 (${n2}):</strong> WASD + E</span>` +
          `<span><strong>P3 (${n3}):</strong> IJKL + O/U</span>` +
          `<span><strong>P4 (${n4}):</strong> TFGH / Num8456 + R/Y</span>`;
      } else if (playerCount === 3) {
        elControlsLegend.innerHTML =
          `<span><strong>P1 (${n1}):</strong> Arrows + Space</span>` +
          `<span><strong>P2 (${n2}):</strong> WASD + E</span>` +
          `<span><strong>P3 (${n3}):</strong> IJKL + O / U</span>`;
      } else if (playerCount === 2) {
        elControlsLegend.innerHTML =
          `<span><strong>P1 (${n1}):</strong> Arrows + Space</span>` +
          `<span><strong>P2 (${n2}):</strong> WASD + E / Shift</span>` +
          '<span><strong>Pause:</strong> P · <strong>Mute:</strong> M</span>';
      } else {
        elControlsLegend.innerHTML =
          `<span><strong>P1 (${n1}):</strong> Arrows / WASD / Swipe</span>` +
          '<span><strong>Water Splash:</strong> Space / Splash Button</span>' +
          '<span><strong>Pause:</strong> P · <strong>Mute:</strong> M</span>';
      }
    }
  }

  global.addEventListener('keydown', (e) => {
    Chompers.Audio.sfx.unlock();
    const key = e.key.toLowerCase();
    const code = e.code || '';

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

    const arrowDir = keyToArrowDir(key);
    const wasdDir = keyToWasdDir(key);
    const ijklDir = keyToIjklDir(key);
    const p4Dir = keyToP4Dir(key, code);

    if (playerCount >= 2) {
      if (arrowDir) {
        e.preventDefault();
        const idx = heldDirs.indexOf(arrowDir);
        if (idx !== -1) heldDirs.splice(idx, 1);
        heldDirs.push(arrowDir);
        setDesiredDir(arrowDir, 0);
      } else if (wasdDir) {
        e.preventDefault();
        const idx = heldDirs2.indexOf(wasdDir);
        if (idx !== -1) heldDirs2.splice(idx, 1);
        heldDirs2.push(wasdDir);
        setDesiredDir(wasdDir, 1);
      } else if (playerCount >= 3 && ijklDir) {
        e.preventDefault();
        const idx = heldDirs3.indexOf(ijklDir);
        if (idx !== -1) heldDirs3.splice(idx, 1);
        heldDirs3.push(ijklDir);
        setDesiredDir(ijklDir, 2);
      } else if (playerCount >= 4 && p4Dir) {
        e.preventDefault();
        const idx = heldDirs4.indexOf(p4Dir);
        if (idx !== -1) heldDirs4.splice(idx, 1);
        heldDirs4.push(p4Dir);
        setDesiredDir(p4Dir, 3);
      } else if (key === ' ' || key === 'enter') {
        e.preventDefault();
        triggerWaterSplash(0);
      } else if (key === 'e' || key === 'q' || key === 'shift' || (playerCount < 4 && key === 'f')) {
        e.preventDefault();
        triggerWaterSplash(1);
      } else if (playerCount >= 3 && (key === 'o' || key === 'u' || (playerCount < 4 && key === 'h'))) {
        e.preventDefault();
        triggerWaterSplash(2);
      } else if (playerCount >= 4 && (key === 'r' || key === 'y' || code === 'Numpad0' || code === 'Numpad7')) {
        e.preventDefault();
        triggerWaterSplash(3);
      }
    } else {
      const dir = arrowDir || wasdDir;
      if (dir) {
        e.preventDefault();
        const idx = heldDirs.indexOf(dir);
        if (idx !== -1) heldDirs.splice(idx, 1);
        heldDirs.push(dir);
        setDesiredDir(dir, 0);
      } else if (key === ' ' || key === 'z') {
        e.preventDefault();
        triggerWaterSplash(0);
      }
    }
  });

  global.addEventListener('keyup', (e) => {
    const key = e.key.toLowerCase();
    const code = e.code || '';
    const arrowDir = keyToArrowDir(key);
    const wasdDir = keyToWasdDir(key);
    const ijklDir = keyToIjklDir(key);
    const p4Dir = keyToP4Dir(key, code);
    if (playerCount >= 2) {
      if (arrowDir) {
        const idx = heldDirs.indexOf(arrowDir);
        if (idx !== -1) heldDirs.splice(idx, 1);
        if (heldDirs.length > 0) setDesiredDir(heldDirs[heldDirs.length - 1], 0);
      } else if (wasdDir) {
        const idx = heldDirs2.indexOf(wasdDir);
        if (idx !== -1) heldDirs2.splice(idx, 1);
        if (heldDirs2.length > 0) setDesiredDir(heldDirs2[heldDirs2.length - 1], 1);
      } else if (playerCount >= 3 && ijklDir) {
        const idx = heldDirs3.indexOf(ijklDir);
        if (idx !== -1) heldDirs3.splice(idx, 1);
        if (heldDirs3.length > 0) setDesiredDir(heldDirs3[heldDirs3.length - 1], 2);
      } else if (playerCount >= 4 && p4Dir) {
        const idx = heldDirs4.indexOf(p4Dir);
        if (idx !== -1) heldDirs4.splice(idx, 1);
        if (heldDirs4.length > 0) setDesiredDir(heldDirs4[heldDirs4.length - 1], 3);
      }
    } else {
      const dir = arrowDir || wasdDir;
      if (!dir) return;
      const idx = heldDirs.indexOf(dir);
      if (idx !== -1) heldDirs.splice(idx, 1);
      if (heldDirs.length > 0) setDesiredDir(heldDirs[heldDirs.length - 1], 0);
    }
  });

  global.addEventListener('blur', () => {
    heldDirs.length = 0;
    heldDirs2.length = 0;
    heldDirs3.length = 0;
    heldDirs4.length = 0;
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
        setDesiredDir(dx > 0 ? 'right' : 'left', 0);
      } else {
        setDesiredDir(dy > 0 ? 'down' : 'up', 0);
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
      setDesiredDir(dir, 0);
    };
    btn.addEventListener('pointerdown', handler);
  });

  btnTouchSplash.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    Chompers.Audio.sfx.unlock();
    triggerWaterSplash(0);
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

  // Character Select Screen (triggered after picking 1P / 2P / 3P / 4P)
  function buildCharSelect() {
    elCharSelectRows.innerHTML = '';
    elCharSelectSub.textContent = playerCount === 1
      ? 'Pick your character!'
      : `Pick a character for each of the ${playerCount} players!`;
    const keyHints = [
      playerCount === 1 ? 'Arrows / WASD + Space' : 'Arrows + Space',
      'WASD + E / Shift',
      'IJKL + O / U',
      'TFGH / Num8456 + R / Y'
    ];
    const chars = Chompers.Comics.CHARACTERS || [
      { id: 'weird', name: 'Weird Guy' },
      { id: 'interrupting', name: 'Interrupting Guy' },
      { id: 'wrong', name: 'Wrong Guy' },
      { id: 'cabilo', name: 'Cabilo' }
    ];

    for (let pIdx = 0; pIdx < playerCount; pIdx++) {
      const row = document.createElement('div');
      row.className = 'char-row';
      const header = document.createElement('div');
      header.className = 'char-row-header';
      header.innerHTML = `<span>PLAYER ${pIdx + 1}</span><span class="char-row-keys">${keyHints[pIdx]}</span>`;
      row.appendChild(header);

      const opts = document.createElement('div');
      opts.className = 'char-options';
      chars.forEach((ch) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'char-card' + (playerChars[pIdx] === ch.id ? ' selected' : '');
        card.innerHTML = `
          <div class="char-portrait">${Chompers.Comics.renderCharPortraitSvg(ch.id)}</div>
          <span class="char-card-name">${ch.name}</span>
        `;
        card.addEventListener('click', () => {
          Chompers.Audio.sfx.unlock();
          playerChars[pIdx] = ch.id;
          saveProgress();
          syncModeUi();
          buildCharSelect();
          Chompers.Audio.sfx.comicPop();
        });
        opts.appendChild(card);
      });
      row.appendChild(opts);
      elCharSelectRows.appendChild(row);
    }
  }

  function showCharSelectScreen() {
    buildCharSelect();
    overlayTitle.classList.add('hidden');
    overlayCharSelect.classList.remove('hidden');
  }

  btnCharSelectDone.addEventListener('click', () => {
    Chompers.Audio.sfx.unlock();
    saveProgress();
    syncModeUi();
    syncHud();
    overlayCharSelect.classList.add('hidden');
    overlayTitle.classList.remove('hidden');
    Chompers.Audio.sfx.comicPop();
  });

  // 1P / 2P / 3P / 4P Mode Toggle Buttons
  function setPlayerMode(n) {
    Chompers.Audio.sfx.unlock();
    playerCount = n;
    lives = maxLivesFor(levelCfg, playerCount);
    saveProgress();
    syncModeUi();
    syncHud();
    Chompers.Audio.sfx.comicPop();
    showCharSelectScreen();
  }
  btnMode1p.addEventListener('click', () => setPlayerMode(1));
  btnMode2p.addEventListener('click', () => setPlayerMode(2));
  btnMode3p.addEventListener('click', () => setPlayerMode(3));
  btnMode4p.addEventListener('click', () => setPlayerMode(4));

  // Buttons
  btnContinue.addEventListener('click', () => {
    Chompers.Audio.sfx.unlock();
    isPracticeMode = false;
    resumeSavedRun();
  });

  document.getElementById('btn-start-campaign').addEventListener('click', () => {
    Chompers.Audio.sfx.unlock();
    isPracticeMode = false;
    clearRunState();
    startCutscene('intro', () => loadStage(0, true));
  });

  document.getElementById('btn-practice-mode').addEventListener('click', () => {
    Chompers.Audio.sfx.unlock();
    showPracticeScreen('levels');
  });

  btnPracticeTabLevels.addEventListener('click', () => {
    Chompers.Audio.sfx.unlock();
    practiceTab = 'levels';
    buildPracticeMenu();
    Chompers.Audio.sfx.comicPop();
  });

  btnPracticeTabBosses.addEventListener('click', () => {
    Chompers.Audio.sfx.unlock();
    practiceTab = 'bosses';
    buildPracticeMenu();
    Chompers.Audio.sfx.comicPop();
  });

  document.getElementById('btn-practice-back').addEventListener('click', () => {
    showTitleScreen();
  });

  btnPausePractice.addEventListener('click', () => {
    showPracticeScreen();
  });

  btnGoPractice.addEventListener('click', () => {
    showPracticeScreen();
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
    currentLevelIdx = 0;
    levelCfg = Chompers.LEVELS[0];
    lives = maxLivesFor(levelCfg, playerCount);
    player = null;
    player2 = null;
    player3 = null;
    player4 = null;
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
  syncModeUi();
  updateMuteIcon();
  // Preload saved maze (or Stage 1) behind title screen so progress is visible right away
  const initialSave = readRunState();
  if (initialSave) {
    currentLevelIdx = initialSave.levelIdx;
    levelCfg = Chompers.LEVELS[currentLevelIdx];
    grid = initialSave.grid.map((row) => row.split(''));
    score = initialSave.score || 0;
    const cap = maxLivesFor(levelCfg, playerCount);
    lives = Math.min(cap, initialSave.lives || cap);
    chocosLeft = initialSave.chocosLeft || 0;
  } else {
    grid = Chompers.LEVELS[0].map.map((row) => row.split(''));
    lives = maxLivesFor(levelCfg, playerCount);
  }
  updateContinueButton();
  syncHud();
  global.requestAnimationFrame(loop);
})(window);
