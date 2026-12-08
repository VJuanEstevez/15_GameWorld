import { getDifficulty } from "../features/difficulty.js";
import { finishGame } from "../features/session.js";
import { renderResults } from "../ui/results.js";
import { sfx } from "../ui/sound.js";
import { navigate } from "../core/router.js";

const WIDTH = 480;
const HEIGHT = 360;
const ALIEN_COLS = 8;
const ALIEN_ROWS = 4;
const LIVES_START = 3;

export function mountInvaders(stage, game) {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  canvas.className = "arcade-canvas arcade-canvas--dark";
  canvas.style.setProperty("--canvas-ratio", String(WIDTH / HEIGHT));
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "Partida de Space Invaders en curso");
  const context = canvas.getContext("2d");

  let wave = 1;
  let score = 0;
  let lives = LIVES_START;
  let aliens = [];
  let bullets = [];
  let alienBullets = [];
  let player = { x: WIDTH / 2 - 20, y: HEIGHT - 34, width: 40, height: 14 };
  let keys = new Set();
  let direction = 1;
  let dropCooldown = 0;
  let shootCooldown = 0;
  let animationId = null;
  let lastTime = 0;
  let running = false;
  let finished = false;
  let keyDownHandler = null;
  let keyUpHandler = null;

  stage.innerHTML = `
    <div class="arcade-layout">
      <div class="arcade-canvas-wrap" data-canvas-wrap></div>
      <aside class="arcade-sidebar">
        <div class="arcade-sidebar__hero">
          <span class="arcade-sidebar__label">Puntuación</span>
          <strong class="arcade-sidebar__score" data-stat="score">0</strong>
        </div>
        <div class="arcade-sidebar__stats">
          <p class="memory-toolbar__stat" data-stat="wave">Oleada: 1</p>
          <p class="memory-toolbar__stat" data-stat="lives">Vidas: ❤️❤️❤️</p>
        </div>
        <section class="arcade-controls">
          <h2 class="arcade-controls__title">Controles</h2>
          <ul class="arcade-controls__list">
            <li><kbd>←</kbd><kbd>→</kbd> Mover</li>
            <li><kbd>Espacio</kbd> Disparar</li>
            <li><kbd>P</kbd> Pausa</li>
          </ul>
        </section>
        <div class="arcade-sidebar__actions">
          <button type="button" class="btn btn--secondary" data-action="pause">Pausa</button>
        </div>
      </aside>
    </div>
    <div class="arcade-touch" aria-label="Controles táctiles">
      <button type="button" class="btn" data-action="left">◀</button>
      <button type="button" class="btn btn--success" data-action="fire">Disparar</button>
      <button type="button" class="btn" data-action="right">▶</button>
      <button type="button" class="btn btn--secondary" data-action="pause">Pausa</button>
    </div>`;

  const canvasWrap = stage.querySelector("[data-canvas-wrap]");
  canvasWrap.append(canvas);
  const pauseOverlay = document.createElement("div");
  pauseOverlay.className = "arcade-pause-overlay";
  pauseOverlay.setAttribute("aria-hidden", "true");
  pauseOverlay.innerHTML = "<span>Pausa</span>";
  pauseOverlay.hidden = true;
  canvasWrap.append(pauseOverlay);
  const stats = {
    score: stage.querySelector('[data-stat="score"]'),
    wave: stage.querySelector('[data-stat="wave"]'),
    lives: stage.querySelector('[data-stat="lives"]'),
  };
  const pauseButtons = stage.querySelectorAll('[data-action="pause"]');

  function spawnWave() {
    aliens = [];
    bullets = [];
    alienBullets = [];
    for (let row = 0; row < ALIEN_ROWS; row++) {
      for (let col = 0; col < ALIEN_COLS; col++) {
        aliens.push({
          x: 30 + col * 52,
          y: 30 + row * 38,
          width: 32,
          height: 24,
          alive: true,
        });
      }
    }
    direction = 1;
    updateStats();
  }

  keyDownHandler = (event) => {
    if (["ArrowLeft", "ArrowRight", " "].includes(event.key)) event.preventDefault();
    keys.add(event.key);
    if (event.key === " ") shoot();
    if (!event.repeat && event.key.toLowerCase() === "p") togglePause();
  };
  keyUpHandler = (event) => keys.delete(event.key);
  window.addEventListener("keydown", keyDownHandler);
  window.addEventListener("keyup", keyUpHandler);

  const holdLeft = startHold(
    '[data-action="left"]',
    () => keys.add("ArrowLeft"),
    () => keys.delete("ArrowLeft")
  );
  const holdRight = startHold(
    '[data-action="right"]',
    () => keys.add("ArrowRight"),
    () => keys.delete("ArrowRight")
  );
  stage.querySelector('[data-action="fire"]').addEventListener("click", () => running && shoot());
  pauseButtons.forEach((button) => button.addEventListener("click", togglePause));

  function startHold(selector, onPress, onRelease) {
    const button = stage.querySelector(selector);
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      running && onPress();
    });
    button.addEventListener("pointerup", onRelease);
    button.addEventListener("pointerleave", onRelease);
    return button;
  }

  function shoot() {
    if (shootCooldown > 0 || !running) return;
    bullets.push({ x: player.x + player.width / 2 - 2, y: player.y, width: 4, height: 10 });
    shootCooldown = 300;
    sfx.flip();
  }

  function togglePause() {
    if (finished) return;
    running = !running;
    pauseButtons.forEach((button) => (button.textContent = running ? "Pausa" : "Reanudar"));
    pauseOverlay.hidden = running;
    if (running) {
      lastTime = performance.now();
      animationId = requestAnimationFrame(loop);
    } else {
      cancelAnimationFrame(animationId);
    }
  }

  function update(delta) {
    // Player
    const speed = 0.3 * delta;
    if (keys.has("ArrowLeft")) player.x = Math.max(4, player.x - speed);
    if (keys.has("ArrowRight")) player.x = Math.min(WIDTH - player.width - 4, player.x + speed);

    // Player bullets
    bullets.forEach((bullet) => (bullet.y -= 0.5 * delta));
    bullets = bullets.filter((bullet) => bullet.y > 0);

    // Alien fire
    dropCooldown -= delta;
    if (dropCooldown <= 0 && aliens.filter((alien) => alien.alive).length > 0) {
      const shooter = aliens.filter((alien) => alien.alive)[
        Math.floor(Math.random() * aliens.filter((alien) => alien.alive).length)
      ];
      alienBullets.push({
        x: shooter.x + shooter.width / 2,
        y: shooter.y + shooter.height,
        width: 4,
        height: 10,
      });
      dropCooldown = Math.max(500, 1800 - wave * 250);
    }
    alienBullets.forEach((bullet) => (bullet.y += 0.28 * delta));
    alienBullets = alienBullets.filter((bullet) => bullet.y < HEIGHT);

    // Collisions: player bullets vs aliens
    for (const bullet of bullets) {
      for (const alien of aliens) {
        if (alien.alive && hit(bullet, alien)) {
          alien.alive = false;
          bullet.y = -10;
          score += 20 * wave;
          sfx.correct();
          updateStats();
        }
      }
    }

    // Collisions: alien bullets vs player
    for (const bullet of alienBullets) {
      if (hit(bullet, player)) {
        bullet.y = HEIGHT + 10;
        lives -= 1;
        sfx.wrong();
        updateStats();
        if (lives <= 0) gameOver();
      }
    }

    // Aliens march
    const aliveAliens = aliens.filter((alien) => alien.alive);
    if (aliveAliens.length === 0) {
      wave += 1;
      score += 100 * wave;
      sfx.win();
      spawnWave();
      return;
    }

    const marchSpeed =
      (0.03 + wave * 0.012 + (ALIEN_COLS * ALIEN_ROWS - aliveAliens.length) * 0.0012) * delta;
    let flip = false;
    for (const alien of aliveAliens) {
      alien.x += direction * marchSpeed;
      if (alien.x <= 2 || alien.x + alien.width >= WIDTH - 2) flip = true;
      if (alien.y + alien.height >= player.y) gameOver();
    }
    if (flip) {
      direction *= -1;
      for (const alien of aliveAliens) alien.y += 16;
    }

    shootCooldown = Math.max(0, shootCooldown - delta);
  }

  function hit(a, b) {
    return (
      a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y
    );
  }

  function updateStats() {
    stats.score.textContent = score.toLocaleString("es-ES");
    stats.wave.textContent = `Oleada: ${wave}`;
    stats.lives.textContent = `Vidas: ${"❤️".repeat(Math.max(0, lives))}${"🖤".repeat(Math.max(0, LIVES_START - lives))}`;
  }

  function draw() {
    // Background
    context.fillStyle = "#1c1c2e";
    context.fillRect(0, 0, WIDTH, HEIGHT);
    // Stars
    context.fillStyle = "rgba(255,255,255,0.4)";
    for (let i = 0; i < 20; i++) {
      const x = (i * 97 + wave * 13) % WIDTH;
      const y = (i * 53) % (HEIGHT - 60);
      context.fillRect(x, y, 2, 2);
    }
    // Aliens
    for (const alien of aliens) {
      if (!alien.alive) continue;
      context.fillStyle = wave % 2 ? "#00b8a9" : "#e84a8a";
      context.fillRect(alien.x, alien.y, alien.width, alien.height);
      context.fillStyle = "#1c1c2e";
      context.fillRect(alien.x + 6, alien.y + 6, 6, 6);
      context.fillRect(alien.x + 20, alien.y + 6, 6, 6);
    }
    // Bullets
    context.fillStyle = "#ffb400";
    for (const bullet of bullets) context.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    context.fillStyle = "#ff5e5b";
    for (const bullet of alienBullets)
      context.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    // Player
    context.fillStyle = "#4cb9ff";
    context.fillRect(player.x, player.y, player.width, player.height);
    context.fillRect(player.x + player.width / 2 - 4, player.y - 8, 8, 8);
    // Ground line
    context.fillStyle = "#5cb85c";
    context.fillRect(0, HEIGHT - 6, WIDTH, 3);
  }

  function loop(time) {
    if (!running) return;
    const delta = Math.min(50, time - lastTime);
    lastTime = time;
    if (!finished) {
      update(delta);
      draw();
    }
    if (running && !finished) animationId = requestAnimationFrame(loop);
  }

  function gameOver() {
    if (finished) return;
    finished = true;
    running = false;
    cancelAnimationFrame(animationId);
    sfx.lose();

    const won = score >= 400;
    const result = finishGame(game.id, {
      score,
      won,
      timeLeftPct: won ? Math.min(1, wave / 4) : 0,
    });

    renderResults(
      stage,
      game,
      {
        score,
        won,
        newBest: result.isBest,
        rows: [
          { label: "Oleadas", value: wave },
          { label: "Vidas restantes", value: Math.max(0, lives) },
          { label: "Dificultad", value: getDifficulty().label },
        ],
      },
      result.unlocked,
      { onReplay: () => navigate(`/game/${game.id}`) }
    );
  }

  updateStats();
  spawnWave();
  draw();
  running = true;
  lastTime = performance.now();
  animationId = requestAnimationFrame(loop);

  return {
    destroy() {
      running = false;
      finished = true;
      cancelAnimationFrame(animationId);
      window.removeEventListener("keydown", keyDownHandler);
      window.removeEventListener("keyup", keyUpHandler);
    },
  };
}
