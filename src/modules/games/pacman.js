import { getDifficulty } from "../features/difficulty.js";
import { finishGame } from "../features/session.js";
import { renderResults } from "../ui/results.js";
import { sfx } from "../ui/sound.js";
import { navigate } from "../core/router.js";
import { shuffle } from "../core/utils.js";

const COLS = 19;
const ROWS = 13;
const CELL = 24;
const STEP_MS = 150;
const LIVES_START = 3;

const DIRS = {
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
};

/** DFS maze: guarantees a connected board, all floor cells reachable. */
function buildMaze() {
  const grid = Array.from({ length: ROWS }, () => Array(COLS).fill("#"));
  const stack = [[1, 1]];
  grid[1][1] = ".";
  while (stack.length > 0) {
    const [row, col] = stack[stack.length - 1];
    let moved = false;
    for (const [dr, dc] of shuffle([
      [0, 2],
      [0, -2],
      [2, 0],
      [-2, 0],
    ])) {
      const nr = row + dr;
      const nc = col + dc;
      if (nr > 0 && nr < ROWS - 1 && nc > 0 && nc < COLS - 1 && grid[nr][nc] === "#") {
        grid[row + dr / 2][col + dc / 2] = ".";
        grid[nr][nc] = ".";
        stack.push([nr, nc]);
        moved = true;
        break;
      }
    }
    if (!moved) stack.pop();
  }
  return grid;
}

export function mountPacman(stage, game) {
  const maze = buildMaze();
  const pellets = new Set();
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      if (maze[row][col] === ".") pellets.add(`${row},${col}`);
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = COLS * CELL;
  canvas.height = ROWS * CELL;
  canvas.className = "arcade-canvas arcade-canvas--dark";
  canvas.style.setProperty("--canvas-ratio", String(COLS / ROWS));
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "Partida de Pac-Man en curso");
  const context = canvas.getContext("2d");

  let player = { row: 1, col: 1 };
  let queued = DIRS.right;
  let direction = DIRS.right;
  let ghosts = [];
  let lives = LIVES_START;
  let score = 0;
  let stepTimer = 0;
  let lastTime = 0;
  let animationId = null;
  let running = false;
  let finished = false;
  let keyHandler = null;

  stage.innerHTML = `
    <div class="memory-toolbar">
      <h2>Pac-Man</h2>
      <p class="memory-toolbar__stat" data-stat="lives"></p>
      <p class="memory-toolbar__stat" data-stat="score"></p>
      <p class="memory-toolbar__stat" data-stat="left"></p>
    </div>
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
  const livesEl = stage.querySelector('[data-stat="lives"]');
  const scoreEl = stage.querySelector('[data-stat="score"]');
  const leftEl = stage.querySelector('[data-stat="left"]');

  function resetPositions() {
    player = { row: 1, col: 1 };
    direction = DIRS.right;
    queued = DIRS.right;
    ghosts = [
      { row: ROWS - 2, col: COLS - 2, color: "#ff5e5b" },
      { row: ROWS - 2, col: 1, color: "#e84a8a" },
    ];
  }

  function isFloor(row, col) {
    return maze[row]?.[col] !== undefined && maze[row][col] !== "#";
  }

  function updateHud() {
    livesEl.textContent = `Vidas: ${"❤️".repeat(Math.max(0, lives))}`;
    scoreEl.textContent = `Puntos: ${score}`;
    leftEl.textContent = `Comida restante: ${pellets.size}`;
  }

  keyHandler = (event) => {
    const key = event.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowup", "arrowdown", " "].includes(key))
      event.preventDefault();
    if (key === "arrowleft" || key === "a") queued = DIRS.left;
    else if (key === "arrowright" || key === "d") queued = DIRS.right;
    else if (key === "arrowup" || key === "w") queued = DIRS.up;
    else if (key === "arrowdown" || key === "s") queued = DIRS.down;
    else if (!event.repeat && key === "p") togglePause();
  };
  window.addEventListener("keydown", keyHandler);

  for (const [action, dir] of Object.entries(DIRS)) {
    stage
      .querySelector(`[data-action="${action}"]`)
      .addEventListener("click", () => (queued = dir));
  }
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
    // Player: apply the queued direction when possible.
    if (isFloor(player.row + queued.y, player.col + queued.x)) direction = queued;
    if (isFloor(player.row + direction.y, player.col + direction.x)) {
      player.row += direction.y;
      player.col += direction.x;
    }

    const key = `${player.row},${player.col}`;
    if (pellets.delete(key)) {
      score += 10;
      sfx.flip();
      if (pellets.size === 0) {
        end(true);
        return;
      }
    }

    for (const ghost of ghosts) {
      const options = Object.values(DIRS).filter((dir) =>
        isFloor(ghost.row + dir.y, ghost.col + dir.x)
      );
      if (options.length === 0) continue;
      const towards = options.filter(
        (dir) =>
          Math.abs(ghost.row + dir.y - player.row) + Math.abs(ghost.col + dir.x - player.col) <
          Math.abs(ghost.row - player.row) + Math.abs(ghost.col - player.col)
      );
      const choice =
        Math.random() < 0.75 && towards.length > 0
          ? towards[0]
          : options[Math.floor(Math.random() * options.length)];
      ghost.row += choice.y;
      ghost.col += choice.x;
    }

    if (ghosts.some((ghost) => ghost.row === player.row && ghost.col === player.col)) {
      lives -= 1;
      sfx.wrong();
      if (lives <= 0) {
        end(false);
        return;
      }
      resetPositions();
    }

    updateHud();
    draw();
  }

  function draw() {
    context.fillStyle = "#1c1c2e";
    context.fillRect(0, 0, canvas.width, canvas.height);

    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        if (maze[row][col] === "#") {
          context.fillStyle = "#3d3a6b";
          context.fillRect(col * CELL + 1, row * CELL + 1, CELL - 2, CELL - 2);
        }
      }
    }

    context.fillStyle = "#ffd166";
    for (const key of pellets) {
      const [row, col] = key.split(",").map(Number);
      context.beginPath();
      context.arc(col * CELL + CELL / 2, row * CELL + CELL / 2, 2.5, 0, Math.PI * 2);
      context.fill();
    }

    // Player
    context.fillStyle = "#ffd400";
    context.beginPath();
    context.arc(
      player.col * CELL + CELL / 2,
      player.row * CELL + CELL / 2,
      CELL / 2 - 3,
      0.2 * Math.PI,
      1.8 * Math.PI
    );
    context.lineTo(player.col * CELL + CELL / 2, player.row * CELL + CELL / 2);
    context.fill();

    for (const ghost of ghosts) {
      context.fillStyle = ghost.color;
      context.beginPath();
      context.arc(
        ghost.col * CELL + CELL / 2,
        ghost.row * CELL + CELL / 2,
        CELL / 2 - 3,
        Math.PI,
        0
      );
      context.lineTo(ghost.col * CELL + CELL - 3, ghost.row * CELL + CELL - 3);
      context.lineTo(ghost.col * CELL + 3, ghost.row * CELL + CELL - 3);
      context.fill();
      context.fillStyle = "#fff";
      context.fillRect(ghost.col * CELL + 7, ghost.row * CELL + 7, 3, 3);
      context.fillRect(ghost.col * CELL + 14, ghost.row * CELL + 7, 3, 3);
    }
  }

  function loop(time) {
    if (!running) return;
    const delta = time - lastTime;
    lastTime = time;
    stepTimer += delta;
    if (stepTimer >= STEP_MS) {
      stepTimer = 0;
      step();
    }
    if (running && !finished) animationId = requestAnimationFrame(loop);
  }

  function end(won) {
    if (finished) return;
    finished = true;
    running = false;
    cancelAnimationFrame(animationId);
    if (won) sfx.win();
    else sfx.lose();

    const result = finishGame(game.id, {
      score,
      won,
      timeLeftPct: won ? 1 : 0,
    });

    renderResults(
      stage,
      game,
      {
        score,
        won,
        newBest: result.isBest,
        rows: [
          { label: "Comida restante", value: pellets.size },
          { label: "Vidas restantes", value: Math.max(0, lives) },
          { label: "Dificultad", value: getDifficulty().label },
        ],
      },
      result.unlocked,
      { onReplay: () => navigate(`/game/${game.id}`) }
    );
  }

  resetPositions();
  updateHud();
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
