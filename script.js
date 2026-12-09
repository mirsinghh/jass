// ============================================================
// ✏️ EDITA AQUÍ TUS MENSAJES ✏️
// Cambia los textos, colores o parámetros de juego aquí abajo.
// ============================================================
const CONFIG = {
  // --- Mensajes ---
  startMessage: "relax we are good, mira que hice para ti pencho! <3",
  startTap: "Toca para empezar",

  // Un mensaje por cada barril superado (10 en total)
  barrelMessages: [
    "damm, ya llevas 1 barril ehh, oleeee",                     // Barril 1
    "no veas tia tu si que sabes ehh", // Barril 2
    "jijiji bandar",              // Barril 3
    "no me lo puedo creer",        // Barril 4 (editable)
    "god damm, no pense que llegarias tan lejos",       // Barril 5 (editable)
    "pencho pencho ho gayi",             // Barril 6 (editable)
    "omg cuchipoo",             // Barril 7 (editable)
    "quiero chocolate lind",      // Barril 8 (editable)
    "shabashhhh cuchipoo",                 // Barril 9 (editable)
    "no puede ser, lo lograste, mi amor <3",       // Barril 10 (editable)
  ],

  // Mensaje especial al superar el barril número 10
  finalMessage: "ok, he de confesar que tus habilidades son impresionantes",

  // Mensaje genérico tras el barril 10 (deja "" para no mostrar nada)
  afterTenMessage: "tia, no hay mas mensajes ya jajsja. bs kar",

  // A partir de qué barril deja de mostrarse el mensaje genérico de arriba
  afterTenMessageLastBarrel: 15,

  // Mensaje de la pantalla de Game Over
  gameOverMessage: "cmon mi cuchipoo, puedes hacerlo mejor bandar <3",

  // --- Jugabilidad (dificultad amable) ---
  gravity: 1400,        // px/s^2
  jumpForce: -430,      // px/s (negativo = hacia arriba)
  maxFallSpeed: 650,    // px/s
  pipeSpeed: 130,       // px/s velocidad de los barriles
  pipeGap: 230,         // hueco vertical entre barriles
  pipeWidth: 68,        // ancho de cada barril
  pipeSpacing: 260,     // distancia horizontal entre barriles
  pipeMargin: 90,       // margen mínimo arriba/abajo para el hueco

  // --- Dificultad progresiva (leve, tras pasar varios barriles) ---
  difficulty: {
    rampStartBarrel: 10,    // a partir de qué barril empieza a acelerar
    speedPerBarrel: 4,      // px/s extra por cada barril superado después
    maxExtraSpeed: 90,      // tope de velocidad extra añadida
  },

  // --- Sonido ---
  musicEnabled: true, // música de fondo simple en bucle (se silencia con el botón 🔊)

  // --- Colores principales (paleta romántica) ---
  colors: {
    // Cielo de día (inicio de la partida)
    skyTop: "#ffd6e8",
    skyMid: "#ffb3d9",
    skyBottom: "#caa0e8",
    // Cielo de atardecer (progreso medio)
    skySunsetTop: "#ffb199",
    skySunsetMid: "#ff8aa6",
    skySunsetBottom: "#8b5fb8",
    // Cielo de noche (mucho progreso)
    skyNightTop: "#2a1850",
    skyNightMid: "#4a2470",
    skyNightBottom: "#1c0f3a",

    bird: "#ff6fa5",
    birdDark: "#d6447e",
    birdLight: "#ffc2dd",
    birdBow: "#ff2e74",
    birdHurt: "#c21807",
    beak: "#ffb347",
    pipeBody: "#e85d8a",
    pipeDark: "#b83464",
    pipeRim: "#fff0f6",
    floor: "#7a1f4d",
    floorLight: "#a8326f",
    // Colores de los "peditos" (corazoncitos verde-marrón)
    fartGreen: "#8a9a3d",
    fartBrown: "#6b4a2b",
  },
};
// ============================================================
// Fin de la configuración editable
// ============================================================

const GAME_W = 400;
const GAME_H = 700;

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

(function setupCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = GAME_W * dpr;
  canvas.height = GAME_H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;
})();

const scoreEl = document.getElementById("score");
const startScreen = document.getElementById("start-screen");
const startTitle = document.getElementById("start-title");
const startTap = document.getElementById("start-tap");
const gameoverScreen = document.getElementById("gameover-screen");
const finalScoreEl = document.getElementById("final-score");
const bestScoreEl = document.getElementById("best-score");
const gameoverMsgEl = document.getElementById("gameover-msg");
const restartBtn = document.getElementById("restart-btn");
const messageBanner = document.getElementById("message-banner");
const muteBtn = document.getElementById("mute-btn");

startTitle.textContent = CONFIG.startMessage;
startTap.textContent = CONFIG.startTap;
gameoverMsgEl.textContent = CONFIG.gameOverMessage;

// ---------- Pixel art helpers ----------
const PX = 3; // tamaño de cada "pixel" lógico

function drawSprite(grid, palette, x, y, scale = PX) {
  for (let r = 0; r < grid.length; r++) {
    const row = grid[r];
    for (let c = 0; c < row.length; c++) {
      const code = row[c];
      if (code === "." || code === " ") continue;
      ctx.fillStyle = palette[code];
      ctx.fillRect(
        Math.round(x + c * scale),
        Math.round(y + r * scale),
        scale,
        scale
      );
    }
  }
}

// Sprites del pájaro: más grande, con lazo, y un ciclo de aleteo más suave
const BIRD_PALETTE = {
  B: CONFIG.colors.bird,
  D: CONFIG.colors.birdDark,
  L: CONFIG.colors.birdLight,
  K: "#3a0f24",
  H: CONFIG.colors.birdHurt,
  P: CONFIG.colors.birdBow,
  W: "#ffffff",
  O: CONFIG.colors.beak,
};

// Ala arriba del todo
const BIRD_WING_UP = [
  "...DDDD......",
  "..DBBBBD.....",
  ".DBPPBBBBD...",
  "DBBBBBBBBBD..",
  "DBBBBLBBBBBDO",
  "DKBBBBBBBBBOO",
  "DBBBBBBBBBBD.",
  ".DBBBBBBBBD..",
  "..DWWWWWWD...",
  "...DWWWWD....",
  "....DDDD.....",
];

// Ala a media altura
const BIRD_WING_MID = [
  "...DDDD......",
  "..DBBBBD.....",
  ".DBPPBBBBD...",
  "DBBBBBBBBBD..",
  "DBBBBLBBBBBDO",
  "DKBBBBBBBBBOO",
  "DBBBWBBBBBBD.",
  ".DBBWWBBBBD..",
  "..DWWWWWWD...",
  "...DDDDDD....",
  ".............",
];

// Ala totalmente desplegada/abajo
const BIRD_WING_DOWN = [
  "...DDDD......",
  "..DBBBBD.....",
  ".DBPPBBBBD...",
  "DBBBBBBBBBD..",
  "DBBBBLBBBBBDO",
  "DKBBBBBBBBBOO",
  "DWWWWWWWWWWD.",
  ".DWWWWWWWWD..",
  "..DDDDDDDD...",
  ".............",
  ".............",
];

// Ciclo de 5 fotogramas (arriba -> medio -> abajo -> medio -> arriba) para un aleteo suave
const BIRD_FRAMES = [BIRD_WING_UP, BIRD_WING_MID, BIRD_WING_DOWN, BIRD_WING_MID, BIRD_WING_UP];

// Cara de choque: ojo "dolorido" en vez del ojo normal
const BIRD_HIT_FRAME = [
  "...DDDD......",
  "..DBBBBD.....",
  ".DBPPBBBBD...",
  "DBBBBBBBBBD..",
  "DBBBBLBBBBBDO",
  "DHBBBBBBBBBOO",
  "DWWWWWWWWWWD.",
  ".DWWWWWWWWD..",
  "..DDDDDDDD...",
  ".............",
  ".............",
];

const HEART_PIXELS = [
  "011001100",
  "111111110",
  "111111110",
  "111111110",
  "011111100",
  "001111000",
  "000110000",
];

function drawPixelHeart(x, y, scale, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  for (let r = 0; r < HEART_PIXELS.length; r++) {
    const row = HEART_PIXELS[r];
    for (let c = 0; c < row.length; c++) {
      if (row[c] === "1") {
        ctx.fillRect(
          Math.round(x + c * scale),
          Math.round(y + r * scale),
          scale,
          scale
        );
      }
    }
  }
  ctx.restore();
}

function drawSparkle(x, y, scale, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(x - scale / 2, y - scale * 1.5, scale, scale * 3);
  ctx.fillRect(x - scale * 1.5, y - scale / 2, scale * 3, scale);
  ctx.restore();
}

// ---------- Fondo romántico (parallax) ----------
const bgHearts = [];
for (let i = 0; i < 10; i++) {
  bgHearts.push({
    x: Math.random() * GAME_W,
    y: Math.random() * GAME_H,
    scale: 2 + Math.random() * 3,
    speed: 10 + Math.random() * 15,
    color: Math.random() > 0.5 ? "#ffffff" : "#ffe3f0",
    alpha: 0.25 + Math.random() * 0.35,
  });
}

const cloudHearts = [];
for (let i = 0; i < 5; i++) {
  cloudHearts.push({
    x: Math.random() * GAME_W,
    y: 40 + Math.random() * 200,
    scale: 5 + Math.random() * 4,
    speed: 18 + Math.random() * 10,
    alpha: 0.5 + Math.random() * 0.3,
  });
}

const sparkles = [];
for (let i = 0; i < 14; i++) {
  sparkles.push({
    x: Math.random() * GAME_W,
    y: Math.random() * GAME_H * 0.6,
    phase: Math.random() * Math.PI * 2,
    scale: 1.5 + Math.random() * 1.5,
  });
}

function hexToRgb(hex) {
  const v = parseInt(hex.slice(1), 16);
  return { r: (v >> 16) & 255, g: (v >> 8) & 255, b: v & 255 };
}

function lerpColor(hexA, hexB, t) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const r = Math.round(a.r + (b.r - a.r) * t);
  const g = Math.round(a.g + (b.g - a.g) * t);
  const bl = Math.round(a.b + (b.b - a.b) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

// El cielo pasa de día -> atardecer -> noche según el progreso (puntuación)
function skyProgress(score) {
  return Math.max(0, Math.min(1, score / 16));
}

function drawBackground(dt, elapsed) {
  const c = CONFIG.colors;
  const t = skyProgress(score);
  let top, mid, bottom;
  if (t < 0.5) {
    const k = t / 0.5;
    top = lerpColor(c.skyTop, c.skySunsetTop, k);
    mid = lerpColor(c.skyMid, c.skySunsetMid, k);
    bottom = lerpColor(c.skyBottom, c.skySunsetBottom, k);
  } else {
    const k = (t - 0.5) / 0.5;
    top = lerpColor(c.skySunsetTop, c.skyNightTop, k);
    mid = lerpColor(c.skySunsetMid, c.skyNightMid, k);
    bottom = lerpColor(c.skySunsetBottom, c.skyNightBottom, k);
  }

  const g = ctx.createLinearGradient(0, 0, 0, GAME_H);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, GAME_W, GAME_H);

  const starBoost = 0.3 + 0.7 * t;
  for (const s of sparkles) {
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(elapsed * 0.002 + s.phase));
    drawSparkle(s.x, s.y, s.scale, "#ffffff", tw * 0.8 * starBoost);
  }

  for (const h of cloudHearts) {
    drawPixelHeart(h.x, h.y, h.scale, "#ffffff", h.alpha);
    if (running) h.x -= h.speed * dt;
    if (h.x < -40) h.x = GAME_W + 40;
  }

  for (const h of bgHearts) {
    drawPixelHeart(h.x, h.y, h.scale, h.color, h.alpha);
    if (running) {
      h.x -= h.speed * dt;
      h.y += Math.sin(elapsed * 0.001 + h.x) * 0.2;
    }
    if (h.x < -20) h.x = GAME_W + 20;
  }
}

// ---------- Suelo ----------
const FLOOR_H = 36;
function drawFloor(offset) {
  const y = GAME_H - FLOOR_H;
  ctx.fillStyle = CONFIG.colors.floor;
  ctx.fillRect(0, y, GAME_W, FLOOR_H);
  ctx.fillStyle = CONFIG.colors.floorLight;
  const stripeW = 24;
  const o = offset % stripeW;
  for (let x = -stripeW + o; x < GAME_W; x += stripeW) {
    ctx.fillRect(x, y, stripeW / 2, 8);
  }
}

// ---------- Barriles (pipes) ----------
function drawPipe(x, topHeight, gapY, gapHeight) {
  const w = CONFIG.pipeWidth;
  const capH = 18;

  // Tubo superior
  ctx.fillStyle = CONFIG.colors.pipeBody;
  ctx.fillRect(x, 0, w, gapY - gapHeight / 2 - capH);
  ctx.fillStyle = CONFIG.colors.pipeDark;
  ctx.fillRect(x, 0, 6, gapY - gapHeight / 2 - capH);
  ctx.fillStyle = CONFIG.colors.pipeRim;
  ctx.fillRect(x - 4, gapY - gapHeight / 2 - capH, w + 8, capH);
  ctx.fillStyle = CONFIG.colors.pipeDark;
  ctx.fillRect(x - 4, gapY - gapHeight / 2 - capH, 6, capH);

  // Tubo inferior
  const bottomY = gapY + gapHeight / 2;
  ctx.fillStyle = CONFIG.colors.pipeBody;
  ctx.fillRect(x, bottomY + capH, w, GAME_H - FLOOR_H - (bottomY + capH));
  ctx.fillStyle = CONFIG.colors.pipeDark;
  ctx.fillRect(x, bottomY + capH, 6, GAME_H - FLOOR_H - (bottomY + capH));
  ctx.fillStyle = CONFIG.colors.pipeRim;
  ctx.fillRect(x - 4, bottomY, w + 8, capH);
  ctx.fillStyle = CONFIG.colors.pipeDark;
  ctx.fillRect(x - 4, bottomY, 6, capH);
}

// ---------- Estado del juego ----------
let state = "start"; // start | playing | gameover
let running = false;
let lastTime = 0;
let elapsed = 0;

let bird = { x: GAME_W * 0.3, y: GAME_H / 2, vy: 0, rotation: 0 };
let pipes = [];
let distanceSinceSpawn = 0;
let score = 0;
let best = Number(localStorage.getItem("flappyLoveBest") || 0);
bestScoreEl.textContent = `Récord: ${best}`;

let particles = [];
let frameTimer = 0;
let frameIndex = 0;

function resetGame() {
  bird = { x: GAME_W * 0.3, y: GAME_H / 2, vy: 0, rotation: 0 };
  pipes = [];
  distanceSinceSpawn = 0;
  score = 0;
  particles = [];
  scoreEl.textContent = "0";
  messageBanner.innerHTML = "";
}

function flap() {
  if (state === "start") {
    startGame();
    return;
  }
  if (state === "gameover") return;
  bird.vy = CONFIG.jumpForce;
  playSound("jump");
  spawnFartHearts(bird.x - 8, bird.y + 10, 3, false);
}

function startGame() {
  resetGame();
  state = "playing";
  startScreen.classList.add("hidden");
  gameoverScreen.classList.add("hidden");
  bird.vy = CONFIG.jumpForce;
  playSound("jump");
  startMusic();
}

function endGame() {
  state = "gameover";
  playSound("hit");
  vibrate(200);
  if (score > best) {
    best = score;
    localStorage.setItem("flappyLoveBest", String(best));
  }
  finalScoreEl.textContent = `Puntos: ${score}`;
  bestScoreEl.textContent = `Récord: ${best}`;
  gameoverScreen.classList.remove("hidden");
}

function spawnPipe() {
  const margin = CONFIG.pipeMargin;
  const usable = GAME_H - FLOOR_H - margin * 2;
  const gapY = margin + Math.random() * usable;
  pipes.push({ x: GAME_W + CONFIG.pipeWidth, gapY, passed: false });
}

function showMessage(text) {
  if (!text) return;
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.innerHTML = `${text} <span class="heart">&#10084;</span>`;
  messageBanner.innerHTML = "";
  messageBanner.appendChild(bubble);
  setTimeout(() => {
    bubble.classList.add("fading");
    setTimeout(() => bubble.remove(), 400);
  }, 1600);
}

function spawnHeartRain() {
  for (let i = 0; i < 40; i++) {
    particles.push({
      x: Math.random() * GAME_W,
      y: -Math.random() * GAME_H,
      vy: 80 + Math.random() * 120,
      scale: 2 + Math.random() * 3,
      color: Math.random() > 0.5 ? "#ff6fa5" : "#ffffff",
    });
  }
}

// "Peditos" verde-marrón: al propulsarse (pequeño) y al pasar un barril (grande)
function spawnFartHearts(x, y, count, big) {
  for (let i = 0; i < count; i++) {
    const speed = big ? 60 + Math.random() * 90 : 40 + Math.random() * 50;
    const life = big ? 0.9 : 0.55;
    particles.push({
      x: x + (Math.random() - 0.5) * 8,
      y: y + (Math.random() - 0.5) * 8,
      vx: -speed + (Math.random() - 0.5) * 20,
      vy: (Math.random() - 0.5) * 40 - 10,
      scale: big ? 2.5 + Math.random() * 2.5 : 1.5 + Math.random() * 1.5,
      color: Math.random() > 0.5 ? CONFIG.colors.fartGreen : CONFIG.colors.fartBrown,
      life,
      maxLife: life,
    });
  }
}

function vibrate(ms) {
  if (navigator.vibrate) {
    try {
      navigator.vibrate(ms);
    } catch (e) {
      /* vibración no disponible, se ignora */
    }
  }
}

function onBarrelPassed(newScore) {
  playSound("point");
  vibrate(25);
  spawnFartHearts(bird.x - 10, bird.y + 6, 7, true);
  if (newScore <= 10) {
    showMessage(CONFIG.barrelMessages[newScore - 1]);
  }
  if (newScore === 10) {
    showMessage(CONFIG.finalMessage);
    spawnHeartRain();
  } else if (
    newScore > 10 &&
    newScore <= CONFIG.afterTenMessageLastBarrel &&
    CONFIG.afterTenMessage
  ) {
    showMessage(CONFIG.afterTenMessage);
  }
}

// ---------- Update / física (independiente de FPS) ----------
let currentPipeSpeed = CONFIG.pipeSpeed;

function update(dt) {
  if (state !== "playing") return;

  const { rampStartBarrel, speedPerBarrel, maxExtraSpeed } = CONFIG.difficulty;
  const extraSpeed = Math.min(
    maxExtraSpeed,
    Math.max(0, score - rampStartBarrel) * speedPerBarrel
  );
  currentPipeSpeed = CONFIG.pipeSpeed + extraSpeed;

  bird.vy += CONFIG.gravity * dt;
  if (bird.vy > CONFIG.maxFallSpeed) bird.vy = CONFIG.maxFallSpeed;
  bird.y += bird.vy * dt;

  const targetRot = Math.max(-0.5, Math.min(0.9, bird.vy / 500));
  bird.rotation += (targetRot - bird.rotation) * Math.min(1, dt * 10);

  distanceSinceSpawn += currentPipeSpeed * dt;
  if (distanceSinceSpawn >= CONFIG.pipeSpacing) {
    distanceSinceSpawn = 0;
    spawnPipe();
  }

  for (const p of pipes) {
    p.x -= currentPipeSpeed * dt;

    if (!p.passed && p.x + CONFIG.pipeWidth < bird.x) {
      p.passed = true;
      score++;
      scoreEl.textContent = String(score);
      onBarrelPassed(score);
    }
  }
  pipes = pipes.filter((p) => p.x > -CONFIG.pipeWidth - 10);

  const birdRadius = 15;
  if (bird.y - birdRadius < 0) {
    bird.y = birdRadius;
    bird.vy = 0;
  }
  if (bird.y + birdRadius > GAME_H - FLOOR_H) {
    bird.y = GAME_H - FLOOR_H - birdRadius;
    endGame();
    return;
  }

  for (const p of pipes) {
    const withinX = bird.x + birdRadius > p.x && bird.x - birdRadius < p.x + CONFIG.pipeWidth;
    if (withinX) {
      const topEdge = p.gapY - CONFIG.pipeGap / 2;
      const bottomEdge = p.gapY + CONFIG.pipeGap / 2;
      if (bird.y - birdRadius < topEdge || bird.y + birdRadius > bottomEdge) {
        endGame();
        return;
      }
    }
  }

  for (const particle of particles) {
    if (particle.vx !== undefined) {
      particle.vy += 80 * dt;
      particle.x += particle.vx * dt;
    }
    particle.y += particle.vy * dt;
    if (particle.life !== undefined) particle.life -= dt;
  }
  particles = particles.filter(
    (pt) => pt.y < GAME_H + 20 && (pt.life === undefined || pt.life > 0)
  );

  frameTimer += dt;
  if (frameTimer > 0.09) {
    frameTimer = 0;
    frameIndex = (frameIndex + 1) % BIRD_FRAMES.length;
  }
}

// ---------- Render ----------
let floorOffset = 0;
function render(dt) {
  drawBackground(dt, elapsed);

  for (const p of pipes) {
    drawPipe(p.x, 0, p.gapY, CONFIG.pipeGap);
  }

  if (running) floorOffset += currentPipeSpeed * dt;
  drawFloor(floorOffset);

  ctx.save();
  let drawX = bird.x;
  let drawY = bird.y;
  let rotation = bird.rotation;
  let frame;
  if (state === "playing") {
    frame = BIRD_FRAMES[frameIndex];
  } else if (state === "gameover") {
    frame = BIRD_HIT_FRAME;
  } else {
    // Pantalla de inicio: el pájaro revolotea arriba, visible sobre el panel
    const idleFrame = Math.floor(elapsed / 110) % BIRD_FRAMES.length;
    frame = BIRD_FRAMES[idleFrame];
    drawX = GAME_W * 0.5;
    drawY = 130 + Math.sin(elapsed * 0.0025) * 16;
    rotation = Math.sin(elapsed * 0.0025) * 0.12;
  }
  ctx.translate(drawX, drawY);
  ctx.rotate(rotation);
  drawSprite(frame, BIRD_PALETTE, -18, -15);
  ctx.restore();

  for (const pt of particles) {
    const alpha = pt.life !== undefined ? Math.max(0, pt.life / pt.maxLife) * 0.9 : 0.9;
    drawPixelHeart(pt.x, pt.y, pt.scale, pt.color, alpha);
  }
}

// ---------- Loop principal ----------
function loop(timestamp) {
  if (!lastTime) lastTime = timestamp;
  let dt = (timestamp - lastTime) / 1000;
  lastTime = timestamp;
  dt = Math.min(dt, 0.05);

  if (running) {
    elapsed += dt * 1000;
    update(dt);
  }
  render(dt);

  requestAnimationFrame(loop);
}

// ---------- Sonido (Web Audio API) ----------
let audioCtx = null;
let muted = false;

function getAudioCtx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AC();
  }
  return audioCtx;
}

function playSound(type) {
  if (muted) return;
  try {
    const ac = getAudioCtx();
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.connect(gain);
    gain.connect(ac.destination);

    const now = ac.currentTime;
    if (type === "jump") {
      osc.type = "square";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.linearRampToValueAtTime(760, now + 0.08);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.13);
    } else if (type === "point") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.linearRampToValueAtTime(1200, now + 0.1);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.18);
    } else if (type === "hit") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.linearRampToValueAtTime(60, now + 0.3);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
    }
  } catch (e) {
    /* audio no disponible, se ignora */
  }
}

muteBtn.addEventListener("click", () => {
  muted = !muted;
  muteBtn.innerHTML = muted ? "&#128263;" : "&#128266;";
});

// ---------- Música de fondo (melodía simple generada, en bucle) ----------
const MUSIC_NOTES = [523.25, 659.25, 783.99, 659.25, 587.33, 783.99, 523.25, 659.25];
let musicStarted = false;
let musicStep = 0;

function scheduleMusicNote() {
  if (!musicStarted) return;
  if (!muted && running && CONFIG.musicEnabled) {
    try {
      const ac = getAudioCtx();
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = "sine";
      osc.frequency.value = MUSIC_NOTES[musicStep % MUSIC_NOTES.length];
      gain.gain.setValueAtTime(0.0001, ac.currentTime);
      gain.gain.linearRampToValueAtTime(0.025, ac.currentTime + 0.05);
      gain.gain.linearRampToValueAtTime(0.0001, ac.currentTime + 0.38);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + 0.4);
    } catch (e) {
      /* audio no disponible, se ignora */
    }
  }
  musicStep++;
  setTimeout(scheduleMusicNote, 420);
}

function startMusic() {
  if (musicStarted || !CONFIG.musicEnabled) return;
  musicStarted = true;
  scheduleMusicNote();
}

// ---------- Controles ----------
function handleInput(e) {
  if (e) e.preventDefault();
  if (state === "start") {
    startGame();
  } else if (state === "playing") {
    flap();
  } else if (state === "gameover") {
    // el botón de reinicio maneja su propio clic
  }
}

startScreen.addEventListener("pointerdown", handleInput);
canvas.addEventListener("pointerdown", handleInput);

restartBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  startGame();
});

window.addEventListener("keydown", (e) => {
  if (e.code === "Space" || e.code === "ArrowUp") {
    e.preventDefault();
    handleInput();
  }
});

document.addEventListener("contextmenu", (e) => e.preventDefault());
document.addEventListener("dblclick", (e) => e.preventDefault());

// ---------- Pausa automática al perder el foco ----------
document.addEventListener("visibilitychange", () => {
  running = document.visibilityState === "visible";
});
window.addEventListener("blur", () => {
  running = false;
});
window.addEventListener("focus", () => {
  running = true;
});

running = true;
requestAnimationFrame(loop);
