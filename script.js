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
    "oleeee",                     // Barril 1
    "no veas tia tu si que sabes ehh", // Barril 2
    "jijiji bandar",              // Barril 3
    "vas que te sales <3",        // Barril 4 (editable)
    "sigue sigue campeona",       // Barril 5 (editable)
    "ohhh que crack",             // Barril 6 (editable)
    "me tienes loco",             // Barril 7 (editable)
    "esto ya es otro nivel",      // Barril 8 (editable)
    "casi casi!",                 // Barril 9 (editable)
    "una mas para el 10!!",       // Barril 10 (editable)
  ],

  // Mensaje especial al superar el barril número 10
  finalMessage: "LO HICISTE! eres lo mas grande que me ha pasado <3",

  // Mensaje genérico tras el barril 10 (deja "" para no mostrar nada)
  afterTenMessage: "",

  // Mensaje de la pantalla de Game Over
  gameOverMessage: "no pasa nada mi amor, lo intentamos otra vez <3",

  // --- Jugabilidad (dificultad amable) ---
  gravity: 1400,        // px/s^2
  jumpForce: -430,      // px/s (negativo = hacia arriba)
  maxFallSpeed: 650,    // px/s
  pipeSpeed: 130,       // px/s velocidad de los barriles
  pipeGap: 230,         // hueco vertical entre barriles
  pipeWidth: 68,        // ancho de cada barril
  pipeSpacing: 260,     // distancia horizontal entre barriles
  pipeMargin: 90,       // margen mínimo arriba/abajo para el hueco

  // --- Colores principales (paleta romántica) ---
  colors: {
    skyTop: "#ffd6e8",
    skyMid: "#ffb3d9",
    skyBottom: "#caa0e8",
    bird: "#ff6fa5",
    birdDark: "#d6447e",
    birdLight: "#ffc2dd",
    beak: "#ffb347",
    pipeBody: "#e85d8a",
    pipeDark: "#b83464",
    pipeRim: "#fff0f6",
    floor: "#7a1f4d",
    floorLight: "#a8326f",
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

// Sprites del pájaro (3 frames de aleteo)
const BIRD_PALETTE = {
  B: CONFIG.colors.bird,
  D: CONFIG.colors.birdDark,
  L: CONFIG.colors.birdLight,
  K: "#3a0f24",
  W: "#ffffff",
  O: CONFIG.colors.beak,
};

const BIRD_FRAMES = [
  [
    "...DDDD.....",
    "..DBBBBD....",
    ".DBBLBBBD...",
    "DBBBLBBBBD..",
    "DBBBBBBBBDO.",
    "DKBBBBBBBOO.",
    ".DBBBBBBD...",
    "..DDBWWD....",
    "...DWWWWD...",
    "....DDDD....",
  ],
  [
    "............",
    "...DDDD.....",
    "..DBBBBD....",
    ".DBBLBBBD...",
    "DBBBLBBBBD..",
    "DBBBBBBBBDO.",
    "DKBBBBBBBOO.",
    ".DWWWWWWD...",
    "..DDDDDD....",
    "............",
  ],
  [
    "...DDDD.....",
    "..DBBBBD....",
    ".DBBLBBBD...",
    "DBBBLBBBBD..",
    "DWWWWWWWWDO.",
    "DKWWWWWWWOO.",
    ".DWWWWWWD...",
    "..DDDDDD....",
    "............",
    "............",
  ],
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

function drawBackground(dt, elapsed) {
  const g = ctx.createLinearGradient(0, 0, 0, GAME_H);
  g.addColorStop(0, CONFIG.colors.skyTop);
  g.addColorStop(0.55, CONFIG.colors.skyMid);
  g.addColorStop(1, CONFIG.colors.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, GAME_W, GAME_H);

  for (const s of sparkles) {
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(elapsed * 0.002 + s.phase));
    drawSparkle(s.x, s.y, s.scale, "#ffffff", tw * 0.8);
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
}

function startGame() {
  resetGame();
  state = "playing";
  startScreen.classList.add("hidden");
  gameoverScreen.classList.add("hidden");
  bird.vy = CONFIG.jumpForce;
  playSound("jump");
}

function endGame() {
  state = "gameover";
  playSound("hit");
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

function onBarrelPassed(newScore) {
  playSound("point");
  if (newScore <= 10) {
    showMessage(CONFIG.barrelMessages[newScore - 1]);
  }
  if (newScore === 10) {
    showMessage(CONFIG.finalMessage);
    spawnHeartRain();
  } else if (newScore > 10 && CONFIG.afterTenMessage) {
    showMessage(CONFIG.afterTenMessage);
  }
}

// ---------- Update / física (independiente de FPS) ----------
function update(dt) {
  if (state !== "playing") return;

  bird.vy += CONFIG.gravity * dt;
  if (bird.vy > CONFIG.maxFallSpeed) bird.vy = CONFIG.maxFallSpeed;
  bird.y += bird.vy * dt;

  const targetRot = Math.max(-0.5, Math.min(0.9, bird.vy / 500));
  bird.rotation += (targetRot - bird.rotation) * Math.min(1, dt * 10);

  distanceSinceSpawn += CONFIG.pipeSpeed * dt;
  if (distanceSinceSpawn >= CONFIG.pipeSpacing) {
    distanceSinceSpawn = 0;
    spawnPipe();
  }

  for (const p of pipes) {
    p.x -= CONFIG.pipeSpeed * dt;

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
    particle.y += particle.vy * dt;
  }
  particles = particles.filter((pt) => pt.y < GAME_H + 20);

  frameTimer += dt;
  if (frameTimer > 0.1) {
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

  if (running) floorOffset += CONFIG.pipeSpeed * dt;
  drawFloor(floorOffset);

  ctx.save();
  ctx.translate(bird.x, bird.y);
  ctx.rotate(bird.rotation);
  const frame = state === "playing" ? BIRD_FRAMES[frameIndex] : BIRD_FRAMES[0];
  drawSprite(frame, BIRD_PALETTE, -18, -15);
  ctx.restore();

  for (const pt of particles) {
    drawPixelHeart(pt.x, pt.y, pt.scale, pt.color, 0.9);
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
