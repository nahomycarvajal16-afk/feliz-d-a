/* =====================================================================
   UN RECUERDO PARA PAPÁ
   Mini-plataformas 2D · HTML5 Canvas + JavaScript puro (sin librerías)
   Código organizado por secciones, todas comentadas en español.
   ===================================================================== */

/* ---------------------------------------------------------------------
   1. CONFIGURACIÓN GENERAL Y CONSTANTES DE FÍSICA
   --------------------------------------------------------------------- */
const CANVAS_W = 960;
const CANVAS_H = 540;
const GROUND_Y = 460;          // altura del piso (todo lo de abajo es "suelo")
const GRAVITY = 0.55;
const JUMP_VELOCITY = -10.6;
const MOVE_SPEED = 3.6;
const PLAYER_W = 34;
const PLAYER_H = 50;
const SAVE_KEY = 'papaGameSave_v1';

/* ---------------------------------------------------------------------
   2. UTILIDADES
   --------------------------------------------------------------------- */
function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
function lerp(a, b, t) { return a + (b - a) * t; }

// Genera posiciones equiespaciadas en X con una pequeña variación vertical
// determinista (siempre igual, para que el nivel no cambie cada partida).
function spread(count, startX, gapX, baseY, jitterY = 0) {
  const arr = [];
  for (let i = 0; i < count; i++) {
    arr.push({ x: startX + i * gapX, y: baseY + Math.sin(i * 1.7) * jitterY });
  }
  return arr;
}

/* ---------------------------------------------------------------------
   3. GUARDADO AUTOMÁTICO (localStorage)
   --------------------------------------------------------------------- */
function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* almacenamiento no disponible, seguimos sin guardado */ }
  return { unlockedLevel: 1, musicOn: false };
}
let save = loadSave();
function writeSave() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {}
}

/* ---------------------------------------------------------------------
   4. DATOS DE LOS NIVELES
   Cada nivel guarda: terreno, obstáculos, coleccionables, meta y mensaje.
   --------------------------------------------------------------------- */
const LEVELS = [];

// ---------- NIVEL 1 · LOS TERRORES NOCTURNOS ----------
(function () {
  const width = 2600;
  const types = ['pillow', 'toy', 'block'];
  const obstacles = spread(6, 420, 360, 0).map((p, i) => {
    const type = types[i % types.length];
    const h = type === 'pillow' ? 34 : type === 'toy' ? 30 : 38;
    const w = type === 'pillow' ? 56 : type === 'toy' ? 34 : 40;
    return { x: p.x, y: GROUND_Y - h, w, h, type };
  });
  const collectibles = spread(5, 260, 440, GROUND_Y - 110, 14).map((p, i) => ({
    x: p.x, y: p.y, w: 26, h: 26, type: 'star', collected: false, id: 'l1-' + i
  }));
  LEVELS.push({
    id: 1, name: 'Los terrores nocturnos', icon: '🌙', completeIcon: '🌙',
    theme: 'night', width, groundSegments: [{ x: 0, w: width }],
    obstacles, collectibles,
    decorations: spread(7, 80, 380, 90, 30).map(p => ({ x: p.x, y: p.y, type: 'cloud' })),
    goal: { x: width - 170, y: GROUND_Y - 150, w: 130, h: 150 },
    collectLabel: '⭐', totalRequired: 5,
    message: 'Felicidades.\nSuperaste los terrores nocturnos.\nEstuviste presente cuando había miedo,\nlágrimas y noches difíciles.\nGracias por brindar seguridad y amor.'
  });
})();

// ---------- NIVEL 2 · EL RATÓN DE LOS DIENTES ----------
(function () {
  const width = 2700;
  const types = ['toothbrush', 'book', 'box'];
  const obstacles = spread(6, 400, 380, 0).map((p, i) => {
    const type = types[i % types.length];
    const h = type === 'toothbrush' ? 46 : type === 'book' ? 36 : 38;
    const w = type === 'toothbrush' ? 26 : type === 'book' ? 46 : 38;
    return { x: p.x, y: GROUND_Y - h, w, h, type };
  });
  const collectibles = spread(5, 250, 460, GROUND_Y - 100, 12).map((p, i) => ({
    x: p.x, y: p.y, w: 24, h: 24, type: 'coin', collected: false, id: 'l2-' + i
  }));
  LEVELS.push({
    id: 2, name: 'El Ratón de los Dientes', icon: '🦷', completeIcon: '🦷',
    theme: 'tooth', width, groundSegments: [{ x: 0, w: width }],
    obstacles, collectibles, decorations: [],
    goal: { x: width - 170, y: GROUND_Y - 150, w: 140, h: 150 },
    collectLabel: '🪙', totalRequired: 5,
    message: 'Felicidades.\nFuiste el Ratón de los Dientes\nde sus primeros dos dientes flojos.\nConvertiste un momento simple\nen una aventura mágica.'
  });
})();

// ---------- NIVEL 3 · SANTA CLAUS ----------
(function () {
  const width = 2800;
  const types = ['snowMound', 'giftbox', 'snowMound'];
  const obstacles = spread(7, 380, 330, 0).map((p, i) => {
    const type = types[i % types.length];
    const h = type === 'snowMound' ? 34 : 40;
    const w = type === 'snowMound' ? 50 : 40;
    return { x: p.x, y: GROUND_Y - h, w, h, type };
  });
  const collectibles = spread(5, 240, 470, GROUND_Y - 100, 10).map((p, i) => ({
    x: p.x, y: p.y, w: 26, h: 24, type: 'gift', collected: false, id: 'l3-' + i
  }));
  LEVELS.push({
    id: 3, name: 'Santa Claus', icon: '🎄', completeIcon: '🎄',
    theme: 'xmas', width, groundSegments: [{ x: 0, w: width }],
    obstacles, collectibles, decorations: [],
    goal: { x: width - 180, y: GROUND_Y - 190, w: 150, h: 190 },
    collectLabel: '🎁', totalRequired: 5,
    message: 'Felicidades.\nFuiste Santa Claus y creaste\nuna Navidad mágica.\nLlenaste su infancia de ilusión,\nemoción y recuerdos inolvidables.'
  });
})();

// ---------- NIVEL 4 · CREANDO RECUERDOS ----------
(function () {
  const width = 3000;
  const groundSegments = [
    { x: 0, w: 560 }, { x: 650, w: 480 }, { x: 1220, w: 520 },
    { x: 1830, w: 480 }, { x: 2400, w: 600 }
  ];
  const obstacles = [
    { x: 200, type: 'bench' }, { x: 850, type: 'tree' }, { x: 1000, type: 'bench' },
    { x: 1400, type: 'tree' }, { x: 1950, type: 'bench' }, { x: 2100, type: 'tree' },
    { x: 2600, type: 'bench' }, { x: 2750, type: 'tree' }
  ].map(o => {
    const h = o.type === 'bench' ? 30 : 46;
    const w = o.type === 'bench' ? 64 : 50;
    return { x: o.x, y: GROUND_Y - h, w, h, type: o.type };
  });
  const photoXs = [300, 600, 1175, 1785, 2360];
  const heartXs = [950, 1500, 2050, 2600];
  const collectibles = [
    ...photoXs.map((x, i) => ({
      x, y: GROUND_Y - (i === 0 ? 100 : 80),
      w: 26, h: 22, type: 'photo', collected: false, id: 'l4p-' + i
    })),
    ...heartXs.map((x, i) => ({
      x, y: GROUND_Y - 100, w: 24, h: 22, type: 'heart', collected: false, id: 'l4h-' + i
    }))
  ];
  LEVELS.push({
    id: 4, name: 'Creando recuerdos', icon: '📸', completeIcon: '📸',
    theme: 'memories', width, groundSegments,
    obstacles, collectibles, decorations: [],
    goal: { x: width - 180, y: GROUND_Y - 170, w: 150, h: 170 },
    collectLabel: '💛', totalRequired: collectibles.length,
    message: 'Felicidades.\nCreaste recuerdos hermosos\ny siempre estuviste presente.\nLos momentos compartidos\nvalen más que cualquier regalo.'
  });
})();

/* ---------------------------------------------------------------------
   5. AUDIO — música ambiental suave y efectos, generados con Web Audio
      (no usa archivos externos, todo se sintetiza con osciladores)
   --------------------------------------------------------------------- */
const AudioSys = (function () {
  let ctx = null;
  let musicTimer = null;
  let enabled = false;
  let chordIndex = 0;

  const CHORDS = [
    [261.6, 329.6, 392.0],
    [293.7, 349.2, 440.0],
    [220.0, 277.2, 329.6],
    [246.9, 311.1, 392.0]
  ];

  function ensureCtx() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function playTone(freq, dur, type, vol, delay = 0) {
    const c = ensureCtx();
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = 0;
    osc.connect(gain);
    gain.connect(c.destination);
    const t0 = c.currentTime + delay;
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.04);
    gain.gain.linearRampToValueAtTime(0, t0 + dur);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function jumpSfx() { if (enabled) { playTone(420, 0.12, 'triangle', 0.10); playTone(620, 0.12, 'triangle', 0.08, 0.05); } }
  function collectSfx() { if (enabled) { playTone(740, 0.10, 'sine', 0.12); playTone(990, 0.16, 'sine', 0.12, 0.07); } }
  function winSfx() { if (enabled) [520, 660, 780, 990].forEach((f, i) => playTone(f, 0.22, 'sine', 0.12, i * 0.09)); }

  function playChord() {
    const c = ensureCtx();
    const notes = CHORDS[chordIndex % CHORDS.length];
    chordIndex++;
    notes.forEach(freq => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq / 2;
      gain.gain.value = 0;
      osc.connect(gain);
      gain.connect(c.destination);
      const t0 = c.currentTime;
      const dur = 3.6;
      gain.gain.linearRampToValueAtTime(0.045, t0 + 0.6);
      gain.gain.linearRampToValueAtTime(0, t0 + dur);
      osc.start(t0);
      osc.stop(t0 + dur + 0.1);
    });
  }

  function startMusic() {
    ensureCtx();
    playChord();
    if (musicTimer) clearInterval(musicTimer);
    musicTimer = setInterval(playChord, 3500);
  }
  function stopMusic() { if (musicTimer) { clearInterval(musicTimer); musicTimer = null; } }
  function setEnabled(v) { enabled = v; if (enabled) startMusic(); else stopMusic(); }
  function isEnabled() { return enabled; }

  return { jumpSfx, collectSfx, winSfx, setEnabled, isEnabled, ensureCtx };
})();

/* ---------------------------------------------------------------------
   6. ENTRADA — teclado + botones táctiles en pantalla
   --------------------------------------------------------------------- */
const Input = { left: false, right: false, jump: false, jumpPressed: false };

window.addEventListener('keydown', (e) => {
  if (['ArrowLeft', 'a', 'A'].includes(e.key)) Input.left = true;
  if (['ArrowRight', 'd', 'D'].includes(e.key)) Input.right = true;
  if ([' ', 'ArrowUp', 'w', 'W'].includes(e.key)) {
    if (!Input.jump) Input.jumpPressed = true;
    Input.jump = true;
    e.preventDefault();
  }
});
window.addEventListener('keyup', (e) => {
  if (['ArrowLeft', 'a', 'A'].includes(e.key)) Input.left = false;
  if (['ArrowRight', 'd', 'D'].includes(e.key)) Input.right = false;
  if ([' ', 'ArrowUp', 'w', 'W'].includes(e.key)) Input.jump = false;
});

function bindHold(el, onDown, onUp) {
  if (!el) return;
  const down = (e) => { e.preventDefault(); onDown(); };
  const up = (e) => { e.preventDefault(); onUp(); };
  el.addEventListener('touchstart', down, { passive: false });
  el.addEventListener('touchend', up, { passive: false });
  el.addEventListener('touchcancel', up, { passive: false });
  el.addEventListener('mousedown', down);
  el.addEventListener('mouseup', up);
  el.addEventListener('mouseleave', up);
}

/* ---------------------------------------------------------------------
   7. DIBUJO — formas simples generadas por código (estilo vectorial)
   --------------------------------------------------------------------- */
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawStarShape(ctx, cx, cy, outerR, innerR, points, rotation = 0) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = rotation + (Math.PI / points) * i;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawHeartShape(ctx, cx, cy, size) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + size * 0.3);
  ctx.bezierCurveTo(cx - size, cy - size * 0.6, cx - size * 0.5, cy - size * 1.3, cx, cy - size * 0.5);
  ctx.bezierCurveTo(cx + size * 0.5, cy - size * 1.3, cx + size, cy - size * 0.6, cx, cy + size * 0.3);
  ctx.closePath();
}

function drawCloud(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.arc(20, -8, 14, 0, Math.PI * 2);
  ctx.arc(-18, -4, 13, 0, Math.PI * 2);
  ctx.arc(8, 6, 16, 0, Math.PI * 2);
  ctx.arc(-10, 8, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ----- fondos por tema -----
const STAR_FIELD = Array.from({ length: 50 }, (_, i) => ({
  x: (i * 97) % CANVAS_W, y: (i * 53) % 280 + 10, r: i % 3 === 0 ? 1.6 : 1
}));
function drawStarsField(ctx, time) {
  ctx.save();
  STAR_FIELD.forEach((s, i) => {
    const tw = 0.5 + 0.5 * Math.sin(time / 600 + i);
    ctx.globalAlpha = 0.35 + 0.55 * tw;
    ctx.fillStyle = '#fff5d8';
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
}
function drawMoon(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#FBF1E2';
  ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(44,65,89,0.12)';
  ctx.beginPath(); ctx.arc(-12, -10, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(10, 12, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function drawSunSoft(ctx, x, y) {
  const grad = ctx.createRadialGradient(x, y, 0, x, y, 140);
  grad.addColorStop(0, 'rgba(255,235,180,0.9)');
  grad.addColorStop(1, 'rgba(255,235,180,0)');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(x, y, 140, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FFE7A8';
  ctx.beginPath(); ctx.arc(x, y, 46, 0, Math.PI * 2); ctx.fill();
}
function drawLights(ctx, scrollX) {
  const colors = ['#F2785C', '#F0B23E', '#7fb8a4', '#F4A6B7'];
  for (let i = 0; i < 26; i++) {
    const x = (i * 70) - (scrollX * 0.3) % 70;
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x + 35, 26, x + 70, 0); ctx.stroke();
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath(); ctx.arc(x + 35, 18, 5, 0, Math.PI * 2); ctx.fill();
  }
}
const SNOW_FIELD = Array.from({ length: 60 }, (_, i) => ({
  x: (i * 53) % CANVAS_W, y: (i * 37) % CANVAS_H, s: 1 + (i % 3), sp: 0.4 + (i % 5) * 0.15
}));
function drawSnowfall(ctx, time) {
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  SNOW_FIELD.forEach(f => {
    const y = (f.y + time * 0.06 * f.sp) % CANVAS_H;
    const x = f.x + Math.sin(time / 800 + f.y) * 8;
    ctx.beginPath(); ctx.arc(x, y, f.s, 0, Math.PI * 2); ctx.fill();
  });
}

function drawBackground(ctx, theme, scrollX, time) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  if (theme === 'night') {
    grad.addColorStop(0, '#1b2a40'); grad.addColorStop(0.6, '#2c4159'); grad.addColorStop(1, '#3c5775');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    drawStarsField(ctx, time);
    drawMoon(ctx, 800, 90);
  } else if (theme === 'tooth') {
    grad.addColorStop(0, '#fbe7f0'); grad.addColorStop(1, '#fdf3e2');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    drawMoon(ctx, 120, 80, 0.7);
  } else if (theme === 'xmas') {
    grad.addColorStop(0, '#1b2240'); grad.addColorStop(1, '#3a3f6b');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    drawStarsField(ctx, time);
    drawLights(ctx, scrollX);
    drawSnowfall(ctx, time);
  } else if (theme === 'memories') {
    grad.addColorStop(0, '#ffd9a8'); grad.addColorStop(0.55, '#ffc9a0'); grad.addColorStop(1, '#fbeede');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    drawSunSoft(ctx, 760, 130);
  }
}

function drawDecoration(ctx, d, scrollX) {
  const x = d.x - scrollX * 0.5;
  if (d.type === 'cloud') {
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    drawCloud(ctx, x, d.y, 1);
  }
}

function drawGround(ctx, theme, g, scrollX) {
  const x = g.x - scrollX;
  const w = g.w;
  if (x + w < -20 || x > CANVAS_W + 20) return;
  let top, base;
  if (theme === 'night') { top = '#caa472'; base = '#a9824f'; }
  else if (theme === 'tooth') { top = '#f7d9e6'; base = '#eab8cf'; }
  else if (theme === 'xmas') { top = '#ffffff'; base = '#dfe9f5'; }
  else { top = '#8bc77c'; base = '#5e9a55'; }

  ctx.fillStyle = base;
  ctx.fillRect(x, GROUND_Y, w, CANVAS_H - GROUND_Y);
  ctx.fillStyle = top;
  ctx.fillRect(x, GROUND_Y, w, 14);

  ctx.strokeStyle = 'rgba(0,0,0,0.06)';
  ctx.lineWidth = 1;
  for (let i = 0; i < w; i += 26) {
    ctx.beginPath(); ctx.moveTo(x + i, GROUND_Y + 14); ctx.lineTo(x + i, CANVAS_H); ctx.stroke();
  }
}

function drawObstacle(ctx, o, scrollX) {
  const x = o.x - scrollX;
  if (x + o.w < -20 || x > CANVAS_W + 20) return;
  ctx.save();
  ctx.translate(x, o.y);
  switch (o.type) {
    case 'pillow':
      ctx.fillStyle = '#fdeef3'; roundRect(ctx, 0, 0, o.w, o.h, o.h / 2); ctx.fill();
      ctx.strokeStyle = '#f3c9d8'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(o.w * 0.5, 4); ctx.lineTo(o.w * 0.5, o.h - 4); ctx.stroke();
      break;
    case 'toy':
      ctx.fillStyle = '#f0b23e'; ctx.beginPath(); ctx.arc(o.w / 2, o.h / 2, o.w / 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(o.w / 2, o.h / 2, o.w * 0.18, 0, Math.PI * 2); ctx.fill();
      break;
    case 'block':
      ctx.fillStyle = '#7fb8a4'; roundRect(ctx, 0, 0, o.w, o.h, 6); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.4)'; roundRect(ctx, 4, 4, o.w - 8, 6, 3); ctx.fill();
      break;
    case 'toothbrush':
      ctx.fillStyle = '#9fd3e8'; roundRect(ctx, o.w * 0.3, 0, o.w * 0.4, o.h * 0.6, 4); ctx.fill();
      ctx.fillStyle = '#fff'; roundRect(ctx, o.w * 0.1, o.h * 0.55, o.w * 0.8, o.h * 0.45, 5); ctx.fill();
      for (let i = 0; i < 5; i++) { ctx.fillStyle = '#cfeef7'; ctx.fillRect(o.w * 0.15 + i * (o.w * 0.7 / 5), o.h * 0.55, 3, o.h * 0.3); }
      break;
    case 'book':
      ['#F2785C', '#F0B23E', '#7fb8a4'].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(0, o.h - (i + 1) * (o.h / 3), o.w - i * 5, o.h / 3 - 2);
      });
      break;
    case 'box':
      ctx.fillStyle = '#caa472'; roundRect(ctx, 0, 0, o.w, o.h, 4); ctx.fill();
      ctx.strokeStyle = '#a9824f'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(o.w / 2, 0); ctx.lineTo(o.w / 2, o.h); ctx.moveTo(0, o.h / 2); ctx.lineTo(o.w, o.h / 2); ctx.stroke();
      break;
    case 'snowMound':
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(o.w / 2, o.h, o.w / 2, o.h * 0.7, 0, Math.PI, 0, true); ctx.fill();
      ctx.fillStyle = 'rgba(180,210,235,0.6)';
      ctx.beginPath(); ctx.ellipse(o.w / 2, o.h * 0.6, o.w * 0.18, o.h * 0.18, 0, 0, Math.PI * 2); ctx.fill();
      break;
    case 'giftbox':
      ctx.fillStyle = '#F2785C'; roundRect(ctx, 0, 0, o.w, o.h, 4); ctx.fill();
      ctx.fillStyle = '#FBF1E2'; ctx.fillRect(o.w / 2 - 3, 0, 6, o.h); ctx.fillRect(0, o.h / 2 - 3, o.w, 6);
      ctx.fillStyle = '#F2785C'; ctx.beginPath(); ctx.arc(o.w / 2 - 5, -2, 5, 0, Math.PI * 2); ctx.arc(o.w / 2 + 5, -2, 5, 0, Math.PI * 2); ctx.fill();
      break;
    case 'bench':
      ctx.fillStyle = '#a06a45';
      ctx.fillRect(0, 0, o.w, o.h * 0.35);
      ctx.fillRect(4, o.h * 0.35, 6, o.h * 0.65);
      ctx.fillRect(o.w - 10, o.h * 0.35, 6, o.h * 0.65);
      break;
    case 'tree':
      ctx.fillStyle = '#8a5a3b'; ctx.fillRect(o.w * 0.4, o.h * 0.4, o.w * 0.2, o.h * 0.6);
      ctx.fillStyle = '#6fa86a'; ctx.beginPath(); ctx.arc(o.w / 2, o.h * 0.3, o.w * 0.5, 0, Math.PI * 2); ctx.fill();
      break;
  }
  ctx.restore();
}

function drawCollectible(ctx, c, scrollX, time) {
  const x = c.x - scrollX;
  if (x < -30 || x > CANVAS_W + 30) return;
  const bob = Math.sin(time / 450 + c.x * 0.01) * 5;
  const y = c.y + bob;
  ctx.save();
  ctx.translate(x + c.w / 2, y + c.h / 2);
  switch (c.type) {
    case 'star':
      ctx.fillStyle = '#F0B23E'; drawStarShape(ctx, 0, 0, 13, 6, 5, -Math.PI / 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.6)'; drawStarShape(ctx, 0, 0, 6, 3, 5, -Math.PI / 2); ctx.fill();
      break;
    case 'coin':
      ctx.fillStyle = '#F0B23E'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#caa040'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.stroke();
      break;
    case 'gift':
      ctx.fillStyle = '#7fb8a4'; roundRect(ctx, -11, -9, 22, 18, 3); ctx.fill();
      ctx.fillStyle = '#FBF1E2'; ctx.fillRect(-2, -9, 4, 18); ctx.fillRect(-11, -1, 22, 4);
      break;
    case 'photo':
      ctx.fillStyle = '#fff'; roundRect(ctx, -13, -11, 26, 22, 2); ctx.fill();
      ctx.fillStyle = '#F4A6B7'; ctx.fillRect(-9, -7, 18, 12);
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(0, -1, 4, 0, Math.PI * 2); ctx.fill();
      break;
    case 'heart':
      ctx.fillStyle = '#F4A6B7'; drawHeartShape(ctx, 0, 3, 11); ctx.fill();
      break;
  }
  ctx.restore();
}

function drawGoal(ctx, lvl, scrollX) {
  const g = lvl.goal;
  const x = g.x - scrollX;
  if (x + g.w < -40 || x > CANVAS_W + 40) return;
  ctx.save();
  ctx.translate(x, g.y);
  const glow = 0.5 + 0.5 * Math.sin(performance.now() / 500);
  ctx.shadowColor = 'rgba(240,178,62,0.8)';
  ctx.shadowBlur = 16 + 10 * glow;

  if (lvl.id === 1) {
    ctx.fillStyle = '#caa472'; roundRect(ctx, 0, 0, g.w, g.h, 10); ctx.fill();
    ctx.fillStyle = '#FFE7A8'; roundRect(ctx, 10, 10, g.w - 20, g.h - 20, 6); ctx.fill();
  } else if (lvl.id === 2) {
    ctx.fillStyle = '#fdeef3'; roundRect(ctx, 0, g.h * 0.2, g.w, g.h * 0.8, 30); ctx.fill();
    ctx.strokeStyle = '#f3c9d8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(g.w / 2, g.h * 0.25); ctx.lineTo(g.w / 2, g.h); ctx.stroke();
  } else if (lvl.id === 3) {
    ctx.fillStyle = '#5e9a55';
    for (let i = 0; i < 3; i++) {
      const w = g.w * (1 - i * 0.22), yy = g.h * 0.25 * i + 10;
      ctx.beginPath();
      ctx.moveTo(g.w / 2 - w / 2, yy + g.h * 0.3); ctx.lineTo(g.w / 2 + w / 2, yy + g.h * 0.3); ctx.lineTo(g.w / 2, yy);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#F0B23E'; ctx.beginPath(); ctx.arc(g.w / 2, 6, 6, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#F4A6B7';
    drawHeartShape(ctx, g.w * 0.3, g.h * 0.35, 16); ctx.fill();
    drawHeartShape(ctx, g.w * 0.7, g.h * 0.3, 20); ctx.fill();
    drawHeartShape(ctx, g.w * 0.5, g.h * 0.6, 24); ctx.fill();
  }
  ctx.restore();
}

/* ---------------------------------------------------------------------
   8. JUGADOR — papá protagonista
   --------------------------------------------------------------------- */
class Player {
  constructor(x, y) {
    this.x = x; this.y = y;
    this.w = PLAYER_W; this.h = PLAYER_H;
    this.vx = 0; this.vy = 0;
    this.onGround = false;
    this.facing = 1;
    this.walkPhase = 0;
  }
  rect() { return { x: this.x, y: this.y, w: this.w, h: this.h }; }

  update(solids, levelWidth) {
    let moveDir = 0;
    if (Input.left) moveDir -= 1;
    if (Input.right) moveDir += 1;
    if (moveDir !== 0) this.facing = moveDir;

    this.vx = lerp(this.vx, moveDir * MOVE_SPEED, 0.35);
    if (Math.abs(this.vx) < 0.03) this.vx = 0;

    if (Input.jumpPressed && this.onGround) {
      this.vy = JUMP_VELOCITY;
      this.onGround = false;
      AudioSys.jumpSfx();
    }
    Input.jumpPressed = false;

    this.vy += GRAVITY;
    if (this.vy > 14) this.vy = 14;

    this.x += this.vx;
    this.x = clamp(this.x, 0, levelWidth - this.w);
    this._resolveAxis('x', solids);

    this.y += this.vy;
    this.onGround = false;
    this._resolveAxis('y', solids);

    if (moveDir !== 0 && this.onGround) this.walkPhase += 0.18;
    else if (this.onGround) this.walkPhase = 0;
  }

  _resolveAxis(axis, solids) {
    for (const s of solids) {
      const r = this.rect();
      if (!rectsOverlap(r, s)) continue;
      if (axis === 'x') {
        if (this.vx > 0) this.x = s.x - this.w;
        else if (this.vx < 0) this.x = s.x + s.w;
        this.vx = 0;
      } else {
        if (this.vy > 0) { this.y = s.y - this.h; this.vy = 0; this.onGround = true; }
        else if (this.vy < 0) { this.y = s.y + s.h; this.vy = 0; }
      }
    }
  }

  draw(ctx, scrollX) {
    const sx = this.x - scrollX;
    const sy = this.y;
    ctx.save();
    ctx.translate(sx + this.w / 2, sy + this.h);
    ctx.scale(this.facing < 0 ? -1 : 1, 1);

    const legSwing = this.onGround ? Math.sin(this.walkPhase) * 10 : 0;

    ctx.beginPath();
    ctx.ellipse(0, 2, this.w * 0.55, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fill();

    ctx.fillStyle = '#5b7fa6';
    roundRect(ctx, -10, -22, 8, 20, 3); ctx.fill();
    ctx.save();
    ctx.translate(legSwing * 0.3, 0);
    roundRect(ctx, 2, -22, 8, 20, 3); ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#a06a45';
    roundRect(ctx, -15, -48, 30, 28, 10); ctx.fill();

    ctx.beginPath(); ctx.ellipse(-15, -32, 5.5, 10, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(15, -32, 5.5, 10, -0.4, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#f0c39a';
    ctx.beginPath(); ctx.arc(0, -56, 13, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#5d4634';
    ctx.beginPath(); ctx.arc(0, -60, 13.2, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();

    ctx.fillStyle = 'rgba(242,120,92,0.35)';
    ctx.beginPath(); ctx.arc(-6, -53, 2.6, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#4A3728';
    ctx.beginPath(); ctx.arc(5, -58, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-2, -58, 1.6, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = '#4A3728'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(2, -52, 4, 0.1, Math.PI - 0.1); ctx.stroke();

    ctx.restore();
  }
}

/* ---------------------------------------------------------------------
   9. ESTADO DEL JUEGO Y BUCLE PRINCIPAL
   --------------------------------------------------------------------- */
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

let currentLevel = null;
let player = null;
let scrollX = 0;
let gameState = 'menu'; // 'menu' | 'playing' | 'paused' | 'complete'
let collectedCount = 0;
let rafId = null;
let lastCheckpoint = { x: 50, y: GROUND_Y - PLAYER_H };

function getSolids(level) {
  const solids = level.obstacles.map(o => ({ x: o.x, y: o.y, w: o.w, h: o.h }));
  level.groundSegments.forEach(g => {
    solids.push({ x: g.x, y: GROUND_Y, w: g.w, h: CANVAS_H - GROUND_Y + 40 });
  });
  return solids;
}

function startLevel(levelId) {
  currentLevel = LEVELS[levelId - 1];
  currentLevel.collectibles.forEach(c => (c.collected = false));
  player = new Player(50, GROUND_Y - PLAYER_H);
  lastCheckpoint = { x: 50, y: GROUND_Y - PLAYER_H };
  scrollX = 0;
  collectedCount = 0;
  gameState = 'playing';
  document.getElementById('hud-level-name').textContent = `Recuerdo ${currentLevel.id}: ${currentLevel.name}`;
  showScreen('screen-game');
  hideOverlay('overlay-complete');
  hideOverlay('overlay-pause');
  updateHud();
  if (!rafId) rafId = requestAnimationFrame(loop);
}

function updateCheckpoint() {
  if (player.onGround && player.y + player.h <= GROUND_Y + 4) {
    lastCheckpoint = { x: player.x, y: player.y };
  }
}
function checkFallRespawn() {
  if (player.y > CANVAS_H + 80) {
    player.x = lastCheckpoint.x; player.y = lastCheckpoint.y;
    player.vx = 0; player.vy = 0;
  }
}

function updateHud() {
  if (!currentLevel) return;
  document.getElementById('hud-collect').textContent = `${currentLevel.collectLabel} ${collectedCount}/${currentLevel.totalRequired}`;
  const pct = player ? clamp((player.x / currentLevel.width) * 100, 0, 100) : 0;
  document.getElementById('hud-bar-fill').style.width = pct + '%';
}

function completeLevel() {
  if (gameState !== 'playing') return;
  gameState = 'complete';
  AudioSys.winSfx();
  const lvl = currentLevel;
  document.getElementById('complete-icon').textContent = lvl.completeIcon;
  document.getElementById('complete-message').textContent = lvl.message;
  document.getElementById('complete-stat').textContent = `${lvl.collectLabel} Recolectaste ${collectedCount}/${lvl.totalRequired}`;
  showOverlay('overlay-complete');

  if (save.unlockedLevel <= lvl.id) {
    save.unlockedLevel = Math.min(lvl.id + 1, LEVELS.length + 1);
    writeSave();
  }
  document.getElementById('btn-next-level').textContent = lvl.id >= LEVELS.length ? 'Ver el final 💛' : 'Siguiente recuerdo ▶';
}

function loop(ts) {
  rafId = requestAnimationFrame(loop);
  if (gameState !== 'playing') { Input.jumpPressed = false; return; }

  const solids = getSolids(currentLevel);
  player.update(solids, currentLevel.width);
  updateCheckpoint();
  checkFallRespawn();

  const pr = player.rect();
  currentLevel.collectibles.forEach(c => {
    if (c.collected) return;
    const cr = { x: c.x, y: c.y - 6, w: c.w, h: c.h + 12 };
    if (rectsOverlap(pr, cr)) {
      c.collected = true;
      collectedCount++;
      AudioSys.collectSfx();
    }
  });

  scrollX = clamp(player.x - CANVAS_W / 2 + player.w / 2, 0, Math.max(0, currentLevel.width - CANVAS_W));

  if (rectsOverlap(pr, currentLevel.goal)) completeLevel();

  render(ts);
}

function render(ts) {
  const lvl = currentLevel;
  drawBackground(ctx, lvl.theme, scrollX, ts);
  (lvl.decorations || []).forEach(d => drawDecoration(ctx, d, scrollX));
  lvl.groundSegments.forEach(g => drawGround(ctx, lvl.theme, g, scrollX));
  lvl.obstacles.forEach(o => drawObstacle(ctx, o, scrollX));
  drawGoal(ctx, lvl, scrollX);
  lvl.collectibles.forEach(c => { if (!c.collected) drawCollectible(ctx, c, scrollX, ts); });
  player.draw(ctx, scrollX);
  updateHud();
}

/* ---------------------------------------------------------------------
   10. ESCENA FINAL — papá e hija viendo el atardecer
   --------------------------------------------------------------------- */
const finalCanvas = document.getElementById('final-canvas');
const fctx = finalCanvas.getContext('2d');
let finalRaf = null;
let finalHearts = [];

function drawSilhouettePair(c, cx, baseY) {
  c.fillStyle = '#241c33';
  c.beginPath(); c.ellipse(cx - 26, baseY - 2, 26, 16, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(cx - 26, baseY - 30, 13, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.ellipse(cx + 10, baseY + 4, 17, 12, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(cx + 12, baseY - 16, 9, 0, Math.PI * 2); c.fill();
}

function drawFinalScene(time) {
  const w = CANVAS_W, h = CANVAS_H;
  const grad = fctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#3a3458'); grad.addColorStop(0.35, '#a85a72');
  grad.addColorStop(0.6, '#f0935f'); grad.addColorStop(1, '#ffd58a');
  fctx.fillStyle = grad; fctx.fillRect(0, 0, w, h);

  const sunY = h * 0.42;
  const sgrad = fctx.createRadialGradient(w / 2, sunY, 0, w / 2, sunY, 120);
  sgrad.addColorStop(0, 'rgba(255,236,180,0.95)'); sgrad.addColorStop(1, 'rgba(255,236,180,0)');
  fctx.fillStyle = sgrad; fctx.beginPath(); fctx.arc(w / 2, sunY, 120, 0, Math.PI * 2); fctx.fill();
  fctx.fillStyle = '#FFE7A8'; fctx.beginPath(); fctx.arc(w / 2, sunY, 58, 0, Math.PI * 2); fctx.fill();

  fctx.fillStyle = '#2d2440';
  fctx.beginPath();
  fctx.moveTo(0, h * 0.78);
  fctx.quadraticCurveTo(w * 0.5, h * 0.66, w, h * 0.78);
  fctx.lineTo(w, h); fctx.lineTo(0, h); fctx.closePath(); fctx.fill();

  drawSilhouettePair(fctx, w / 2, h * 0.78);

  fctx.fillStyle = '#F4A6B7';
  finalHearts.forEach(p => {
    p.y -= p.speed;
    if (p.y < -20) { p.y = h + 20; p.x = 60 + Math.random() * 840; }
    const sway = Math.sin(time / 700 + p.sway) * 10;
    fctx.save(); fctx.globalAlpha = 0.85;
    drawHeartShape(fctx, p.x + sway, p.y, p.size); fctx.fill();
    fctx.restore();
  });
}

function startFinalScene() {
  showScreen('screen-final');
  document.getElementById('final-message').textContent =
    'Gracias por cada desvelo.\nGracias por cada sonrisa.\nGracias por cada abrazo.\nGracias por cada recuerdo.\n\nEres un padre increíble.\n\nFeliz Día del Padre.\n\nTe amamos.';

  finalHearts = Array.from({ length: 14 }, () => ({
    x: 60 + Math.random() * 840, y: 540 + Math.random() * 200,
    speed: 0.25 + Math.random() * 0.35, size: 8 + Math.random() * 10, sway: Math.random() * Math.PI * 2
  }));
  if (finalRaf) cancelAnimationFrame(finalRaf);
  function frame(time) { finalRaf = requestAnimationFrame(frame); drawFinalScene(time); }
  frame(0);

  if (save.unlockedLevel <= LEVELS.length) { save.unlockedLevel = LEVELS.length + 1; writeSave(); }
}

/* ---------------------------------------------------------------------
   11. CRÉDITOS — corazones flotantes simples vía DOM
   --------------------------------------------------------------------- */
let creditsHeartTimer = null;
function startCreditsHearts() {
  const container = document.getElementById('credits-hearts');
  container.innerHTML = '';
  if (creditsHeartTimer) clearInterval(creditsHeartTimer);
  creditsHeartTimer = setInterval(() => {
    const span = document.createElement('span');
    span.textContent = ['💛', '💕', '✨'][Math.floor(Math.random() * 3)];
    span.style.position = 'absolute';
    span.style.bottom = '0';
    span.style.left = (10 + Math.random() * 80) + '%';
    span.style.fontSize = (14 + Math.random() * 10) + 'px';
    span.style.animation = 'floatUp 3.5s linear forwards';
    container.appendChild(span);
    setTimeout(() => span.remove(), 3600);
  }, 350);
}
function stopCreditsHearts() { if (creditsHeartTimer) { clearInterval(creditsHeartTimer); creditsHeartTimer = null; } }

/* ---------------------------------------------------------------------
   12. NAVEGACIÓN ENTRE PANTALLAS Y CONEXIÓN DE LA INTERFAZ
   --------------------------------------------------------------------- */
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  if (id !== 'screen-credits') stopCreditsHearts();
}
function showOverlay(id) { document.getElementById(id).classList.remove('hidden'); }
function hideOverlay(id) { document.getElementById(id).classList.add('hidden'); }

function renderLevelSelect() {
  const grid = document.getElementById('level-select');
  grid.innerHTML = '';
  LEVELS.forEach(lvl => {
    const unlocked = lvl.id <= save.unlockedLevel;
    const done = lvl.id < save.unlockedLevel;
    const card = document.createElement('div');
    card.className = 'level-card' + (unlocked ? '' : ' locked') + (done ? ' done' : '') + (lvl.id === save.unlockedLevel ? ' current' : '');
    card.innerHTML = `<div class="lvl-icon">${unlocked ? lvl.icon : '🔒'}</div><div class="lvl-name">${lvl.name}</div>`;
    if (unlocked) card.addEventListener('click', () => startLevel(lvl.id));
    grid.appendChild(card);
  });
}

function updateMusicBtn() {
  document.getElementById('btn-music').textContent = AudioSys.isEnabled() ? '🔊' : '🔈';
}

function bindUI() {
  document.getElementById('btn-play').addEventListener('click', () => {
    if (save.unlockedLevel > LEVELS.length) startFinalScene();
    else startLevel(save.unlockedLevel);
  });

  document.getElementById('btn-reset').addEventListener('click', () => {
    if (confirm('¿Reiniciar todo el progreso del juego?')) {
      save = { unlockedLevel: 1, musicOn: save.musicOn };
      writeSave();
      renderLevelSelect();
    }
  });

  document.getElementById('btn-music').addEventListener('click', () => {
    const next = !AudioSys.isEnabled();
    AudioSys.setEnabled(next);
    save.musicOn = next; writeSave();
    updateMusicBtn();
  });

  document.getElementById('btn-pause').addEventListener('click', () => {
    if (gameState === 'playing') { gameState = 'paused'; showOverlay('overlay-pause'); }
  });
  document.getElementById('btn-resume').addEventListener('click', () => {
    gameState = 'playing'; hideOverlay('overlay-pause');
  });
  document.getElementById('btn-quit').addEventListener('click', () => {
    gameState = 'menu'; hideOverlay('overlay-pause'); renderLevelSelect(); showScreen('screen-start');
  });

  document.getElementById('btn-next-level').addEventListener('click', () => {
    hideOverlay('overlay-complete');
    if (currentLevel.id >= LEVELS.length) startFinalScene();
    else startLevel(currentLevel.id + 1);
  });
  document.getElementById('btn-back-menu').addEventListener('click', () => {
    hideOverlay('overlay-complete'); gameState = 'menu'; renderLevelSelect(); showScreen('screen-start');
  });

  document.getElementById('btn-credits').addEventListener('click', () => {
    showScreen('screen-credits'); startCreditsHearts();
  });
  document.getElementById('btn-restart-all').addEventListener('click', () => {
    stopCreditsHearts(); renderLevelSelect(); showScreen('screen-start');
  });

  // controles táctiles
  bindHold(document.getElementById('btn-left'), () => (Input.left = true), () => (Input.left = false));
  bindHold(document.getElementById('btn-right'), () => (Input.right = true), () => (Input.right = false));
  bindHold(document.getElementById('btn-jump'),
    () => { if (!Input.jump) Input.jumpPressed = true; Input.jump = true; },
    () => (Input.jump = false));
}

/* ---------------------------------------------------------------------
   13. INICIO
   --------------------------------------------------------------------- */
function init() {
  if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
    document.body.classList.add('is-touch');
  }
  AudioSys.setEnabled(!!save.musicOn);
  updateMusicBtn();
  renderLevelSelect();
  bindUI();
  showScreen('screen-start');
}
init();