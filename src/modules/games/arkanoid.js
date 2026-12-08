import { getDifficulty } from "../features/difficulty.js";
import { finishGame } from "../features/session.js";
import { renderResults } from "../ui/results.js";
import { sfx } from "../ui/sound.js";
import { navigate } from "../core/router.js";

const WIDTH = 480;
const HEIGHT = 360;
const PADDLE_WIDTH = 72;
const PADDLE_HEIGHT = 10;
const BALL_RADIUS = 6;
const BRICK_COLS = 8;
const BRICK_ROWS = 4;
const LIVES_START = 3;

const BRICK_COLORS = ["#ff5e5b", "#ffb400", "#00b8a9", "#6c5ce7", "#e84a8a"];

export function mountArkanoid(stage, game) {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  canvas.className = "arcade-canvas arcade-canvas--dark";
  canvas.style.setProperty("--canvas-ratio", String(WIDTH / HEIGHT));
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "Partida de Arkanoid en curso");
  const context = canvas.getContext("2d");

  let paddleX = WIDTH / 2 - PADDLE_WIDTH / 2;
  let ball = { x: WIDTH / 2, y: HEIGHT - 40, vx: 0, vy: 0 };
  let bricks = [];
  let lives = LIVES_START;
  let score = 0;
  let level = 1;
  let keys = new Set();
  let animationId = null;
  let lastTime = 0;
  let running = false;
  let finished = false;
  let keyDownHandler = null;
  let keyUpHandler = null;

  stage.innerHTML = `
    <div class="arcade-layout">
      <div class="arcade-canvas-wrap" data-canvas-wrap></div>
    </div>
    <div class="arcade-touch" aria-label="Controles táctiles">
      <button type="button" class="btn" data-action="left">◀</button>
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
  const pauseButton = stage.querySelector('[data-action="pause"]');

  function resetBall() {
    ball = {
      x: paddleX + PADDLE_WIDTH / 2,
      y: HEIGHT - 40,
      vx: (0.18 + level * 0.02) * (Math.random() < 0.5 ? -1 : 1),
      vy: -(0.22 + level * 0.02),
    };
  }

  function spawnBricks() {
    bricks = [];
    const margin = 24;
    const gap = 6;
    const brickWidth = (WIDTH - margin * 2 - gap * (BRICK_COLS - 1)) / BRICK_COLS;
    const brickHeight = 16;
    for (let row = 0; row < BRICK_ROWS; row++) {
      for (let col = 0; col < BRICK_COLS; col++) {
        bricks.push({
          x: margin + col * (brickWidth + gap),
          y: 40 + row * (brickHeight + gap),
          width: brickWidth,
          height: brickHeight,
          color: BRICK_COLORS[row % BRICK_COLORS.length],
          alive: true,
        });
      }
    }
  }

  keyDownHandler = (event) => {
    if (["ArrowLeft", "ArrowRight", " "].includes(event.key)) event.preventDefault();
    keys.add(event.key);
    if (!event.repeat && event.key.toLowerCase() === "p") togglePause();
  };
  keyUpHandler = (event) => keys.delete(event.key);
  window.addEventListener("keydown", keyDownHandler);
  window.addEventListener("keyup", keyUpHandler);

  startHold(
    '[data-action="left"]',
    () => keys.add("ArrowLeft"),
    () => keys.delete("ArrowLeft")
  );
  startHold(
    '[data-action="right"]',
    () => keys.add("ArrowRight"),
    () => keys.delete("ArrowRight")
  );
  pauseButton.addEventListener("click", togglePause);

  function startHold(selector, onPress, onRelease) {
    const button = stage.querySelector(selector);
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      running && onPress();
    });
    button.addEventListener("pointerup", onRelease);
    button.addEventListener("pointerleave", onRelease);
  }

  function togglePause() {
    if (finished) return;
    running = !running;
    pauseButton.textContent = running ? "Pausa" : "Reanudar";
    pauseOverlay.hidden = running;
    if (running) {
      lastTime = performance.now();
      animationId = requestAnimationFrame(loop);
    } else {
      cancelAnimationFrame(animationId);
    }
  }

  function intersects(a, b) {
    return (
      a.x - BALL_RADIUS < b.x + b.width &&
      a.x + BALL_RADIUS > b.x &&
      a.y - BALL_RADIUS < b.y + b.height &&
      a.y + BALL_RADIUS > b.y
    );
  }

  function update(delta) {
    const paddleSpeed = 0.5 * delta;
    if (keys.has("ArrowLeft")) paddleX = Math.max(0, paddleX - paddleSpeed);
    if (keys.has("ArrowRight")) paddleX = Math.min(WIDTH - PADDLE_WIDTH, paddleX + paddleSpeed);

    ball.x += ball.vx * delta;
    ball.y += ball.vy * delta;

    if (ball.x - BALL_RADIUS < 0) {
      ball.x = BALL_RADIUS;
      ball.vx *= -1;
      sfx.flip();
    }
    if (ball.x + BALL_RADIUS > WIDTH) {
      ball.x = WIDTH - BALL_RADIUS;
      ball.vx *= -1;
      sfx.flip();
    }
    if (ball.y - BALL_RADIUS < 0) {
      ball.y = BALL_RADIUS;
      ball.vy *= -1;
      sfx.flip();
    }

    // Paddle
    const paddle = { x: paddleX, y: HEIGHT - 24, width: PADDLE_WIDTH, height: PADDLE_HEIGHT };
    if (ball.vy > 0 && intersects(ball, paddle)) {
      ball.y = paddle.y - BALL_RADIUS;
      ball.vy = -Math.abs(ball.vy);
      const offset = (ball.x - (paddle.x + PADDLE_WIDTH / 2)) / (PADDLE_WIDTH / 2);
      ball.vx = offset * 0.35;
      sfx.flip();
    }

    // Bricks
    for (const brick of bricks) {
      if (!brick.alive) continue;
      if (intersects(ball, brick)) {
        brick.alive = false;
        score += 10 * level;
        sfx.correct();
        // Bounce on the axis with the smallest overlap.
        const overlapX = Math.min(
          Math.abs(ball.x + BALL_RADIUS - brick.x),
          Math.abs(brick.x + brick.width - (ball.x - BALL_RADIUS))
        );
        const overlapY = Math.min(
          Math.abs(ball.y + BALL_RADIUS - brick.y),
          Math.abs(brick.y + brick.height - (ball.y - BALL_RADIUS))
        );
        if (overlapX < overlapY) ball.vx *= -1;
        else ball.vy *= -1;
        break;
      }
    }

    if (bricks.every((brick) => !brick.alive)) {
      level += 1;
      score += 100 * level;
      sfx.win();
      spawnBricks();
      resetBall();
      return;
    }

    // Lost ball
    if (ball.y - BALL_RADIUS > HEIGHT) {
      lives -= 1;
      sfx.wrong();
      if (lives <= 0) gameOver();
      else resetBall();
    }
  }

  function draw() {
    context.fillStyle = "#1c1c2e";
    context.fillRect(0, 0, WIDTH, HEIGHT);

    for (const brick of bricks) {
      if (!brick.alive) continue;
      context.fillStyle = brick.color;
      context.fillRect(brick.x, brick.y, brick.width, brick.height);
    }

    context.fillStyle = "#4cb9ff";
    context.fillRect(paddleX, HEIGHT - 24, PADDLE_WIDTH, PADDLE_HEIGHT);

    context.beginPath();
    context.arc(ball.x, ball.y, BALL_RADIUS, 0, Math.PI * 2);
    context.fillStyle = "#ffffff";
    context.fill();

    context.fillStyle = "#ffffff";
    context.font = "bold 16px sans-serif";
    context.fillText(`${score}`, 12, 22);
    context.fillText(`❤️ ${lives}`, WIDTH - 60, 22);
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

    const won = score >= 300;
    const result = finishGame(game.id, {
      score,
      won,
      timeLeftPct: won ? Math.min(1, level / 5) : 0,
    });

    renderResults(
      stage,
      game,
      {
        score,
        won,
        newBest: result.isBest,
        rows: [
          { label: "Nivel", value: level },
          { label: "Dificultad", value: getDifficulty().label },
        ],
      },
      result.unlocked,
      { onReplay: () => navigate(`/game/${game.id}`) }
    );
  }

  spawnBricks();
  resetBall();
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
