/* ============================================================================
 * My Chompers Are Ready! — Canvas 2D Comic-Arcade Sprite Renderers
 * Canonical Weird Guy (from superbear1859/weird-guy-comics), 4 Lava Buckets,
 * King Lava Bucket Boss, Lava-Pour Knock-Out, Chocolates, Bonus Items & FX
 * ============================================================================ */
(function (global) {
  'use strict';

  const Chompers = (global.Chompers = global.Chompers || {});
  const INK = '#1e1b24';

  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  // --- CANONICAL WEIRD GUY ---
  // Oval white head, iconic floating V-shaped ANGRY EYEBROWS above forehead,
  // vertical slit eyes (or wide/squint), bean torso, stick limbs, jagged chompers!
  function drawWeirdGuy(ctx, x, y, opts = {}) {
    const {
      dir = { x: 1, y: 0 },
      chompPhase = 0,
      waterActive = false,
      waterFlashing = false,
      hasShield = false,
      speedActive = false,
      magnetActive = false,
      invuln = false,
      toasty = false,
      charId = null,
      isInterruptingGuy = false,
      isWrongGuy = false,
      isCabilo = false,
      scale = 1,
      time = 0
    } = opts;

    if (charId) {
      isInterruptingGuy = charId === 'interrupting';
      isWrongGuy = charId === 'wrong';
      isCabilo = charId === 'cabilo';
    }

    if (invuln && Math.floor(time * 16) % 2 === 0) {
      return;
    }

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Choco Magnet pulsing pink ring
    if (magnetActive) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, 21 + Math.sin(time * 10) * 2.5, 0, Math.PI * 2);
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#f472b6';
      ctx.stroke();
      ctx.restore();
    }

    // Turbo Speed golden glow ring
    if (speedActive) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, 18.5, 0, Math.PI * 2);
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = '#fde047';
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.restore();
    }

    // Bubble Shield neon green dome
    if (hasShield) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, 19.5 + Math.sin(time * 8) * 1.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(74, 222, 128, 0.16)';
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = '#4ade80';
      ctx.shadowColor = '#22c55e';
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.restore();
    }

    // Water Power glowing aura
    if (waterActive) {
      const pulse = 1 + Math.sin(time * 14) * 0.09;
      const auraColor = waterFlashing && Math.floor(time * 10) % 2 === 0
        ? 'rgba(253, 224, 71, 0.42)'
        : 'rgba(56, 189, 248, 0.45)';
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, 17 * pulse, 0, Math.PI * 2);
      ctx.fillStyle = auraColor;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = waterFlashing ? '#fde047' : '#7dd3fc';
      ctx.stroke();
      ctx.restore();
    }

    const facingLeft = dir.x < 0;
    const bob = Math.sin(time * 16) * 1.1;
    ctx.translate(0, bob);

    // Subtle neon rim glow so white comic character pops on dark arcade maze
    ctx.shadowColor = waterActive ? '#38bdf8' : 'rgba(255, 255, 255, 0.45)';
    ctx.shadowBlur = waterActive ? 10 : 5;

    // Animated stick legs
    const stride = Math.sin(time * 18) * 3.2;
    ctx.strokeStyle = toasty ? '#78350f' : '#e2e8f0';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2.5, 8);
    ctx.lineTo(-4.5 - stride * 0.6, 13.5);
    ctx.moveTo(2.5, 8);
    ctx.lineTo(4.5 + stride * 0.6, 13.5);
    ctx.stroke();

    // Bean torso
    ctx.fillStyle = toasty ? '#57534e' : '#ffffff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 5.5, 4.2, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Canonical Wrong Guy bright cartoon underpants with bold sky-blue waistband (Volume #17!)
    if (isWrongGuy) {
      ctx.save();
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 7;
      ctx.fillStyle = '#e0f2fe';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.0;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-8.0, 5.2);
      ctx.lineTo(8.0, 5.2);
      ctx.lineTo(6.0, 12.6);
      ctx.lineTo(1.8, 9.6);
      ctx.lineTo(-1.8, 9.6);
      ctx.lineTo(-6.0, 12.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Classic brief seam lines
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-2.5, 6.2); ctx.lineTo(-1.6, 9.4);
      ctx.moveTo(2.5, 6.2); ctx.lineTo(1.6, 9.4);
      ctx.stroke();

      // Thick bright sky-blue elastic waistband
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.fillRect(-8.2, 3.6, 16.4, 3.2);
      ctx.strokeRect(-8.2, 3.6, 16.4, 3.2);
      ctx.restore();
    }

    // Stick arms
    const armSwing = Math.sin(time * 16) * 1.5;
    ctx.strokeStyle = toasty ? '#78350f' : '#e2e8f0';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-3.5, 4.5);
    ctx.lineTo(-9.5, 5.5 + armSwing);
    ctx.moveTo(3.5, 4.5);
    ctx.lineTo(9.5, 5.5 - armSwing);
    ctx.stroke();

    // Player 4 (Cabilo): actual mini cartoon underwear worn as armbands on both arms!
    if (isCabilo) {
      const drawUnderwearArmband = (ax, ay, angle) => {
        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(angle);
        ctx.shadowColor = '#fb923c';
        ctx.shadowBlur = 5;
        // White/cream cartoon brief shape with leg cutouts
        ctx.fillStyle = '#fff7ed';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.4;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-4.4, -2.6);
        ctx.lineTo(4.4, -2.6);
        ctx.lineTo(3.4, 3.6);
        ctx.lineTo(1.0, 1.4);
        ctx.lineTo(-1.0, 1.4);
        ctx.lineTo(-3.4, 3.6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Classic brief fly/seam lines
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#ea580c';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(-1.5, -1.6); ctx.lineTo(-0.9, 1.3);
        ctx.moveTo(1.5, -1.6); ctx.lineTo(0.9, 1.3);
        ctx.stroke();

        // Bold orange elastic underwear waistband across the top
        ctx.fillStyle = '#fb923c';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.2;
        ctx.fillRect(-4.6, -4.0, 9.2, 2.0);
        ctx.strokeRect(-4.6, -4.0, 9.2, 2.0);
        ctx.restore();
      };
      drawUnderwearArmband(-6.8, 5.0 + armSwing * 0.55, -0.35);
      drawUnderwearArmband(6.8, 5.0 - armSwing * 0.55, 0.35);
    }

    // Held Water Bucket when Water Power is active
    if (waterActive) {
      const bx = facingLeft ? -11 : 11;
      ctx.save();
      ctx.translate(bx, 3.5);
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#0284c7';
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-4.2, -3.5);
      ctx.lineTo(4.2, -3.5);
      ctx.lineTo(3.2, 4.2);
      ctx.lineTo(-3.2, 4.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7dd3fc';
      ctx.beginPath();
      ctx.ellipse(0, -3.5, 4.2, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Oval head (canonical Weird Guy)
    ctx.fillStyle = toasty ? '#78716c' : '#ffffff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -4.5, 9.2, 9.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eyebrows: happy arched brows for Cabilo, iconic floating V-brows for P1/P2/P3
    ctx.shadowBlur = 0;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (isCabilo) {
      // Friendly happy raised eyebrows
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(-6.2, -13.2); ctx.quadraticCurveTo(-3.4, -16.2, -0.8, -13.6);
      ctx.moveTo(0.8, -13.6); ctx.quadraticCurveTo(3.4, -16.2, 6.2, -13.2);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-6.2, -13.2); ctx.quadraticCurveTo(-3.4, -16.2, -0.8, -13.6);
      ctx.moveTo(0.8, -13.6); ctx.quadraticCurveTo(3.4, -16.2, 6.2, -13.2);
      ctx.stroke();
    } else {
      ctx.strokeStyle = isWrongGuy ? '#4ade80' : (isInterruptingGuy ? '#f472b6' : '#fde047');
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-6.5, -16.5);
      ctx.lineTo(0, -10.8);
      ctx.lineTo(6.5, -16.5);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-6.5, -16.5);
      ctx.lineTo(0, -10.8);
      ctx.lineTo(6.5, -16.5);
      ctx.stroke();
    }

    // Eyes (shift slightly in movement direction)
    const lookX = dir.x * 1.4;
    const lookY = dir.y * 1.0;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    if (toasty) {
      // Wide shocked eyes during lava pour!
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(-3.2, -7.2, 2.5, 0, Math.PI * 2);
      ctx.arc(3.2, -7.2, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(-3.2, -7.2, 1.0, 0, Math.PI * 2);
      ctx.arc(3.2, -7.2, 1.0, 0, Math.PI * 2);
      ctx.fill();
    } else if (isCabilo) {
      // Cheerful happy smiling eyes (^ ^) + rosy cheeks!
      ctx.fillStyle = 'rgba(251, 146, 60, 0.35)';
      ctx.beginPath();
      ctx.ellipse(-5.4 + lookX * 0.5, -4.0 + lookY * 0.4, 2.0, 1.2, 0, 0, Math.PI * 2);
      ctx.ellipse(5.4 + lookX * 0.5, -4.0 + lookY * 0.4, 2.0, 1.2, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.arc(-3.1 + lookX, -6.5 + lookY, 2.2, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(3.1 + lookX, -6.5 + lookY, 2.2, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    } else if (isInterruptingGuy) {
      // Canonical Interrupting Guy filled dark oval dot eyes (from Volume #14!)
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(-3.1 + lookX, -7.6 + lookY, 1.85, 2.75, 0, 0, Math.PI * 2);
      ctx.ellipse(3.1 + lookX, -7.6 + lookY, 1.85, 2.75, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Canonical Weird Guy vertical slit eyes
      ctx.beginPath();
      ctx.moveTo(-3.0 + lookX, -9.8 + lookY);
      ctx.lineTo(-2.7 + lookX, -5.6 + lookY);
      ctx.moveTo(3.0 + lookX, -9.8 + lookY);
      ctx.lineTo(3.3 + lookX, -5.6 + lookY);
      ctx.stroke();
    }

    // Animated CHOMPERS mouth! (happy open smile for Cabilo, jagged chompers for P1/P2/P3)
    const openAmt = 0.45 + 0.55 * Math.abs(Math.sin(chompPhase));
    const mouthRx = 4.6;
    const mouthRy = 2.0 + openAmt * 3.4;
    const mx = lookX * 0.6;
    const my = -0.8 + lookY * 0.4;

    if (isCabilo && !toasty) {
      // Big joyful happy grin!
      const smileH = 2.6 + openAmt * 2.6;
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.moveTo(mx - 5.2, my - 1.2);
      ctx.quadraticCurveTo(mx, my - 0.3, mx + 5.2, my - 1.2);
      ctx.quadraticCurveTo(mx, my + smileH, mx - 5.2, my - 1.2);
      ctx.closePath();
      ctx.fill();
      // Bright happy smile teeth bar
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(mx - 4.0, my - 0.9);
      ctx.quadraticCurveTo(mx, my - 0.2, mx + 4.0, my - 0.9);
      ctx.lineTo(mx + 3.4, my + 0.7);
      ctx.quadraticCurveTo(mx, my + 1.2, mx - 3.4, my + 0.7);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(mx, my, mouthRx, mouthRy, 0, 0, Math.PI * 2);
      ctx.fill();

      // Jagged white chomper teeth along upper lip
      if (openAmt > 0.25) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(mx - 3.6, my - mouthRy * 0.65);
        ctx.lineTo(mx - 1.8, my - mouthRy * 0.05);
        ctx.lineTo(mx, my - mouthRy * 0.65);
        ctx.lineTo(mx + 1.8, my - mouthRy * 0.05);
        ctx.lineTo(mx + 3.6, my - mouthRy * 0.65);
        ctx.closePath();
        ctx.fill();
      }
    }

    ctx.restore();
  }

  // --- LAVA BUCKET ENEMY ---
  function drawLavaBucket(ctx, x, y, opts = {}) {
    const {
      type = Chompers.BUCKET_TYPES[0],
      state = 'chase', // 'chase' | 'frightened' | 'cooled'
      flashing = false,
      time = 0,
      scale = 1,
      tilt = 0,
      isBoss = false,
      isEmperor = false,
      bossVariant = null,
      bossHpRatio = 1,
      isPractice = false
    } = opts;

    const variant = bossVariant || (isEmperor ? 'emperor' : (isBoss ? 'king' : null));

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.scale(scale, scale);

    const shiver = state === 'frightened' ? Math.sin(time * 42) * 1.4 : 0;
    const bob = Math.sin(time * 10 + x * 0.05) * 1.2;
    ctx.translate(shiver, bob);

    const isFlashWhite = state === 'frightened' && flashing && Math.floor(time * 10) % 2 === 0;
    const isCooled = state === 'cooled';

    // Variant-specific back effects (Cape, Phantom Wisps, Titan Smokestacks, Overlord Cosmic Wings)
    if (variant === 'emperor' || variant === 'overlord') {
      const flutter = Math.sin(time * 10) * 2.2;
      ctx.save();
      ctx.fillStyle = isCooled ? '#312e81' : (variant === 'overlord' ? '#4c1d95' : '#7e22ce');
      ctx.strokeStyle = variant === 'overlord' ? '#38bdf8' : '#fbbf24';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-10, -4);
      ctx.lineTo(-17 - flutter * 0.4, 13);
      ctx.quadraticCurveTo(0, 17 + flutter * 0.3, 17 + flutter * 0.4, 13);
      ctx.lineTo(10, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (variant === 'phantom' && !isCooled) {
      ctx.save();
      ctx.globalAlpha = 0.45 + Math.sin(time * 8) * 0.15;
      ctx.fillStyle = '#a855f7';
      ctx.beginPath();
      ctx.arc(0, 2, 14.5 + Math.sin(time * 12) * 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (variant === 'titan') {
      // Twin iron volcano smokestacks behind the bucket
      ctx.save();
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.fillRect(-13.5, -14, 4.5, 11);
      ctx.strokeRect(-13.5, -14, 4.5, 11);
      ctx.fillRect(9, -14, 4.5, 11);
      ctx.strokeRect(9, -14, 4.5, 11);
      ctx.restore();
    }

    if (variant === 'overlord' && !isCooled) {
      // Cosmic halo ring
      ctx.save();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.6;
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.ellipse(0, -19, 13, 3.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Bucket glow
    if (isCooled) {
      ctx.shadowColor = '#94a3b8';
      ctx.shadowBlur = 6;
    } else if (state === 'frightened') {
      ctx.shadowColor = isFlashWhite ? '#ffffff' : '#38bdf8';
      ctx.shadowBlur = 12;
    } else if (isPractice) {
      ctx.shadowColor = isBoss ? '#38bdf8' : '#0ea5e9';
      ctx.shadowBlur = isBoss ? 16 : 9;
    } else {
      ctx.shadowColor = type.glowColor;
      ctx.shadowBlur = isBoss ? 18 : 11;
    }

    // Handle arching over top (wooden/rope in Practice, wire in Campaign)
    ctx.strokeStyle = isCooled ? '#64748b' : (isPractice ? '#d97706' : '#cbd5e1');
    ctx.lineWidth = isPractice ? 2.2 : 2.0;
    ctx.beginPath();
    ctx.arc(0, -5, 10.5, Math.PI * 1.08, Math.PI * -0.08, false);
    ctx.stroke();

    // Bucket body (wood in Practice Mode, metallic steel in Campaign Mode)
    const bodyGrad = ctx.createLinearGradient(-11, 0, 11, 0);
    if (isPractice) {
      if (isCooled) {
        bodyGrad.addColorStop(0, '#3b2416');
        bodyGrad.addColorStop(0.5, '#5c3a21');
        bodyGrad.addColorStop(1, '#29170d');
      } else if (state === 'frightened') {
        bodyGrad.addColorStop(0, isFlashWhite ? '#e2e8f0' : '#7c4a21');
        bodyGrad.addColorStop(0.5, isFlashWhite ? '#ffffff' : '#c08457');
        bodyGrad.addColorStop(1, isFlashWhite ? '#cbd5e1' : '#5c3415');
      } else {
        bodyGrad.addColorStop(0, '#6b3410');
        bodyGrad.addColorStop(0.32, '#b45309');
        bodyGrad.addColorStop(0.55, '#d97706');
        bodyGrad.addColorStop(0.82, '#92400e');
        bodyGrad.addColorStop(1, '#5a2a0c');
      }
    } else {
      if (isCooled) {
        bodyGrad.addColorStop(0, '#334155');
        bodyGrad.addColorStop(0.5, '#64748b');
        bodyGrad.addColorStop(1, '#1e293b');
      } else if (state === 'frightened') {
        bodyGrad.addColorStop(0, isFlashWhite ? '#e2e8f0' : '#1e3a8a');
        bodyGrad.addColorStop(0.5, isFlashWhite ? '#ffffff' : '#3b82f6');
        bodyGrad.addColorStop(1, isFlashWhite ? '#cbd5e1' : '#1d4ed8');
      } else {
        bodyGrad.addColorStop(0, '#334155');
        bodyGrad.addColorStop(0.45, '#94a3b8');
        bodyGrad.addColorStop(1, '#1e293b');
      }
    }

    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-11, -6);
    ctx.lineTo(11, -6);
    ctx.lineTo(8.5, 11.5);
    ctx.lineTo(-8.5, 11.5);
    ctx.closePath();
    ctx.fill();

    if (isPractice) {
      // Vertical wooden plank stave lines + two iron barrel hoops
      ctx.save();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = isFlashWhite ? '#94a3b8' : '#451a03';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-6, -5.5); ctx.lineTo(-4.8, 11);
      ctx.moveTo(0, -5.5); ctx.lineTo(0, 11);
      ctx.moveTo(6, -5.5); ctx.lineTo(4.8, 11);
      ctx.stroke();

      ctx.strokeStyle = isCooled ? '#475569' : '#334155';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-10.4, -1.2); ctx.quadraticCurveTo(0, 0.8, 10.4, -1.2);
      ctx.moveTo(-9.1, 7.2); ctx.quadraticCurveTo(0, 9.0, 9.1, 7.2);
      ctx.stroke();
      ctx.restore();
    }

    // Crisp outer outline
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-11, -6);
    ctx.lineTo(11, -6);
    ctx.lineTo(8.5, 11.5);
    ctx.lineTo(-8.5, 11.5);
    ctx.closePath();
    ctx.stroke();

    // Bucket top: cooled obsidian, Practice water-filled top, or Campaign molten lava top
    if (isCooled) {
      ctx.fillStyle = '#1e1b4b';
      ctx.strokeStyle = '#6366f1';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, -6, 11, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(226, 232, 240, 0.7)';
      const sOff = (time * 18) % 10;
      ctx.beginPath();
      ctx.arc(-4, -12 - sOff * 0.6, 2.3, 0, Math.PI * 2);
      ctx.arc(4, -10 - sOff * 0.8, 1.9, 0, Math.PI * 2);
      ctx.fill();
    } else if (isPractice) {
      const waterFill = state === 'frightened'
        ? (isFlashWhite ? '#ffffff' : '#bae6fd')
        : '#0ea5e9';
      const waterHighlight = state === 'frightened' ? '#f0f9ff' : '#7dd3fc';

      // Wooden top rim outer lip
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.ellipse(0, -6, 11.4, 4.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Shimmering blue water inside the wooden bucket
      ctx.fillStyle = waterFill;
      ctx.beginPath();
      ctx.ellipse(0, -6, 9.5, 3.4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Water surface ripple highlight
      ctx.shadowBlur = 0;
      ctx.fillStyle = waterHighlight;
      const waveOff = Math.sin(time * 6 + x * 0.1) * 1.4;
      ctx.beginPath();
      ctx.ellipse(waveOff * 0.5, -6.3, 5.5, 1.6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Animated water droplets splashing over the wooden rim
      const drip = Math.sin(time * 9) * 1.4;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(-6, -3.5 + drip * 0.4, 2.0, 0, Math.PI * 2);
      ctx.arc(5.5, -2.8 - drip * 0.4, 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Sparkling water bubble pop
      const bR = 1.3 + Math.abs(Math.sin(time * 7 + x)) * 1.4;
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(Math.sin(time * 3) * 4, -7.2, bR, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const lavaFill = state === 'frightened'
        ? (isFlashWhite ? '#ffffff' : '#7dd3fc')
        : type.lavaColor;
      const rimFill = state === 'frightened'
        ? '#e0f2fe'
        : type.rimColor;

      ctx.fillStyle = lavaFill;
      ctx.beginPath();
      ctx.ellipse(0, -6, 11.2, 4.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = rimFill;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Animated lava drips over the rim
      const drip = Math.sin(time * 9) * 1.4;
      ctx.fillStyle = lavaFill;
      ctx.beginPath();
      ctx.arc(-6, -3.5 + drip * 0.4, 2.3, 0, Math.PI * 2);
      ctx.arc(5.5, -2.8 - drip * 0.4, 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Bubbling lava pop
      const bR = 1.5 + Math.abs(Math.sin(time * 7 + x)) * 1.8;
      ctx.fillStyle = rimFill;
      ctx.beginPath();
      ctx.arc(Math.sin(time * 3) * 4, -7.5, bR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Boss Golden Crown (or tall Imperial Ruby Crown for Emperor!)
    if (isBoss) {
      ctx.save();
      ctx.shadowColor = isEmperor ? '#f43f5e' : '#fbbf24';
      ctx.shadowBlur = isEmperor ? 12 : 8;
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (isEmperor) {
        ctx.moveTo(-9.5, -11);
        ctx.lineTo(-11.5, -21);
        ctx.lineTo(-5, -15.5);
        ctx.lineTo(0, -24);
        ctx.lineTo(5, -15.5);
        ctx.lineTo(11.5, -21);
        ctx.lineTo(9.5, -11);
      } else {
        ctx.moveTo(-7, -11);
        ctx.lineTo(-8.5, -18);
        ctx.lineTo(-3, -14.5);
        ctx.lineTo(0, -20);
        ctx.lineTo(3, -14.5);
        ctx.lineTo(8.5, -18);
        ctx.lineTo(7, -11);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (isEmperor) {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(0, -14.5, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Expressive Comic Face on the bucket front
    ctx.shadowBlur = 0;
    if (isCooled) {
      // Dizzy X eyes
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-5.5, 0); ctx.lineTo(-2, 3.5);
      ctx.moveTo(-2, 0); ctx.lineTo(-5.5, 3.5);
      ctx.moveTo(2, 0); ctx.lineTo(5.5, 3.5);
      ctx.moveTo(5.5, 0); ctx.lineTo(2, 3.5);
      ctx.stroke();
    } else if (state === 'frightened') {
      // Wide panicked comic eyes + wavy mouth
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-3.8, 1.5, 2.7, 0, Math.PI * 2);
      ctx.arc(3.8, 1.5, 2.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(-3.8, 1.5, 1.1, 0, Math.PI * 2);
      ctx.arc(3.8, 1.5, 1.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-4.5, 7);
      ctx.quadraticCurveTo(-2, 5, 0, 7);
      ctx.quadraticCurveTo(2, 9, 4.5, 7);
      ctx.stroke();
    } else {
      // Distinct comic faces per bucket personality!
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      if (type.id === 'goofy') {
        // Uneven goofy eyes
        ctx.beginPath();
        ctx.arc(-3.8, 1.8, 3.1, 0, Math.PI * 2);
        ctx.arc(3.8, 2.4, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(-3.2, 1.5, 1.3, 0, Math.PI * 2);
        ctx.arc(4.2, 2.6, 1.0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(-3.8, 2, 2.6, 0, Math.PI * 2);
        ctx.arc(3.8, 2, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(-3.5, 2.2, 1.2, 0, Math.PI * 2);
        ctx.arc(3.5, 2.2, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Personality eyebrows
      ctx.strokeStyle = type.rimColor;
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (type.id === 'chaser' || isBoss) {
        ctx.moveTo(-6.8, -1.6); ctx.lineTo(-1.2, 0.2);
        ctx.moveTo(6.8, -1.6); ctx.lineTo(1.2, 0.2);
      } else if (type.id === 'ambusher') {
        ctx.moveTo(-6.5, -0.5); ctx.lineTo(-1.5, -1.5);
        ctx.moveTo(6.5, -1.8); ctx.lineTo(1.5, 0.2);
      } else if (type.id === 'flanker') {
        ctx.moveTo(-6.2, -1.8); ctx.lineTo(-1.5, -0.8);
        ctx.moveTo(6.2, -1.8); ctx.lineTo(1.5, -0.8);
      }
      ctx.stroke();

      // Grinning/angry mouth
      ctx.strokeStyle = type.rimColor;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-4, 7.2);
      ctx.quadraticCurveTo(0, 5.2, 4, 7.2);
      ctx.stroke();
    }

    // Boss obsidian crack progress as HP drops
    if (isBoss && bossHpRatio < 0.85 && !isCooled) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-6, 5); ctx.lineTo(-2, 8); ctx.lineTo(1, 5);
      if (bossHpRatio < 0.5) {
        ctx.moveTo(5, 2); ctx.lineTo(2, 6); ctx.lineTo(6, 10);
      }
      ctx.stroke();
    }

    ctx.restore();
  }

  // --- LAVA-POUR KNOCK-OUT ANIMATION (~0.8s on the spot!) ---
  function drawLavaPourKnockout(ctx, ko, time) {
    const progress = Math.min(1, ko.elapsed / ko.duration);
    const px = ko.x;
    const py = ko.y;

    // 1. Draw Weird Guy (or Interrupting Guy in 2P) getting toasty
    drawWeirdGuy(ctx, px, py, {
      dir: { x: 0, y: 1 },
      chompPhase: progress * 12,
      toasty: progress > 0.25,
      charId: ko.charId || null,
      isInterruptingGuy: Boolean(ko.isPlayer2),
      isWrongGuy: Boolean(ko.isPlayer3),
      isCabilo: Boolean(ko.isPlayer4),
      scale: 1,
      time
    });

    const isPractice = Boolean(ko.isPractice);

    // 2. Pool spreading at his feet (water in Practice Mode, lava in Campaign Mode)
    if (progress > 0.22) {
      const poolR = Math.min(1, (progress - 0.22) / 0.55) * 20;
      ctx.save();
      ctx.shadowColor = isPractice ? '#0ea5e9' : '#f97316';
      ctx.shadowBlur = 14;
      ctx.fillStyle = isPractice ? '#0ea5e9' : '#f97316';
      ctx.beginPath();
      ctx.ellipse(px, py + 11, poolR, poolR * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = isPractice ? '#bae6fd' : '#fde047';
      ctx.beginPath();
      ctx.ellipse(px, py + 11, poolR * 0.62, poolR * 0.25, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. Stream pouring from tilted bucket onto Weird Guy's head!
    const tilt = Math.min(1, progress / 0.35) * -1.35;
    const bx = px + 18;
    const by = py - 24;

    if (progress > 0.16) {
      const streamLen = Math.min(1, (progress - 0.16) / 0.25);
      ctx.save();
      ctx.shadowColor = isPractice ? '#38bdf8' : '#fb923c';
      ctx.shadowBlur = 12;
      ctx.strokeStyle = isPractice ? '#0ea5e9' : '#f97316';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx - 10, by + 2);
      ctx.quadraticCurveTo(px + 2, py - 18, px, py - 12 + streamLen * 22);
      ctx.stroke();

      ctx.strokeStyle = isPractice ? '#e0f2fe' : '#fef08a';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(bx - 10, by + 2);
      ctx.quadraticCurveTo(px + 2, py - 18, px, py - 12 + streamLen * 22);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Tilting Bucket hovering above-right
    drawLavaBucket(ctx, bx, by, {
      type: ko.bucketType || Chompers.BUCKET_TYPES[0],
      state: 'chase',
      tilt,
      scale: ko.isBoss ? 1.45 : 1.05,
      isBoss: ko.isBoss,
      isPractice,
      time
    });

    // 5. Snappy comic yelp callout
    if (progress > 0.25) {
      ctx.save();
      ctx.font = "900 13px 'Comic Sans MS', 'Trebuchet MS', sans-serif";
      ctx.textAlign = 'center';
      ctx.fillStyle = '#1e1b24';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 4;
      const text = 'HOT!!';
      ctx.strokeText(text, px, py - 34 - progress * 8);
      ctx.fillStyle = '#ff4500';
      ctx.fillText(text, px, py - 34 - progress * 8);
      ctx.restore();
    }
  }

  // --- CHOCOLATES ---
  function drawChocolate(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    roundRectPath(ctx, -4.5, -3.5, 9, 7, 1.8);
    ctx.fillStyle = '#7c3f1d';
    ctx.fill();
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Glossy bevel squares
    ctx.fillStyle = '#a1562a';
    ctx.fillRect(-3.2, -2.3, 2.8, 2.0);
    ctx.fillRect(0.4, -2.3, 2.8, 2.0);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(-3.0, -2.1, 1.2, 0.8);
    ctx.restore();
  }

  function drawBigChocolate(ctx, x, y, time) {
    const pulse = 1 + Math.sin(time * 7) * 0.12;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(pulse, pulse);

    // Golden-cyan water-power sparkle glow
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 12;

    // Chocolate bar body
    roundRectPath(ctx, -9.5, -7, 19, 14, 3);
    ctx.fillStyle = '#6b2f12';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Inner chocolate pips
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#9a4921';
    ctx.fillRect(-7.2, -4.8, 4.2, 4.0);
    ctx.fillRect(-2.0, -4.8, 4.2, 4.0);
    ctx.fillRect(-7.2, 0.4, 4.2, 4.0);
    ctx.fillRect(-2.0, 0.4, 4.2, 4.0);

    // Shiny blue/gold wrapper on the right end (hints at Water Power!)
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(3.2, -6.5, 6, 13);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(4.5, -5.5, 2, 11);
    ctx.restore();
  }

  // --- BONUS TREATS (Golden Chocolate, Hot Cocoa, Folding Chair Easter Egg!) ---
  function drawBonusTreat(ctx, x, y, type, time) {
    const bob = Math.sin(time * 6) * 2.5;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.shadowColor = '#fbbf24';
    ctx.shadowBlur = 12;

    if (type === 'goldenChoco') {
      roundRectPath(ctx, -11, -7, 22, 14, 3);
      ctx.fillStyle = '#fbbf24';
      ctx.fill();
      ctx.strokeStyle = '#fffbeb';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillStyle = '#b45309';
      ctx.fillRect(-7, -3.5, 5, 7);
      ctx.fillRect(1, -3.5, 5, 7);
    } else if (type === 'hotCocoa') {
      // Mug with marshmallows
      roundRectPath(ctx, -8, -5, 14, 13, 3);
      ctx.fillStyle = '#f43f5e';
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(7, 1, 3.8, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(-4, -5.5, 2.3, 0, Math.PI * 2);
      ctx.arc(1, -5.5, 2.3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Weird Guy Comics Folding Chair Easter Egg!
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-8, 0); ctx.lineTo(-2, 9);
      ctx.moveTo(-2, 0); ctx.lineTo(-8, 9);
      ctx.moveTo(2, 0); ctx.lineTo(8, 9);
      ctx.moveTo(8, 0); ctx.lineTo(2, 9);
      ctx.stroke();
      roundRectPath(ctx, -11, -3, 22, 4.5, 2);
      ctx.fillStyle = '#60a5fa';
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.restore();
  }

  // --- WATER SPLASH PROJECTILE ---
  function drawWaterSplash(ctx, proj, time) {
    ctx.save();
    ctx.translate(proj.x, proj.y);
    const ang = Math.atan2(proj.vy, proj.vx);
    ctx.rotate(ang);
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 12;

    // Arcing splash wave
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.ellipse(2, -1, 5.5, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Trailing droplets
    ctx.fillStyle = '#7dd3fc';
    ctx.beginPath();
    ctx.arc(-10, -4 + Math.sin(time * 30) * 2, 2.2, 0, Math.PI * 2);
    ctx.arc(-12, 4 - Math.sin(time * 30) * 2, 2.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // --- BOSS LAVA DROP & MAGMA PUDDLE ---
  function drawLavaDrop(ctx, drop, time) {
    ctx.save();
    ctx.translate(drop.x, drop.y);
    ctx.shadowColor = '#f97316';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(0, 0, 3.2 + Math.sin(time * 20) * 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawLavaPuddle(ctx, puddle, time) {
    const fade = Math.min(1, puddle.life / 1.2);
    ctx.save();
    ctx.globalAlpha = fade * 0.88;
    ctx.translate(puddle.x, puddle.y);
    ctx.shadowColor = '#f97316';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.ellipse(0, 0, puddle.radius, puddle.radius * 0.65, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.ellipse(0, 0, puddle.radius * 0.65, puddle.radius * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    const b = Math.abs(Math.sin(time * 6 + puddle.x)) * 2.5;
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(3, -1, b, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // --- POWER-UPS (Starting Stage 6: Speed, Shield, Magnet) ---
  function drawPowerUp(ctx, x, y, type, time) {
    const bob = Math.sin(time * 6.5) * 2.5;
    const pulse = 1 + Math.sin(time * 9) * 0.1;
    const colors = {
      speed: { ring: '#fde047', bg: '#713f12', glow: '#facc15', icon: '⚡' },
      shield: { ring: '#4ade80', bg: '#064e3b', glow: '#22c55e', icon: '🛡️' },
      magnet: { ring: '#f472b6', bg: '#500724', glow: '#ec4899', icon: '🧲' }
    };
    const cfg = colors[type] || colors.speed;

    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(pulse, pulse);
    ctx.shadowColor = cfg.glow;
    ctx.shadowBlur = 14;

    ctx.beginPath();
    ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
    ctx.fillStyle = cfg.bg;
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = cfg.ring;
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cfg.icon, 0, 1);
    ctx.restore();
  }

  // --- EMPEROR WALL-PIERCING FIREBALL ---
  function drawFireball(ctx, fb, time) {
    ctx.save();
    ctx.translate(fb.x, fb.y);
    const ang = Math.atan2(fb.vy, fb.vx);
    ctx.rotate(ang);
    ctx.shadowColor = '#f43f5e';
    ctx.shadowBlur = 16;

    // Blazing comet tail
    ctx.fillStyle = 'rgba(168, 85, 247, 0.55)';
    ctx.beginPath();
    ctx.moveTo(-22 - Math.sin(time * 30) * 3, 0);
    ctx.lineTo(2, -9);
    ctx.lineTo(2, 9);
    ctx.closePath();
    ctx.fill();

    // Outer plasma fire ring
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
    ctx.fill();

    // Spectral ring (signals it phases through walls!)
    ctx.strokeStyle = '#e879f9';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 10.5 + Math.sin(time * 24) * 1.2, 0, Math.PI * 2);
    ctx.stroke();

    // White-hot core
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(1.5, 0, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  Chompers.Sprites = {
    drawWeirdGuy,
    drawLavaBucket,
    drawLavaPourKnockout,
    drawChocolate,
    drawBigChocolate,
    drawBonusTreat,
    drawPowerUp,
    drawWaterSplash,
    drawLavaDrop,
    drawFireball,
    drawLavaPuddle
  };
})(window);
