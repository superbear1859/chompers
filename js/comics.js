/* ============================================================================
 * My Chompers Are Ready! — Authentic Weird Guy Comics SVG Cutscenes
 * Faithful to superbear1859/weird-guy-comics (oval head, floating V-eyebrows,
 * bean torso, stick limbs, jagged chompers, bold ink & paper panels)
 * ============================================================================ */
(function (global) {
  'use strict';

  const Chompers = (global.Chompers = global.Chompers || {});
  const INK = '#1E1B24';
  const PAPER = '#FFFEFA';
  const FONT = "'Comic Neue', 'Comic Sans MS', 'Chalkboard SE', 'Marker Felt', cursive, sans-serif";

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function svgMultiText(x, y, lines, opts = {}) {
    const { size = 20, fill = INK, weight = '800', lineHeight = size * 1.16 } = opts;
    const arr = Array.isArray(lines) ? lines : [String(lines)];
    const startY = y - ((arr.length - 1) * lineHeight) / 2;
    return arr.map((line, i) =>
      `<text x="${x}" y="${(startY + i * lineHeight).toFixed(1)}" font-family="${FONT}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="middle">${esc(line)}</text>`
    ).join('');
  }

  function speechBubble({ cx, cy, rx, ry, tailX, tailY, lines, fontSize = 19, spiky = false, fill = '#FFFFFF' }) {
    let shape = '';
    if (spiky) {
      const spikes = 16;
      const pts = [];
      for (let i = 0; i < spikes * 2; i++) {
        const a = (i / (spikes * 2)) * Math.PI * 2;
        const m = i % 2 === 0 ? 1.12 : 0.88;
        pts.push(`${(Math.cos(a) * rx * m).toFixed(1)},${(Math.sin(a) * ry * m).toFixed(1)}`);
      }
      const dx = tailX - cx;
      const dy = tailY - cy;
      const ang = Math.atan2(dy, dx);
      const tail = `<path d="M ${(Math.cos(ang - 0.25) * rx * 0.7).toFixed(1)} ${(Math.sin(ang - 0.25) * ry * 0.7).toFixed(1)} L ${dx.toFixed(1)} ${dy.toFixed(1)} L ${(Math.cos(ang + 0.25) * rx * 0.7).toFixed(1)} ${(Math.sin(ang + 0.25) * ry * 0.7).toFixed(1)}" fill="${fill}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`;
      shape = `${tail}<polygon points="${pts.join(' ')}" fill="${fill}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`;
    } else {
      const dx = tailX - cx;
      const dy = tailY - cy;
      const ang = Math.atan2(dy, dx);
      const b1x = Math.cos(ang - 0.24) * rx * 0.82;
      const b1y = Math.sin(ang - 0.24) * ry * 0.82;
      const b2x = Math.cos(ang + 0.24) * rx * 0.82;
      const b2y = Math.sin(ang + 0.24) * ry * 0.82;
      shape = `
        <path d="M ${b1x.toFixed(1)} ${b1y.toFixed(1)} L ${dx.toFixed(1)} ${dy.toFixed(1)} L ${b2x.toFixed(1)} ${b2y.toFixed(1)}" fill="${fill}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
        <ellipse cx="0" cy="0" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${INK}" stroke-width="3.2"/>
        <path d="M ${(b1x * 0.92).toFixed(1)} ${(b1y * 0.92).toFixed(1)} L ${(dx * 0.76).toFixed(1)} ${(dy * 0.76).toFixed(1)} L ${(b2x * 0.92).toFixed(1)} ${(b2y * 0.92).toFixed(1)} Z" fill="${fill}"/>
      `;
    }
    return `<g transform="translate(${cx} ${cy})">${shape}${svgMultiText(0, 6, lines, { size: fontSize })}</g>`;
  }

  // Canonical Weird Guy from superbear1859/weird-guy-comics/assets/comic-kit.js
  function weirdGuySvg({ x = 240, y = 260, scale = 1, rot = 0, eyes = 'normal', mouth = 'chomp', arms = 'out', waterAura = false }) {
    const torso = `<path d="M -2 -8 C -16 -2, -16 44, 0 54 C 15 44, 15 -2, 2 -8 Z" fill="#FFF" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>`;
    const legs = `<path d="M -5 51 Q -14 75 -22 98 M 5 51 Q 14 75 22 98" stroke="${INK}" stroke-width="3.6" stroke-linecap="round" fill="none"/>`;
    let armSvg = `<path d="M -11 14 L -48 22 M 11 14 L 48 18" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>`;
    if (arms === 'up') {
      armSvg = `<path d="M -11 12 L -50 -20 M 11 12 L 50 -16" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>`;
    } else if (arms === 'water') {
      armSvg = `<path d="M -11 14 L -48 22 M 11 14 L 54 6" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
        <g transform="translate(66 4)">
          <path d="M -18 -14 L 18 -14 L 14 20 L -14 20 Z" fill="#0284C7" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
          <ellipse cx="0" cy="-14" rx="18" ry="6" fill="#7DD3FC" stroke="${INK}" stroke-width="2.8"/>
          <path d="M 16 -12 Q 42 -26 56 -6 Q 38 -8 24 -2 Z" fill="#38BDF8" stroke="${INK}" stroke-width="2.2"/>
        </g>`;
    }

    const head = `<path d="M 0 -92 C 26 -93, 44 -74, 42 -48 C 43 -22, 24 -7, 0 -8 C -25 -7, -43 -23, -42 -49 C -43 -75, -24 -92, 0 -92 Z" fill="#FFF" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>`;
    const eyebrows = `<path d="M -25 -108 L 0 -70 L 25 -108" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>`;

    let eyeSvg = `<path d="M -12 -75 L -11 -56 M 12 -75 L 13 -56" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>`;
    if (eyes === 'wide') {
      eyeSvg = `<circle cx="-13" cy="-65" r="7" fill="#FFF" stroke="${INK}" stroke-width="3"/><circle cx="-13" cy="-65" r="3" fill="${INK}"/><circle cx="13" cy="-65" r="7" fill="#FFF" stroke="${INK}" stroke-width="3"/><circle cx="13" cy="-65" r="3" fill="${INK}"/>`;
    }

    let mouthSvg = `<ellipse cx="0" cy="-36" rx="12" ry="17" fill="${INK}"/>`;
    if (mouth === 'chomp') {
      mouthSvg = `<ellipse cx="0" cy="-34" rx="22" ry="24" fill="${INK}"/><path d="M -16 -46 L -8 -36 L 0 -46 L 8 -36 L 16 -46" fill="#FFF"/>`;
    } else if (mouth === 'smug') {
      mouthSvg = `<path d="M -16 -40 Q 0 -22 16 -40" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>`;
    } else if (mouth === 'yell') {
      mouthSvg = `<ellipse cx="0" cy="-34" rx="15" ry="20" fill="${INK}"/><ellipse cx="0" cy="-24" rx="8" ry="6" fill="#DC2626"/>`;
    }

    const aura = waterAura
      ? `<circle cx="0" cy="-10" r="92" fill="#BAE6FD" opacity="0.45" stroke="#0284C7" stroke-width="3" stroke-dasharray="10 6"/>`
      : '';

    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">
      ${aura}${legs}${torso}${armSvg}${head}${eyebrows}${eyeSvg}${mouthSvg}
    </g>`;
  }

  function lavaBucketSvg({ x = 380, y = 260, scale = 1, rot = 0, color = '#F97316', crown = false, emperor = false, obsidian = false }) {
    const bodyFill = obsidian ? '#475569' : (emperor ? '#312E81' : '#94A3B8');
    const topFill = obsidian ? '#1E1B4B' : color;
    const capeSvg = emperor
      ? `<path d="M -42 -24 L -70 58 Q 0 74 70 58 L 42 -24 Z" fill="#7E22CE" stroke="#FBBF24" stroke-width="4" stroke-linejoin="round"/>`
      : '';
    const crownSvg = emperor
      ? `<path d="M -38 -48 L -46 -92 L -20 -68 L 0 -102 L 20 -68 L 46 -92 L 38 -48 Z" fill="#FBBF24" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
         <circle cx="0" cy="-64" r="9" fill="#EF4444" stroke="${INK}" stroke-width="2.6"/>`
      : (crown
        ? `<path d="M -30 -50 L -36 -82 L -12 -64 L 0 -88 L 12 -64 L 36 -82 L 30 -50 Z" fill="#FBBF24" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>`
        : '');
    const faceSvg = obsidian
      ? `<path d="M -22 -4 L -8 10 M -8 -4 L -22 10 M 8 -4 L 22 10 M 22 -4 L 8 10" stroke="#E2E8F0" stroke-width="3.6" stroke-linecap="round"/>
         <path d="M -16 26 Q 0 18 16 26" fill="none" stroke="#E2E8F0" stroke-width="3.2" stroke-linecap="round"/>`
      : `<circle cx="-16" cy="4" r="9" fill="#FFF" stroke="${INK}" stroke-width="3"/><circle cx="-15" cy="5" r="4" fill="${INK}"/>
         <circle cx="16" cy="4" r="9" fill="#FFF" stroke="${INK}" stroke-width="3"/><circle cx="15" cy="5" r="4" fill="${INK}"/>
         <path d="M -28 -10 L -6 -2 M 28 -10 L 6 -2" stroke="#FDE047" stroke-width="4.2" stroke-linecap="round"/>
         <path d="M -18 26 Q 0 14 18 26" fill="none" stroke="#FDE047" stroke-width="3.6" stroke-linecap="round"/>`;
    const steam = obsidian
      ? `<path d="M -20 -66 Q -28 -86 -16 -104 M 18 -66 Q 26 -86 14 -104" fill="none" stroke="#94A3B8" stroke-width="3.2" stroke-linecap="round"/>`
      : `<circle cx="-24" cy="-24" r="7" fill="${color}" stroke="${INK}" stroke-width="2.4"/>
         <circle cx="26" cy="-18" r="6" fill="${color}" stroke="${INK}" stroke-width="2.4"/>`;

    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">
      ${capeSvg}
      <path d="M -44 -32 A 44 34 0 0 1 44 -32" fill="none" stroke="#475569" stroke-width="5" stroke-linecap="round"/>
      <path d="M -46 -32 L 46 -32 L 36 48 L -36 48 Z" fill="${bodyFill}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <ellipse cx="0" cy="-32" rx="46" ry="16" fill="${topFill}" stroke="${INK}" stroke-width="3.6"/>
      ${!obsidian ? `<ellipse cx="0" cy="-33" rx="28" ry="8" fill="#FDE047" opacity="0.85"/>` : ''}
      ${steam}${crownSvg}${faceSvg}
    </g>`;
  }

  function chocolateBarSvg(x, y, scale = 1, rot = 0, big = false) {
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">
      ${big ? `<circle cx="0" cy="0" r="42" fill="#BAE6FD" opacity="0.5"/>` : ''}
      <rect x="-32" y="-20" width="64" height="40" rx="6" fill="#7C3F1D" stroke="${INK}" stroke-width="3.4"/>
      <rect x="-24" y="-12" width="14" height="10" rx="2" fill="#A1562A"/>
      <rect x="-6" y="-12" width="14" height="10" rx="2" fill="#A1562A"/>
      <rect x="-24" y="2" width="14" height="10" rx="2" fill="#A1562A"/>
      <rect x="-6" y="2" width="14" height="10" rx="2" fill="#A1562A"/>
      ${big ? `<rect x="12" y="-19" width="19" height="38" rx="3" fill="#38BDF8" stroke="${INK}" stroke-width="2.6"/>` : ''}
    </g>`;
  }

  function foldingChairSvg(x, y, scale = 0.45) {
    return `<g transform="translate(${x} ${y}) scale(${scale})">
      <g stroke="#475569" stroke-width="6" stroke-linecap="round">
        <line x1="-82" y1="0" x2="-22" y2="88"/><line x1="-18" y1="0" x2="-88" y2="88"/>
        <line x1="18" y1="0" x2="88" y2="88"/><line x1="82" y1="0" x2="22" y2="88"/>
      </g>
      <rect x="-112" y="-8" width="224" height="15" rx="6" fill="#60A5FA" stroke="${INK}" stroke-width="4"/>
    </g>`;
  }

  function wrapComicPanel(inner, bg = PAPER) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 470" width="100%" height="100%">
      <defs>
        <pattern id="wg_dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="4" r="1.2" fill="#94A3B8" opacity="0.22"/>
        </pattern>
      </defs>
      <rect x="0" y="0" width="560" height="470" fill="${bg}"/>
      <rect x="10" y="10" width="540" height="450" fill="url(#wg_dots)"/>
      <line x1="10" y1="395" x2="550" y2="395" stroke="${INK}" stroke-width="3.2"/>
      ${inner}
      <rect x="10" y="10" width="540" height="450" rx="6" fill="none" stroke="${INK}" stroke-width="4.4"/>
    </svg>`;
  }

  // --- CUTSCENE SCRIPTS (built dynamically for Player 1's chosen character!) ---
  function buildCutscenes(p1Char = 'weird') {
    const weirdGuySvg = (opts) => renderCharSvgById(p1Char, opts);
    return {
    intro: {
      title: 'WEIRD GUY COMICS · INTRO',
      panels: [
        wrapComicPanel(`
          ${chocolateBarSvg(385, 355, 0.9, -12, false)}
          ${chocolateBarSvg(440, 365, 0.9, 8, false)}
          ${chocolateBarSvg(412, 325, 1.05, 4, true)}
          ${weirdGuySvg({ x: 165, y: 300, scale: 0.98, mouth: 'chomp', arms: 'up' })}
          ${speechBubble({
            cx: 280, cy: 98, rx: 205, ry: 62, tailX: 195, tailY: 200, spiky: true, fill: '#FEF9C3',
            lines: ['WHOA!! FREE CHOCOLATES!!', 'MY CHOMPERS ARE READY!!'], fontSize: 20
          })}
        `),
        wrapComicPanel(`
          ${weirdGuySvg({ x: 130, y: 305, scale: 0.9, eyes: 'wide', mouth: 'yell', arms: 'up' })}
          ${lavaBucketSvg({ x: 350, y: 315, scale: 0.95, rot: -10, color: '#EF4444' })}
          ${lavaBucketSvg({ x: 455, y: 330, scale: 0.82, rot: 8, color: '#F97316' })}
          ${speechBubble({
            cx: 355, cy: 96, rx: 175, ry: 58, tailX: 355, tailY: 235, spiky: true, fill: '#FEE2E2',
            lines: ['NOT SO FAST, WEIRD GUY!!', "WE'RE POURING LAVA ON YOU!!"], fontSize: 18
          })}
        `, '#FFF7ED'),
        wrapComicPanel(`
          ${chocolateBarSvg(295, 290, 1.15, -14, true)}
          ${weirdGuySvg({ x: 155, y: 300, scale: 0.95, mouth: 'chomp', arms: 'water', waterAura: true })}
          ${lavaBucketSvg({ x: 445, y: 325, scale: 0.85, rot: 14, color: '#7DD3FC', obsidian: true })}
          ${speechBubble({
            cx: 290, cy: 96, rx: 215, ry: 60, tailX: 185, tailY: 205, fill: '#E0F2FE',
            lines: ['BIG CHOCOLATES GIVE ME WATER!!', 'BUMP OR PRESS SPACE TO SPLASH!!'], fontSize: 18
          })}
        `, '#F0F9FF')
      ]
    },
    boss: {
      title: 'WEIRD GUY COMICS · BOSS #1',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 340, y: 285, scale: 1.48, rot: -4, color: '#EF4444', crown: true })}
          ${weirdGuySvg({ x: 115, y: 320, scale: 0.78, eyes: 'wide', mouth: 'yell' })}
          ${speechBubble({
            cx: 285, cy: 88, rx: 210, ry: 56, tailX: 330, tailY: 175, spiky: true, fill: '#FEE2E2',
            lines: ['ENOUGH!! BOW BEFORE', 'KING LAVA BUCKET!!'], fontSize: 21
          })}
        `, '#FEF2F2'),
        wrapComicPanel(`
          ${weirdGuySvg({ x: 200, y: 300, scale: 1.0, mouth: 'chomp', arms: 'water', waterAura: true })}
          ${chocolateBarSvg(395, 345, 1.1, 10, true)}
          ${speechBubble({
            cx: 285, cy: 96, rx: 226, ry: 62, tailX: 215, tailY: 200, fill: '#FEF9C3',
            lines: ['EAT CHOCOLATES, COOL THE KING,', 'THEN BEAT HIS GUARDS!!'], fontSize: 18
          })}
        `, '#F0F9FF')
      ]
    },
    bossReheat1: {
      title: 'WEIRD GUY COMICS · HE REHEATED!!',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 345, y: 285, scale: 1.5, rot: 5, color: '#F97316', crown: true })}
          ${weirdGuySvg({ x: 115, y: 320, scale: 0.78, eyes: 'wide', mouth: 'yell' })}
          ${speechBubble({
            cx: 285, cy: 90, rx: 215, ry: 58, tailX: 335, tailY: 175, spiky: true, fill: '#FFEDD5',
            lines: ['HAHAHA!! I REHEATED MYSELF!!', 'READY FOR ROUND 2?!'], fontSize: 19
          })}
        `, '#FFF7ED'),
        wrapComicPanel(`
          ${weirdGuySvg({ x: 185, y: 300, scale: 0.98, mouth: 'chomp', arms: 'water', waterAura: true })}
          ${lavaBucketSvg({ x: 405, y: 330, scale: 0.75, rot: -8, color: '#EF4444' })}
          ${lavaBucketSvg({ x: 480, y: 335, scale: 0.72, rot: 8, color: '#D946EF' })}
          ${speechBubble({
            cx: 280, cy: 94, rx: 222, ry: 58, tailX: 205, tailY: 200, fill: '#E0F2FE',
            lines: ["AGAIN?! FINE — I'LL COOL YOU", 'AND ALL 3 OF YOUR GUARDS!!'], fontSize: 18
          })}
        `, '#F0F9FF')
      ]
    },
    bossReheat2: {
      title: 'WEIRD GUY COMICS · FINAL REHEAT!!',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 340, y: 282, scale: 1.56, rot: -5, color: '#DC2626', crown: true })}
          ${lavaBucketSvg({ x: 470, y: 335, scale: 0.72, rot: 10, color: '#F97316' })}
          ${weirdGuySvg({ x: 110, y: 320, scale: 0.76, eyes: 'wide', mouth: 'chomp' })}
          ${speechBubble({
            cx: 285, cy: 88, rx: 220, ry: 58, tailX: 335, tailY: 172, spiky: true, fill: '#FEE2E2',
            lines: ['I REHEATED ONE LAST TIME!!', 'MAXIMUM LAVA + ELITE GUARDS!!'], fontSize: 18
          })}
        `, '#FEF2F2'),
        wrapComicPanel(`
          ${weirdGuySvg({ x: 255, y: 300, scale: 1.02, mouth: 'chomp', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 280, cy: 92, rx: 215, ry: 58, tailX: 265, tailY: 195, spiky: true, fill: '#FEF9C3',
            lines: ['BRING IT ON, LAVA KING!!', 'MY CHOMPERS ARE READY!!'], fontSize: 19
          })}
        `, '#F0F9FF')
      ]
    },
    bossObsidian1: {
      title: 'WEIRD GUY COMICS · SOLID OBSIDIAN!!',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 365, y: 300, scale: 1.35, color: '#1E1B4B', crown: true, obsidian: true })}
          ${weirdGuySvg({ x: 145, y: 305, scale: 0.92, mouth: 'smug', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 350, cy: 94, rx: 185, ry: 56, tailX: 365, tailY: 200, fill: '#F1F5F9',
            lines: ['WHOA... NOOO!!', "I'M SOLID OBSIDIAN NOW?!"], fontSize: 19
          })}
        `, '#F8FAFC'),
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 340, y: 300, scale: 1.38, color: '#F97316', crown: true, obsidian: true })}
          <path d="M 320 285 L 342 308 L 365 288 L 352 325" fill="none" stroke="#F97316" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
          ${weirdGuySvg({ x: 135, y: 308, scale: 0.88, eyes: 'wide', mouth: 'yell', arms: 'up' })}
          ${speechBubble({
            cx: 300, cy: 92, rx: 215, ry: 58, tailX: 340, tailY: 200, spiky: true, fill: '#FFEDD5',
            lines: ["WAIT... I'M REHEATING!!", 'SEE YOU AT STAGE 10!!'], fontSize: 19
          })}
        `, '#FFF7ED')
      ]
    },
    bossObsidian2: {
      title: 'WEIRD GUY COMICS · OBSIDIAN AGAIN!!',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 365, y: 300, scale: 1.38, color: '#1E1B4B', crown: true, obsidian: true })}
          ${weirdGuySvg({ x: 145, y: 305, scale: 0.92, mouth: 'smug', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 340, cy: 94, rx: 200, ry: 56, tailX: 365, tailY: 200, fill: '#F1F5F9',
            lines: ['SOLID OBSIDIAN AGAIN?!', 'EVEN MY 3 GUARDS LOST!!'], fontSize: 18
          })}
        `, '#F8FAFC'),
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 340, y: 300, scale: 1.42, color: '#DC2626', crown: true, obsidian: true })}
          <path d="M 315 280 L 340 310 L 368 282 L 355 328" fill="none" stroke="#EF4444" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
          ${weirdGuySvg({ x: 135, y: 308, scale: 0.88, mouth: 'chomp', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 295, cy: 92, rx: 218, ry: 58, tailX: 340, tailY: 200, spiky: true, fill: '#FEE2E2',
            lines: ['ONE LAST ULTRA-REHEAT!!', 'MEET ME AT STAGE 15!!'], fontSize: 19
          })}
        `, '#FEF2F2')
      ]
    },
    bossReheat3: {
      title: 'WEIRD GUY COMICS · MEGA-REHEATED!!',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 340, y: 282, scale: 1.56, rot: 4, color: '#EA580C', crown: true })}
          ${weirdGuySvg({ x: 112, y: 320, scale: 0.78, eyes: 'wide', mouth: 'yell' })}
          ${speechBubble({
            cx: 285, cy: 88, rx: 220, ry: 58, tailX: 335, tailY: 172, spiky: true, fill: '#FFEDD5',
            lines: ['MEGA-REHEAT ACTIVATED!!', '36 HP + 4 ROYAL GUARDS!!'], fontSize: 19
          })}
        `, '#FFF7ED'),
        wrapComicPanel(`
          ${weirdGuySvg({ x: 255, y: 300, scale: 1.0, mouth: 'chomp', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 280, cy: 92, rx: 220, ry: 58, tailX: 265, tailY: 195, fill: '#E0F2FE',
            lines: ['HOW MANY TIMES CAN YOU REHEAT?!', 'SPLASH TIME AGAIN!!'], fontSize: 18
          })}
        `, '#F0F9FF')
      ]
    },
    bossReheat4: {
      title: 'WEIRD GUY COMICS · HYPER-REHEAT FINALE!!',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 340, y: 278, scale: 1.62, rot: -5, color: '#B91C1C', crown: true })}
          ${lavaBucketSvg({ x: 472, y: 335, scale: 0.72, rot: 10, color: '#F97316' })}
          ${weirdGuySvg({ x: 108, y: 320, scale: 0.75, eyes: 'wide', mouth: 'chomp' })}
          ${speechBubble({
            cx: 285, cy: 88, rx: 226, ry: 58, tailX: 335, tailY: 170, spiky: true, fill: '#FEE2E2',
            lines: ['HYPER-REHEAT!! STAGE 25 FINALE!!', '45 HP + 5 ELITE GUARDS!!'], fontSize: 18
          })}
        `, '#FEF2F2'),
        wrapComicPanel(`
          ${weirdGuySvg({ x: 260, y: 300, scale: 1.04, mouth: 'chomp', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 280, cy: 92, rx: 222, ry: 58, tailX: 265, tailY: 195, spiky: true, fill: '#FEF9C3',
            lines: ['THIS ENDS RIGHT NOW!!', 'MY CHOMPERS ARE READY!!'], fontSize: 19
          })}
        `, '#F0F9FF')
      ]
    },
    bossObsidian3: {
      title: 'WEIRD GUY COMICS · OBSIDIAN #3!!',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 365, y: 300, scale: 1.4, color: '#1E1B4B', crown: true, obsidian: true })}
          ${weirdGuySvg({ x: 145, y: 305, scale: 0.92, mouth: 'smug', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 340, cy: 94, rx: 205, ry: 56, tailX: 365, tailY: 200, fill: '#F1F5F9',
            lines: ['THREE TIMES SOLID OBSIDIAN?!', 'IMPOSSIBLE!!'], fontSize: 19
          })}
        `, '#F8FAFC'),
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 340, y: 300, scale: 1.44, color: '#EA580C', crown: true, obsidian: true })}
          <path d="M 315 280 L 340 310 L 368 282 L 355 328" fill="none" stroke="#F97316" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
          ${weirdGuySvg({ x: 135, y: 308, scale: 0.88, mouth: 'chomp', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 295, cy: 92, rx: 222, ry: 58, tailX: 340, tailY: 200, spiky: true, fill: '#FFEDD5',
            lines: ['MEGA-REHEATING FOR STAGE 20!!', "YOU WON'T BEAT CHAPTER 4!!"], fontSize: 18
          })}
        `, '#FFF7ED')
      ]
    },
    bossObsidian4: {
      title: 'WEIRD GUY COMICS · OBSIDIAN #4!!',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 365, y: 300, scale: 1.42, color: '#1E1B4B', crown: true, obsidian: true })}
          ${weirdGuySvg({ x: 145, y: 305, scale: 0.92, mouth: 'smug', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 340, cy: 94, rx: 205, ry: 56, tailX: 365, tailY: 200, fill: '#F1F5F9',
            lines: ['FROZEN INTO OBSIDIAN AGAIN?!', 'MY MEGA-REHEAT FAILED!!'], fontSize: 18
          })}
        `, '#F8FAFC'),
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 340, y: 300, scale: 1.46, color: '#B91C1C', crown: true, obsidian: true })}
          <path d="M 312 278 L 340 312 L 370 280 L 355 330" fill="none" stroke="#EF4444" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
          ${weirdGuySvg({ x: 135, y: 308, scale: 0.88, mouth: 'chomp', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 295, cy: 92, rx: 224, ry: 58, tailX: 340, tailY: 200, spiky: true, fill: '#FEE2E2',
            lines: ['HYPER-REHEATING FOR STAGE 25!!', 'THE FINAL CHAPTER BEGINS!!'], fontSize: 18
          })}
        `, '#FEF2F2')
      ]
    },
    bossObsidian5: {
      title: 'WEIRD GUY COMICS · SUMMON THE EMPEROR!!',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 365, y: 300, scale: 1.42, color: '#1E1B4B', crown: true, obsidian: true })}
          ${weirdGuySvg({ x: 145, y: 305, scale: 0.92, mouth: 'smug', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 340, cy: 94, rx: 208, ry: 56, tailX: 365, tailY: 200, fill: '#F1F5F9',
            lines: ['NOOO!! EVEN MY HYPER-REHEAT', 'TURNED INTO SOLID OBSIDIAN!!'], fontSize: 18
          })}
        `, '#F8FAFC'),
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 350, y: 295, scale: 1.5, rot: -4, color: '#DC2626', emperor: true })}
          ${weirdGuySvg({ x: 112, y: 318, scale: 0.78, eyes: 'wide', mouth: 'yell', arms: 'up' })}
          ${speechBubble({
            cx: 295, cy: 90, rx: 224, ry: 58, tailX: 350, tailY: 180, spiky: true, fill: '#F3E8FF',
            lines: ['STEP ASIDE, KING!!', 'THE LAVA BUCKET EMPEROR AWAKENS!!'], fontSize: 18
          })}
        `, '#FAF5FF')
      ]
    },
    emperorIntro: {
      title: 'WEIRD GUY COMICS · THE EMPEROR!!',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 355, y: 290, scale: 1.58, rot: -4, color: '#EF4444', emperor: true })}
          <circle cx="215" cy="255" r="20" fill="#F97316" stroke="#E879F9" stroke-width="4"/>
          <circle cx="215" cy="255" r="10" fill="#FEF08A"/>
          ${weirdGuySvg({ x: 108, y: 320, scale: 0.76, eyes: 'wide', mouth: 'yell' })}
          ${speechBubble({
            cx: 285, cy: 86, rx: 228, ry: 58, tailX: 350, tailY: 170, spiky: true, fill: '#FEE2E2',
            lines: ['I AM THE LAVA BUCKET EMPEROR!!', 'MY FIREBALLS GO THROUGH WALLS!!'], fontSize: 18
          })}
        `, '#FEF2F2'),
        wrapComicPanel(`
          ${weirdGuySvg({ x: 255, y: 300, scale: 1.04, mouth: 'chomp', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 280, cy: 92, rx: 225, ry: 58, tailX: 265, tailY: 195, spiky: true, fill: '#FEF9C3',
            lines: ['WALL-PIERCING FIREBALLS?!', 'MY CHOMPERS ARE READY FOR YOU!!'], fontSize: 18
          })}
        `, '#F0F9FF')
      ]
    },
    emperorObsidian: {
      title: 'WEIRD GUY COMICS · EMPEROR FROZEN!!',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 365, y: 300, scale: 1.48, color: '#1E1B4B', emperor: true, obsidian: true })}
          ${weirdGuySvg({ x: 145, y: 305, scale: 0.92, mouth: 'smug', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 335, cy: 94, rx: 210, ry: 56, tailX: 365, tailY: 200, fill: '#F1F5F9',
            lines: ['THE EMPEROR... TURNED TO', 'SOLID OBSIDIAN?! IMPOSSIBLE!!'], fontSize: 18
          })}
        `, '#F8FAFC'),
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 350, y: 295, scale: 1.45, rot: 5, color: '#A855F7', crown: true })}
          ${weirdGuySvg({ x: 112, y: 318, scale: 0.78, eyes: 'wide', mouth: 'yell', arms: 'up' })}
          ${speechBubble({
            cx: 295, cy: 90, rx: 224, ry: 58, tailX: 350, tailY: 185, spiky: true, fill: '#F3E8FF',
            lines: ['HEH HEH... NEXT UP:', 'THE MAGMA PHANTOM IN CHAPTER 7!!'], fontSize: 18
          })}
        `, '#FAF5FF')
      ]
    },
    phantomIntro: {
      title: 'WEIRD GUY COMICS · MAGMA PHANTOM!!',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 355, y: 290, scale: 1.5, rot: -6, color: '#A855F7', crown: true })}
          ${weirdGuySvg({ x: 112, y: 320, scale: 0.78, eyes: 'wide', mouth: 'yell' })}
          ${speechBubble({
            cx: 285, cy: 88, rx: 224, ry: 58, tailX: 350, tailY: 175, spiky: true, fill: '#F3E8FF',
            lines: ['BOO!! I AM THE MAGMA PHANTOM!!', 'I CAN TELEPORT ANYWHERE!!'], fontSize: 18
          })}
        `, '#FAF5FF'),
        wrapComicPanel(`
          ${weirdGuySvg({ x: 255, y: 300, scale: 1.02, mouth: 'chomp', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 280, cy: 92, rx: 222, ry: 58, tailX: 265, tailY: 195, fill: '#E0F2FE',
            lines: ['TELEPORT ALL YOU WANT!!', 'MY WATER STILL FINDS YOU!!'], fontSize: 18
          })}
        `, '#F0F9FF')
      ]
    },
    phantomObsidian: {
      title: 'WEIRD GUY COMICS · PHANTOM COOLED!!',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 365, y: 300, scale: 1.42, color: '#1E1B4B', crown: true, obsidian: true })}
          ${weirdGuySvg({ x: 145, y: 305, scale: 0.92, mouth: 'smug', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 340, cy: 94, rx: 205, ry: 56, tailX: 365, tailY: 200, fill: '#F1F5F9',
            lines: ['HOW DID YOU SPLASH A GHOST?!', 'NOW I AM OBSIDIAN!!'], fontSize: 18
          })}
        `, '#F8FAFC'),
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 350, y: 288, scale: 1.62, rot: 2, color: '#EA580C', crown: true })}
          ${weirdGuySvg({ x: 108, y: 320, scale: 0.75, eyes: 'wide', mouth: 'yell', arms: 'up' })}
          ${speechBubble({
            cx: 290, cy: 88, rx: 226, ry: 58, tailX: 345, tailY: 170, spiky: true, fill: '#FFEDD5',
            lines: ['RUMBLE!! THE VOLCANO TITAN', 'AWAITS IN CHAPTER 8!!'], fontSize: 18
          })}
        `, '#FFF7ED')
      ]
    },
    titanIntro: {
      title: 'WEIRD GUY COMICS · VOLCANO TITAN!!',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 355, y: 282, scale: 1.65, rot: 0, color: '#EA580C', crown: true })}
          ${weirdGuySvg({ x: 108, y: 322, scale: 0.74, eyes: 'wide', mouth: 'yell' })}
          ${speechBubble({
            cx: 285, cy: 86, rx: 228, ry: 58, tailX: 345, tailY: 165, spiky: true, fill: '#FFEDD5',
            lines: ['I AM THE VOLCANO TITAN!!', 'DODGE MY 8-WAY LAVA ERUPTIONS!!'], fontSize: 18
          })}
        `, '#FFF7ED'),
        wrapComicPanel(`
          ${weirdGuySvg({ x: 255, y: 300, scale: 1.02, mouth: 'chomp', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 280, cy: 92, rx: 222, ry: 58, tailX: 265, tailY: 195, fill: '#FEF9C3',
            lines: ['BIGGER BUCKET JUST MEANS', 'A BIGGER SPLASH!!'], fontSize: 19
          })}
        `, '#F0F9FF')
      ]
    },
    titanObsidian: {
      title: 'WEIRD GUY COMICS · TITAN FROZEN!!',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 365, y: 295, scale: 1.56, color: '#1E1B4B', crown: true, obsidian: true })}
          ${weirdGuySvg({ x: 140, y: 308, scale: 0.9, mouth: 'smug', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 340, cy: 94, rx: 210, ry: 56, tailX: 365, tailY: 195, fill: '#F1F5F9',
            lines: ['MY VOLCANO... EXTINGUISHED?!', 'SOLID OBSIDIAN TITAN!!'], fontSize: 18
          })}
        `, '#F8FAFC'),
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 350, y: 285, scale: 1.62, rot: -4, color: '#DC2626', emperor: true })}
          ${weirdGuySvg({ x: 108, y: 320, scale: 0.74, eyes: 'wide', mouth: 'chomp', arms: 'up' })}
          ${speechBubble({
            cx: 290, cy: 88, rx: 228, ry: 58, tailX: 345, tailY: 170, spiky: true, fill: '#FEE2E2',
            lines: ['ONLY ONE BOSS REMAINS:', 'THE COSMIC LAVA OVERLORD!!'], fontSize: 18
          })}
        `, '#FEF2F2')
      ]
    },
    overlordIntro: {
      title: 'WEIRD GUY COMICS · COSMIC OVERLORD!!',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 355, y: 282, scale: 1.68, rot: -3, color: '#DC2626', emperor: true })}
          <circle cx="210" cy="250" r="20" fill="#F97316" stroke="#E879F9" stroke-width="4"/>
          <circle cx="210" cy="250" r="10" fill="#FEF08A"/>
          ${weirdGuySvg({ x: 105, y: 322, scale: 0.74, eyes: 'wide', mouth: 'chomp' })}
          ${speechBubble({
            cx: 285, cy: 84, rx: 232, ry: 58, tailX: 345, tailY: 162, spiky: true, fill: '#FEE2E2',
            lines: ['I AM THE COSMIC LAVA OVERLORD!!', 'TELEPORTS, ERUPTIONS & FIREBALLS!!'], fontSize: 17
          })}
        `, '#FEF2F2'),
        wrapComicPanel(`
          ${weirdGuySvg({ x: 255, y: 300, scale: 1.05, mouth: 'chomp', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 280, cy: 92, rx: 226, ry: 58, tailX: 265, tailY: 195, spiky: true, fill: '#FEF9C3',
            lines: ['STAGE 45 COSMIC BATTLE!!', 'MY CHOMPERS ARE READY!!'], fontSize: 19
          })}
        `, '#F0F9FF')
      ]
    },
    overlordObsidian: {
      title: 'WEIRD GUY COMICS · OVERLORD FROZEN!!',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 365, y: 295, scale: 1.58, color: '#1E1B4B', emperor: true, obsidian: true })}
          ${weirdGuySvg({ x: 140, y: 308, scale: 0.9, mouth: 'smug', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 340, cy: 94, rx: 214, ry: 56, tailX: 365, tailY: 195, fill: '#F1F5F9',
            lines: ['MY COSMIC LAVA... SOLID OBSIDIAN?!', 'IMPOSSIBLE!!'], fontSize: 18
          })}
        `, '#F8FAFC'),
        wrapComicPanel(`
          ${weirdGuySvg({ x: 255, y: 302, scale: 1.0, eyes: 'wide', mouth: 'chomp', arms: 'up' })}
          ${speechBubble({
            cx: 280, cy: 90, rx: 228, ry: 58, tailX: 265, tailY: 195, spiky: true, fill: '#E0F2FE',
            lines: ['A QUANTUM RIFT JUST OPENED!!', 'ONWARD TO CHAPTER 10!!'], fontSize: 18
          })}
        `, '#F0F9FF')
      ]
    },
    emperorRebornIntro: {
      title: 'WEIRD GUY COMICS · EMPEROR REBORN!!',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 355, y: 288, scale: 1.62, rot: -4, color: '#EF4444', emperor: true })}
          <circle cx="210" cy="250" r="18" fill="#F97316" stroke="#C084FC" stroke-width="4"/>
          <circle cx="210" cy="250" r="9" fill="#FEF08A"/>
          ${weirdGuySvg({ x: 108, y: 320, scale: 0.74, eyes: 'wide', mouth: 'chomp' })}
          ${speechBubble({
            cx: 288, cy: 86, rx: 230, ry: 58, tailX: 348, tailY: 168, spiky: true, fill: '#F3E8FF',
            lines: ['I AM REBORN IN THE QUANTUM RIFT!!', 'DODGE MY WALL-PIERCING FIREBALLS!!'], fontSize: 17
          })}
        `, '#FAF5FF'),
        wrapComicPanel(`
          ${weirdGuySvg({ x: 255, y: 300, scale: 1.04, mouth: 'chomp', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 280, cy: 92, rx: 220, ry: 58, tailX: 265, tailY: 195, spiky: true, fill: '#FEF9C3',
            lines: ['STAGE 50 BOSS REMATCH!!', 'TIME TO COOL YOU DOWN AGAIN!!'], fontSize: 18
          })}
        `, '#F0F9FF')
      ]
    },
    emperorRebornObsidian: {
      title: 'WEIRD GUY COMICS · EMPEROR OBSIDIAN AGAIN!!',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 365, y: 298, scale: 1.52, color: '#1E1B4B', emperor: true, obsidian: true })}
          ${weirdGuySvg({ x: 140, y: 308, scale: 0.9, mouth: 'smug', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 340, cy: 94, rx: 210, ry: 56, tailX: 365, tailY: 195, fill: '#F1F5F9',
            lines: ['NOT OBSIDIAN TWICE!!', 'MY CROWN IS FROZEN SOLID!!'], fontSize: 18
          })}
        `, '#F8FAFC'),
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 350, y: 290, scale: 1.58, rot: 4, color: '#F97316', crown: true })}
          ${weirdGuySvg({ x: 108, y: 320, scale: 0.74, eyes: 'wide', mouth: 'chomp', arms: 'up' })}
          ${speechBubble({
            cx: 290, cy: 88, rx: 226, ry: 58, tailX: 345, tailY: 172, spiky: true, fill: '#FFEDD5',
            lines: ['NEXT UP: THE CYBER-CITADEL', 'AND VOLCANO TITAN OMEGA!!'], fontSize: 18
          })}
        `, '#FFF7ED')
      ]
    },
    titanOmegaIntro: {
      title: 'WEIRD GUY COMICS · VOLCANO TITAN OMEGA!!',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 355, y: 285, scale: 1.66, rot: 3, color: '#EA580C', crown: true })}
          ${weirdGuySvg({ x: 106, y: 322, scale: 0.74, eyes: 'wide', mouth: 'chomp' })}
          ${speechBubble({
            cx: 285, cy: 84, rx: 232, ry: 58, tailX: 345, tailY: 165, spiky: true, fill: '#FFEDD5',
            lines: ['VOLCANO TITAN OMEGA AWAKENS!!', 'FEEL MY MEGA MAGMA RINGS!!'], fontSize: 18
          })}
        `, '#FFF7ED'),
        wrapComicPanel(`
          ${weirdGuySvg({ x: 255, y: 300, scale: 1.04, mouth: 'chomp', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 280, cy: 92, rx: 222, ry: 58, tailX: 265, tailY: 195, spiky: true, fill: '#FEF9C3',
            lines: ['STAGE 55 MELTDOWN!!', 'SPLASH THE TITAN INTO OBSIDIAN!!'], fontSize: 18
          })}
        `, '#F0F9FF')
      ]
    },
    titanOmegaObsidian: {
      title: 'WEIRD GUY COMICS · TITAN OMEGA COOLED!!',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 365, y: 295, scale: 1.58, color: '#1E1B4B', crown: true, obsidian: true })}
          ${weirdGuySvg({ x: 140, y: 308, scale: 0.9, mouth: 'smug', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 340, cy: 94, rx: 212, ry: 56, tailX: 365, tailY: 195, fill: '#F1F5F9',
            lines: ['OMEGA... TURNED TO ROCK?!', 'WHO CAN STOP THESE CHOMPERS?!'], fontSize: 18
          })}
        `, '#F8FAFC'),
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 350, y: 284, scale: 1.66, rot: -4, color: '#DC2626', emperor: true })}
          ${weirdGuySvg({ x: 108, y: 320, scale: 0.74, eyes: 'wide', mouth: 'chomp', arms: 'up' })}
          ${speechBubble({
            cx: 290, cy: 88, rx: 230, ry: 58, tailX: 345, tailY: 168, spiky: true, fill: '#FEE2E2',
            lines: ['CHAPTER 12 AWAITS: THE ULTIMATE', 'SUPREME LAVA OVERLORD!!'], fontSize: 18
          })}
        `, '#FEF2F2')
      ]
    },
    supremeOverlordIntro: {
      title: 'WEIRD GUY COMICS · STAGE 60 GRAND FINALE!!',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 355, y: 280, scale: 1.72, rot: -3, color: '#DC2626', emperor: true })}
          <circle cx="206" cy="246" r="22" fill="#F97316" stroke="#38BDF8" stroke-width="4"/>
          <circle cx="206" cy="246" r="11" fill="#FEF08A"/>
          ${weirdGuySvg({ x: 105, y: 322, scale: 0.74, eyes: 'wide', mouth: 'chomp' })}
          ${speechBubble({
            cx: 285, cy: 84, rx: 234, ry: 58, tailX: 345, tailY: 160, spiky: true, fill: '#FEE2E2',
            lines: ['BEHOLD THE SUPREME LAVA OVERLORD!!', '100 HP & 5 ELITE ROYAL GUARDS!!'], fontSize: 17
          })}
        `, '#FEF2F2'),
        wrapComicPanel(`
          ${weirdGuySvg({ x: 255, y: 300, scale: 1.06, mouth: 'chomp', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 280, cy: 92, rx: 226, ry: 58, tailX: 265, tailY: 195, spiky: true, fill: '#FEF9C3',
            lines: ['STAGE 60 BOSS SHOWDOWN!!', 'MY CHOMPERS ARE READY!!'], fontSize: 19
          })}
        `, '#F0F9FF')
      ]
    },
    supremeOverlordObsidian: {
      title: 'WEIRD GUY COMICS · OVERLORD COOLED!!',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 365, y: 295, scale: 1.58, color: '#1E1B4B', emperor: true, obsidian: true })}
          ${weirdGuySvg({ x: 140, y: 308, scale: 0.9, mouth: 'smug', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 340, cy: 94, rx: 214, ry: 56, tailX: 365, tailY: 195, fill: '#F1F5F9',
            lines: ['SUPREME OVERLORD... FROZEN?!', 'SOLID OBSIDIAN!!'], fontSize: 18
          })}
        `, '#F8FAFC'),
        wrapComicPanel(`
          ${weirdGuySvg({ x: 255, y: 302, scale: 1.0, eyes: 'wide', mouth: 'chomp', arms: 'up' })}
          ${speechBubble({
            cx: 280, cy: 90, rx: 230, ry: 58, tailX: 265, tailY: 195, spiky: true, fill: '#DCFCE7',
            lines: ['THE CRYSTAL CAVERNS OPENED!!', 'ONWARD TO CHAPTER 13!!'], fontSize: 18
          })}
        `, '#F0FDF4')
      ]
    },
    pharaohIntro: {
      title: 'WEIRD GUY COMICS · PHANTOM PHARAOH!!',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 355, y: 288, scale: 1.62, rot: -4, color: '#A855F7', crown: true })}
          ${weirdGuySvg({ x: 108, y: 320, scale: 0.74, eyes: 'wide', mouth: 'chomp' })}
          ${speechBubble({
            cx: 288, cy: 86, rx: 230, ry: 58, tailX: 348, tailY: 168, spiky: true, fill: '#F3E8FF',
            lines: ['I AM THE PHANTOM PHARAOH!!', 'CATCH ME IF YOU CAN!!'], fontSize: 18
          })}
        `, '#FAF5FF'),
        wrapComicPanel(`
          ${weirdGuySvg({ x: 255, y: 300, scale: 1.04, mouth: 'chomp', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 280, cy: 92, rx: 222, ry: 58, tailX: 265, tailY: 195, spiky: true, fill: '#FEF9C3',
            lines: ['STAGE 65 CRYSTAL BATTLE!!', 'SPLASH THAT TELEPORTING BUCKET!!'], fontSize: 17
          })}
        `, '#F0F9FF')
      ]
    },
    pharaohObsidian: {
      title: 'WEIRD GUY COMICS · PHARAOH FROZEN!!',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 365, y: 298, scale: 1.52, color: '#1E1B4B', crown: true, obsidian: true })}
          ${weirdGuySvg({ x: 140, y: 308, scale: 0.9, mouth: 'smug', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 340, cy: 94, rx: 210, ry: 56, tailX: 365, tailY: 195, fill: '#F1F5F9',
            lines: ['MY CRYSTAL TELEPORT FAILED!!', 'OBSIDIAN STATUE!!'], fontSize: 18
          })}
        `, '#F8FAFC'),
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 350, y: 290, scale: 1.58, rot: 4, color: '#F97316', crown: true })}
          ${weirdGuySvg({ x: 108, y: 320, scale: 0.74, eyes: 'wide', mouth: 'chomp', arms: 'up' })}
          ${speechBubble({
            cx: 290, cy: 88, rx: 226, ry: 58, tailX: 345, tailY: 172, spiky: true, fill: '#FFEDD5',
            lines: ['NEXT STOP: THE TIME-WARP', 'BAKERY & CHRONO TITAN!!'], fontSize: 18
          })}
        `, '#FFF7ED')
      ]
    },
    chronoTitanIntro: {
      title: 'WEIRD GUY COMICS · CHRONO VOLCANO TITAN!!',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 355, y: 285, scale: 1.66, rot: 3, color: '#EA580C', crown: true })}
          ${weirdGuySvg({ x: 106, y: 322, scale: 0.74, eyes: 'wide', mouth: 'chomp' })}
          ${speechBubble({
            cx: 285, cy: 84, rx: 232, ry: 58, tailX: 345, tailY: 165, spiky: true, fill: '#FFEDD5',
            lines: ['THE CHRONO VOLCANO TITAN!!', 'DODGE MY 8-WAY MAGMA RINGS!!'], fontSize: 17
          })}
        `, '#FFF7ED'),
        wrapComicPanel(`
          ${weirdGuySvg({ x: 255, y: 300, scale: 1.04, mouth: 'chomp', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 280, cy: 92, rx: 222, ry: 58, tailX: 265, tailY: 195, spiky: true, fill: '#FEF9C3',
            lines: ['STAGE 70 TIME-WARP CLASH!!', 'COOL THE CHRONO TITAN!!'], fontSize: 18
          })}
        `, '#F0F9FF')
      ]
    },
    chronoTitanObsidian: {
      title: 'WEIRD GUY COMICS · CHRONO TITAN COOLED!!',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 365, y: 295, scale: 1.58, color: '#1E1B4B', crown: true, obsidian: true })}
          ${weirdGuySvg({ x: 140, y: 308, scale: 0.9, mouth: 'smug', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 340, cy: 94, rx: 212, ry: 56, tailX: 365, tailY: 195, fill: '#F1F5F9',
            lines: ['OUT OF TIME... AND OUT OF LAVA!!', 'SOLID OBSIDIAN!!'], fontSize: 18
          })}
        `, '#F8FAFC'),
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 350, y: 284, scale: 1.68, rot: -4, color: '#DC2626', emperor: true })}
          ${weirdGuySvg({ x: 108, y: 320, scale: 0.74, eyes: 'wide', mouth: 'chomp', arms: 'up' })}
          ${speechBubble({
            cx: 290, cy: 88, rx: 230, ry: 58, tailX: 345, tailY: 168, spiky: true, fill: '#FEE2E2',
            lines: ['CHAPTER 15 AWAITS: THE', 'INFINITY LAVA EMPEROR!!'], fontSize: 18
          })}
        `, '#FEF2F2')
      ]
    },
    infinityEmperorIntro: {
      title: 'WEIRD GUY COMICS · STAGE 75 GRAND FINALE!!',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 355, y: 280, scale: 1.72, rot: -3, color: '#DC2626', emperor: true })}
          <circle cx="206" cy="246" r="22" fill="#F97316" stroke="#38BDF8" stroke-width="4"/>
          <circle cx="206" cy="246" r="11" fill="#FEF08A"/>
          ${weirdGuySvg({ x: 105, y: 322, scale: 0.74, eyes: 'wide', mouth: 'chomp' })}
          ${speechBubble({
            cx: 285, cy: 84, rx: 234, ry: 58, tailX: 345, tailY: 160, spiky: true, fill: '#FEE2E2',
            lines: ['I AM THE INFINITY LAVA EMPEROR!!', '145 HP & 5 INFINITY GUARDS!!'], fontSize: 17
          })}
        `, '#FEF2F2'),
        wrapComicPanel(`
          ${weirdGuySvg({ x: 255, y: 300, scale: 1.06, mouth: 'chomp', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 280, cy: 92, rx: 226, ry: 58, tailX: 265, tailY: 195, spiky: true, fill: '#FEF9C3',
            lines: ['STAGE 75 GRAND FINALE!!', 'MY CHOMPERS ARE READY!!'], fontSize: 19
          })}
        `, '#F0F9FF')
      ]
    },
    victory: {
      title: 'WEIRD GUY COMICS · VICTORY!!',
      panels: [
        wrapComicPanel(`
          ${lavaBucketSvg({ x: 365, y: 300, scale: 1.35, color: '#1E1B4B', crown: true, obsidian: true })}
          ${weirdGuySvg({ x: 145, y: 305, scale: 0.92, mouth: 'smug', arms: 'water', waterAura: true })}
          ${speechBubble({
            cx: 350, cy: 94, rx: 175, ry: 54, tailX: 365, tailY: 200, fill: '#F1F5F9',
            lines: ['WHOA... NOOO!!', "I'M SOLID OBSIDIAN NOW?!"], fontSize: 19
          })}
        `, '#F8FAFC'),
        wrapComicPanel(`
          ${foldingChairSvg(455, 355, 0.45)}
          ${chocolateBarSvg(140, 365, 0.9, -8, false)}
          ${chocolateBarSvg(205, 365, 0.9, 6, true)}
          ${chocolateBarSvg(280, 365, 0.9, -5, false)}
          ${chocolateBarSvg(345, 365, 0.9, 10, true)}
          ${weirdGuySvg({ x: 245, y: 270, scale: 0.96, mouth: 'chomp', arms: 'up' })}
          ${speechBubble({
            cx: 280, cy: 88, rx: 210, ry: 56, tailX: 255, tailY: 175, spiky: true, fill: '#FEF9C3',
            lines: ['CHOMP! MUNCH! VICTORY!!', 'ALL THE CHOCOLATES ARE MINE!!'], fontSize: 19
          })}
        `, '#FEFCE8'),
        wrapComicPanel(`
          ${weirdGuySvg({ x: 280, y: 295, scale: 1.05, mouth: 'smug', arms: 'up' })}
          ${speechBubble({
            cx: 280, cy: 95, rx: 220, ry: 58, tailX: 280, tailY: 195, fill: '#DCFCE7',
            lines: ['YOU BEAT THE CAMPAIGN!!', 'MY CHOMPERS ARE ALWAYS READY!'], fontSize: 19
          })}
        `, '#F0FDF4')
      ]
    }
    };
  }

  // Canonical Interrupting Guy from superbear1859/weird-guy-comics Volume #14 (filled dark oval dot eyes!)
  function interruptingGuySvg({ x = 75, y = 325, scale = 0.78, rot = 0, mouth = 'yell', arms = 'up', waterAura = false }) {
    const torso = `<path d="M -2 -8 C -16 -2, -16 44, 0 54 C 15 44, 15 -2, 2 -8 Z" fill="#FFF" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>`;
    const legs = `<path d="M -5 51 Q -14 75 -22 98 M 5 51 Q 14 75 22 98" stroke="${INK}" stroke-width="3.6" stroke-linecap="round" fill="none"/>`;
    const armSvg = arms === 'up'
      ? `<path d="M -11 12 L -50 -20 M 11 12 L 50 -16" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>`
      : `<path d="M -11 14 L -48 22 M 11 14 L 48 18" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>`;
    const head = `<path d="M 0 -92 C 26 -93, 44 -74, 42 -48 C 43 -22, 24 -7, 0 -8 C -25 -7, -43 -23, -42 -49 C -43 -75, -24 -92, 0 -92 Z" fill="#FFF" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>`;
    const eyebrows = `<path d="M -25 -108 L 0 -70 L 25 -108" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    const dotEyes = `<ellipse cx="-13" cy="-65" rx="5.5" ry="8.5" fill="${INK}"/><ellipse cx="13" cy="-65" rx="5.5" ry="8.5" fill="${INK}"/>`;
    const mouthSvg = mouth === 'yell'
      ? `<ellipse cx="0" cy="-34" rx="14" ry="19" fill="${INK}"/><ellipse cx="0" cy="-25" rx="8" ry="5.5" fill="#DC2626"/>`
      : `<ellipse cx="0" cy="-35" rx="11.5" ry="16" fill="${INK}"/>`;
    const aura = waterAura
      ? `<circle cx="0" cy="-10" r="90" fill="#FBCFE8" opacity="0.45" stroke="#EC4899" stroke-width="3" stroke-dasharray="10 6"/>`
      : '';
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">
      ${aura}${legs}${torso}${armSvg}${head}${eyebrows}${dotEyes}${mouthSvg}
    </g>`;
  }

  const TWO_P_LINES = {
    intro: [
      ['WAIT!! I AM HERE TOO!!', 'INTERRUPTING GUY!!'],
      ['HEY! DONT POUR LAVA', 'ON ME EITHER!!'],
      ['WE BOTH GET WATER!!', 'CO-OP SPLASH TIME!!']
    ],
    victory: [
      ['HA!! WE BOTH', 'COOLED HIM!!'],
      ['SAVE SOME CHOCOLATES', 'FOR ME TOO!!'],
      ['BEST 2-PLAYER TEAM', 'EVER!!']
    ]
  };

  // Canonical Wrong Guy from superbear1859/weird-guy-comics Volume #17 (wearing bright cartoon underpants!)
  function wrongGuySvg({ x = 480, y = 332, scale = 0.64, rot = 0, mouth = 'open', arms = 'up', waterAura = false }) {
    const underpantsSvg = `<g transform="translate(0 38) scale(1.18)">
      <path d="M -28 -4 L 28 -4 L 22 25 L 7 14 L -7 14 L -22 25 Z" fill="#E0F2FE" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M -9 0 Q -6 8 -7 14 M 9 0 Q 6 8 7 14" fill="none" stroke="#0284C7" stroke-width="2.4" stroke-linecap="round"/>
      <rect x="-29" y="-10" width="58" height="11" rx="3.5" fill="#38BDF8" stroke="${INK}" stroke-width="3"/>
    </g>`;
    const torso = `<path d="M -2 -8 C -16 -2, -16 44, 0 54 C 15 44, 15 -2, 2 -8 Z" fill="#FFF" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>`;
    const legs = `<path d="M -5 51 Q -14 75 -22 98 M 5 51 Q 14 75 22 98" stroke="${INK}" stroke-width="3.6" stroke-linecap="round" fill="none"/>`;
    const armSvg = arms === 'up'
      ? `<path d="M -11 12 L -50 -20 M 11 12 L 50 -16" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>`
      : `<path d="M -11 14 L -48 22 M 11 14 L 48 18" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>`;
    const head = `<path d="M 0 -92 C 26 -93, 44 -74, 42 -48 C 43 -22, 24 -7, 0 -8 C -25 -7, -43 -23, -42 -49 C -43 -75, -24 -92, 0 -92 Z" fill="#FFF" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>`;
    const eyebrows = `<path d="M -25 -108 L 0 -70 L 25 -108" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    const eyeSvg = `<path d="M -12 -75 L -11 -56 M 12 -75 L 13 -56" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>`;
    const mouthSvg = mouth === 'chomp'
      ? `<ellipse cx="0" cy="-34" rx="22" ry="24" fill="${INK}"/><path d="M -16 -46 L -8 -36 L 0 -46 L 8 -36 L 16 -46" fill="#FFF"/>`
      : `<ellipse cx="0" cy="-36" rx="12" ry="17" fill="${INK}"/>`;
    const aura = waterAura
      ? `<circle cx="0" cy="-10" r="90" fill="#DCFCE7" opacity="0.45" stroke="#22C55E" stroke-width="3" stroke-dasharray="10 6"/>`
      : '';
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">
      ${aura}${legs}${torso}${underpantsSvg}${armSvg}${head}${eyebrows}${eyeSvg}${mouthSvg}
    </g>`;
  }

  // Player 4: Cabilo (happy expression + elastic underwear armbands!)
  function cabiloSvg({ x = 280, y = 344, scale = 0.58, rot = 0, mouth = 'chomp', arms = 'up', waterAura = false }) {
    const torso = `<path d="M -2 -8 C -16 -2, -16 44, 0 54 C 15 44, 15 -2, 2 -8 Z" fill="#FFF" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>`;
    const legs = `<path d="M -5 51 Q -14 75 -22 98 M 5 51 Q 14 75 22 98" stroke="${INK}" stroke-width="3.6" stroke-linecap="round" fill="none"/>`;
    const armSvg = arms === 'up'
      ? `<path d="M -11 12 L -50 -20 M 11 12 L 50 -16" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>`
      : `<path d="M -11 14 L -48 22 M 11 14 L 48 18" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>`;
    const miniUnderwear = `
      <path d="M -15 -4 L 15 -4 L 12 14 L 4 7 L -4 7 L -12 14 Z" fill="#FFF7ED" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M -5 -2 Q -3 3 -4 7 M 5 -2 Q 3 3 4 7" fill="none" stroke="#EA580C" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="-16" y="-9" width="32" height="7" rx="2.5" fill="#FB923C" stroke="${INK}" stroke-width="2.4"/>`;
    const armbandsSvg = arms === 'up'
      ? `<g>
          <g transform="translate(-31 -4) rotate(-35)">${miniUnderwear}</g>
          <g transform="translate(31 -2) rotate(35)">${miniUnderwear}</g>
        </g>`
      : `<g>
          <g transform="translate(-30 18) rotate(-15)">${miniUnderwear}</g>
          <g transform="translate(30 16) rotate(15)">${miniUnderwear}</g>
        </g>`;
    const head = `<path d="M 0 -92 C 26 -93, 44 -74, 42 -48 C 43 -22, 24 -7, 0 -8 C -25 -7, -43 -23, -42 -49 C -43 -75, -24 -92, 0 -92 Z" fill="#FFF" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>`;
    // Happy arched eyebrows
    const eyebrows = `<path d="M -27 -84 Q -14 -99 -3 -86 M 3 -86 Q 14 -99 27 -84" fill="none" stroke="#FB923C" stroke-width="6" stroke-linecap="round"/>
      <path d="M -27 -84 Q -14 -99 -3 -86 M 3 -86 Q 14 -99 27 -84" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`;
    // Happy smiling eyes + rosy cheeks
    const eyeSvg = `<ellipse cx="-24" cy="-50" rx="8" ry="5" fill="#FDBA74" opacity="0.65"/>
      <ellipse cx="24" cy="-50" rx="8" ry="5" fill="#FDBA74" opacity="0.65"/>
      <path d="M -22 -61 Q -13 -75 -4 -61 M 4 -61 Q 13 -75 22 -61" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
    // Big joyful open smile
    const mouthSvg = `<path d="M -22 -42 Q 0 -36 22 -42 Q 16 -14 0 -14 Q -16 -14 -22 -42 Z" fill="${INK}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M -17 -40 Q 0 -35 17 -40 L 14 -31 Q 0 -28 -14 -31 Z" fill="#FFF"/>
      <ellipse cx="0" cy="-21" rx="8" ry="4.5" fill="#FB7185"/>`;
    const aura = waterAura
      ? `<circle cx="0" cy="-10" r="90" fill="#FFEDD5" opacity="0.45" stroke="#FB923C" stroke-width="3" stroke-dasharray="10 6"/>`
      : '';
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">
      ${aura}${legs}${torso}${armSvg}${armbandsSvg}${head}${eyebrows}${eyeSvg}${mouthSvg}
    </g>`;
  }

  const THREE_P_LINES = {
    intro: [
      ['HI!! I AM THE WRONG GUY!!', '(YES, IN UNDERPANTS!)'],
      ['WAIT — AM I EVEN', 'IN THE RIGHT GAME?!'],
      ['3-PLAYER CO-OP!!', 'UNDERPANTS POWER!!']
    ],
    victory: [
      ['WHOA!! WE FROZE HIM', 'INTO OBSIDIAN!!'],
      ['MY UNDERPANTS SAVED', 'THE DAY!!'],
      ['BEST 3-PLAYER SQUAD', 'EVER!!']
    ]
  };

  const FOUR_P_LINES = {
    intro: [
      ['HI FRIENDS!! CABILO HERE!!', 'ARMBANDS READY!!'],
      ['4-PLAYER CO-OP!!', 'THIS IS GOING TO BE SO FUN!!'],
      ['LET\'S CHOMP EVERY', 'CHOCOLATE TOGETHER!!']
    ],
    victory: [
      ['YAY!! CABILO + THE SQUAD', 'DID IT!!'],
      ['UNDERWEAR ARMBANDS', 'FOR THE WIN!!'],
      ['BEST 4-PLAYER TEAM', 'EVER!!']
    ]
  };

  const CHAR_BUBBLE_STYLE = {
    weird: { fill: '#FEF9C3', spiky: true },
    interrupting: { fill: '#FCE7F3', spiky: true },
    wrong: { fill: '#DCFCE7', spiky: false },
    cabilo: { fill: '#FFEDD5', spiky: false }
  };

  function getCameoLines(charId, key, idx) {
    if (charId === 'interrupting') {
      const c = TWO_P_LINES[key];
      if (c && c[idx]) return c[idx];
      return idx === 0 ? ['WAIT!! INTERRUPTING GUY', 'IS HERE TOO!!'] : ['WE GOT THIS!!', 'CO-OP TIME!!'];
    }
    if (charId === 'wrong') {
      const c = THREE_P_LINES[key];
      if (c && c[idx]) return c[idx];
      return idx === 0 ? ['HI!! WRONG GUY HERE!!', '(IN UNDERPANTS!)'] : ['CO-OP SQUAD!!', 'LET US CHOMP!!'];
    }
    if (charId === 'cabilo') {
      const c = FOUR_P_LINES[key];
      if (c && c[idx]) return c[idx];
      return idx === 0 ? ['YAY!! CABILO IS HERE!!', 'ARMBAND POWER!!'] : ['CO-OP SQUAD!!', 'SO HAPPY TO HELP!!'];
    }
    return idx === 0 ? ['WEIRD GUY IS READY!!', 'CHOMP TIME!!'] : ['LET\'S SPLASH THOSE', 'LAVA BUCKETS!!'];
  }

  function getCutscene(key, players = 1, playerChars = ['weird', 'interrupting', 'wrong', 'cabilo']) {
    const count = typeof players === 'boolean' ? (players ? 2 : 1) : (players || 1);
    const chars = Array.isArray(playerChars) && playerChars.length >= 4
      ? playerChars
      : ['weird', 'interrupting', 'wrong', 'cabilo'];

    const base = buildCutscenes(chars[0])[key];
    if (!base) return null;
    if (count < 2) return base;

    const panels = base.panels.map((svgStr, idx) => {
      const st2 = CHAR_BUBBLE_STYLE[chars[1]] || CHAR_BUBBLE_STYLE.interrupting;
      let cameo = `
        <g>
          ${renderCharSvgById(chars[1], { x: 74, y: 332, scale: 0.64, rot: 5, arms: 'up', waterAura: idx > 0 })}
          ${speechBubble({
            cx: 158, cy: 196, rx: 128, ry: 34, tailX: 88, tailY: 268,
            spiky: st2.spiky, fill: st2.fill, fontSize: 13.5, lines: getCameoLines(chars[1], key, idx)
          })}
        </g>
      `;
      if (count >= 3) {
        const st3 = CHAR_BUBBLE_STYLE[chars[2]] || CHAR_BUBBLE_STYLE.wrong;
        cameo += `
          <g>
            ${renderCharSvgById(chars[2], { x: 486, y: 332, scale: 0.62, rot: -4, arms: 'up', waterAura: idx > 0 })}
            ${speechBubble({
              cx: 416, cy: 198, rx: 122, ry: 33, tailX: 472, tailY: 268,
              spiky: st3.spiky, fill: st3.fill, fontSize: 13, lines: getCameoLines(chars[2], key, idx)
            })}
          </g>
        `;
      }
      if (count >= 4) {
        const st4 = CHAR_BUBBLE_STYLE[chars[3]] || CHAR_BUBBLE_STYLE.cabilo;
        cameo += `
          <g>
            ${renderCharSvgById(chars[3], { x: 280, y: 368, scale: 0.56, rot: 2, arms: 'up', waterAura: idx > 0 })}
            ${speechBubble({
              cx: 280, cy: 432, rx: 118, ry: 28, tailX: 280, tailY: 392,
              spiky: st4.spiky, fill: st4.fill, fontSize: 12.5, lines: getCameoLines(chars[3], key, idx)
            })}
          </g>
        `;
      }
      return svgStr.replace('</svg>', `${cameo}</svg>`);
    });

    return {
      title: `${base.title} · ${count}P CO-OP`,
      panels
    };
  }

  const CUTSCENES = buildCutscenes('weird');

  const CHARACTERS = [
    { id: 'weird', name: 'Weird Guy' },
    { id: 'interrupting', name: 'Interrupting Guy' },
    { id: 'wrong', name: 'Wrong Guy' },
    { id: 'cabilo', name: 'Cabilo' }
  ];

  function renderCharSvgById(charId, opts = {}) {
    if (charId === 'interrupting') return interruptingGuySvg({ mouth: 'yell', ...opts });
    if (charId === 'wrong') return wrongGuySvg({ mouth: 'chomp', ...opts });
    if (charId === 'cabilo') return cabiloSvg({ mouth: 'chomp', ...opts });
    return weirdGuySvg({ mouth: 'chomp', ...opts });
  }

  function renderCharPortraitSvg(charId) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="100%" height="100%">
      ${renderCharSvgById(charId, { x: 60, y: 78, scale: 0.48, arms: 'up', waterAura: false })}
    </svg>`;
  }

  function renderTitleHeroSvg(players = 1, playerChars = ['weird', 'interrupting', 'wrong', 'cabilo']) {
    const count = typeof players === 'boolean' ? (players ? 2 : 1) : (players || 1);
    const chars = Array.isArray(playerChars) && playerChars.length >= 4
      ? playerChars
      : ['weird', 'interrupting', 'wrong', 'cabilo'];

    if (count >= 4) {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 165" width="100%" height="100%">
        ${lavaBucketSvg({ x: 38, y: 105, scale: 0.50, rot: 8, color: '#EF4444' })}
        ${renderCharSvgById(chars[0], { x: 108, y: 108, scale: 0.52, arms: 'water', waterAura: true })}
        ${renderCharSvgById(chars[1], { x: 172, y: 108, scale: 0.52, arms: 'up', waterAura: true })}
        ${renderCharSvgById(chars[2], { x: 236, y: 108, scale: 0.52, arms: 'up', waterAura: true })}
        ${renderCharSvgById(chars[3], { x: 300, y: 108, scale: 0.52, arms: 'up', waterAura: true })}
        ${chocolateBarSvg(384, 102, 0.68, -10, true)}
      </svg>`;
    }
    if (count === 3) {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 165" width="100%" height="100%">
        ${lavaBucketSvg({ x: 42, y: 104, scale: 0.54, rot: 8, color: '#EF4444' })}
        ${renderCharSvgById(chars[0], { x: 122, y: 106, scale: 0.56, arms: 'water', waterAura: true })}
        ${renderCharSvgById(chars[1], { x: 194, y: 106, scale: 0.56, arms: 'up', waterAura: true })}
        ${renderCharSvgById(chars[2], { x: 266, y: 106, scale: 0.56, arms: 'up', waterAura: true })}
        ${chocolateBarSvg(338, 100, 0.72, -10, true)}
      </svg>`;
    }
    if (count === 2) {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 165" width="100%" height="100%">
        ${lavaBucketSvg({ x: 52, y: 102, scale: 0.62, rot: 8, color: '#EF4444' })}
        ${renderCharSvgById(chars[0], { x: 146, y: 104, scale: 0.62, arms: 'water', waterAura: true })}
        ${renderCharSvgById(chars[1], { x: 224, y: 104, scale: 0.62, arms: 'up', waterAura: true })}
        ${chocolateBarSvg(308, 98, 0.8, -10, true)}
      </svg>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 165" width="100%" height="100%">
      ${lavaBucketSvg({ x: 64, y: 98, scale: 0.68, rot: 8, color: '#EF4444' })}
      ${renderCharSvgById(chars[0], { x: 174, y: 102, scale: 0.66, arms: 'water', waterAura: true })}
      ${chocolateBarSvg(284, 96, 0.85, -10, true)}
    </svg>`;
  }

  Chompers.Comics = {
    CHARACTERS,
    CUTSCENES,
    getCutscene,
    renderCharPortraitSvg,
    renderTitleHeroSvg
  };
})(window);
