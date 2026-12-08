import { getDifficulty } from "../features/difficulty.js";
import { finishGame } from "../features/session.js";
import { renderResults } from "../ui/results.js";
import { sfx } from "../ui/sound.js";
import { navigate } from "../core/router.js";

const CELL = 24;
const COLS = 20;
const ROWS = 15;
const WIDTH = COLS * CELL;
const HEIGHT = ROWS * CELL;

export function mountSnake(stage, game) {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  canvas.className = "arcade-canvas";
  canvas.style.setProperty("--canvas-ratio", String(WIDTH / HEIGHT));
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "Partida de Snake en curso");
  const context = canvas.getContext("2d");

  let snake = [];
  let direction = { x: 1, y: 0 };
  let nextDirection = { x: 1, y: 0 };
  let food = { x: 0, y: 0 };
  let eaten = 0;
  let stepMs = 160;
  let accumulator = 0;
  let lastTime = 0;
  let animationId = null;
  let running = false;
  let finished = false;
  let keyHandler = null;

  stage.innerHTML = `
    <div class="arcade-layout">
      <div class="arcade-canvas-wrap" data-canvas-wrap></div>
    </div>
    <div class="arcade-touch" aria-label="Controles táctiles">
      <button type="button" class="btn" data-action="left">◀</button>
      <button type="button" class="btn" data-action="up">▲</button>
      <button type="button" class="btn" data-action="down">▼</button>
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

  function resetSnake() {
    snake = [
      { x: 8, y: 7 },
      { x: 7, y: 7 },
      { x: 6, y: 7 },
    ];
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    placeFood();
  }

  function placeFood() {
    do {
      food = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) };
    } while (snake.some((segment) => segment.x === food.x && segment.y === food.y));
  }

  function setDirection(x, y) {
    // Prevent reversing onto itself.
    if (direction.x === -x && direction.y === -y) return;
    nextDirection = { x, y };
  }

  keyHandler = (event) => {
    const key = event.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowup", "arrowdown", " "].includes(key))
      event.preventDefault();
    if (key === "arrowleft" || key === "a") setDirection(-1, 0);
    else if (key === "arrowright" || key === "d") setDirection(1, 0);
    else if (key === "arrowup" || key === "w") setDirection(0, -1);
    else if (key === "arrowdown" || key === "s") setDirection(0, 1);
    else if (!event.repeat && key === "p") togglePause();
  };
  window.addEventListener("keydown", keyHandler);

  stage.querySelector('[data-action="left"]').addEventListener("click", () => setDirection(-1, 0));
  stage.querySelector('[data-action="right"]').addEventListener("click", () => setDirection(1, 0));
  stage.querySelector('[data-action="up"]').addEventListener("click", () => setDirection(0, -1));
  stage.querySelector('[data-action="down"]').addEventListener("click", () => setDirection(0, 1));
  pauseButton.addEventListener("click", togglePause);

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

  function step() {
    direction = nextDirection;
    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };

    const hitsWall = head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS;
    const hitsSelf = snake.some(
      (segment, index) => index < snake.length - 1 && segment.x === head.x && segment.y === head.y
    );
    if (hitsWall || hitsSelf) {
      gameOver();
      return;
    }

    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      eaten += 1;
      stepMs = Math.max(70, 160 - eaten * 6);
      sfx.correct();
      placeFood();
    } else {
      snake.pop();
    }
  }

  function draw() {
    context.fillStyle = "#1c1c2e";
    context.fillRect(0, 0, WIDTH, HEIGHT);

    // Checkerboard hint
    context.fillStyle = "rgba(255,255,255,0.03)";
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        if ((row + col) % 2 === 0) context.fillRect(col * CELL, row * CELL, CELL, CELL);
      }
    }

    context.fillStyle = "#ff5e5b";
    context.beginPath();
    context.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, CELL / 2 - 3, 0, Math.PI * 2);
    context.fill();

    snake.forEach((segment, index) => {
      context.fillStyle = index === 0 ? "#5cf0c1" : "#00b8a9";
      context.fillRect(segment.x * CELL + 2, segment.y * CELL + 2, CELL - 4, CELL - 4);
    });
  }

  function loop(time) {
    if (!running) return;
    const delta = time - lastTime;
    lastTime = time;
    accumulator += delta;
    if (accumulator >= stepMs) {
      accumulator = 0;
      step();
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

    const score = eaten * 10;
    const won = eaten >= 15;
    const result = finishGame(game.id, {
      score,
      won,
      timeLeftPct: won ? 1 : Math.min(1, eaten / 15),
    });

    renderResults(
      stage,
      game,
      {
        score,
        won,
        newBest: result.isBest,
        rows: [
          { label: "Comida", value: eaten },
          { label: "Longitud", value: snake.length },
          { label: "Dificultad", value: getDifficulty().label },
        ],
      },
      result.unlocked,
      { onReplay: () => navigate(`/game/${game.id}`) }
    );
  }

  resetSnake();
  draw();
  running = true;
  lastTime = performance.now();
  animationId = requestAnimationFrame(loop);

  return {
    destroy() {
      running = false;
      finished = true;
      cancelAnimationFrame(animationId);
      window.removeEventListener("keydown", keyHandler);
    },
  };
}
