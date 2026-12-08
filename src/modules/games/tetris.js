import { getDifficulty, getDifficultyKey } from "../features/difficulty.js";
import { finishGame } from "../features/session.js";
import { renderResults } from "../ui/results.js";
import { sfx } from "../ui/sound.js";
import { navigate } from "../core/router.js";

const COLS = 10;
const ROWS = 20;
const CELL = 24;

const PIECES = {
  I: { color: "#4cb9ff", blocks: [[1, 1, 1, 1]] },
  O: {
    color: "#ffb400",
    blocks: [
      [1, 1],
      [1, 1],
    ],
  },
  T: {
    color: "#6c5ce7",
    blocks: [
      [1, 1, 1],
      [0, 1, 0],
    ],
  },
  S: {
    color: "#5cb85c",
    blocks: [
      [0, 1, 1],
      [1, 1, 0],
    ],
  },
  Z: {
    color: "#ff5e5b",
    blocks: [
      [1, 1, 0],
      [0, 1, 1],
    ],
  },
  J: {
    color: "#2f9ee4",
    blocks: [
      [1, 0, 0],
      [1, 1, 1],
    ],
  },
  L: {
    color: "#e84a8a",
    blocks: [
      [0, 0, 1],
      [1, 1, 1],
    ],
  },
};

const START_SPEED = { easy: 900, normal: 700, hard: 500 };

export function mountTetris(stage, game) {
  const startSpeed = START_SPEED[getDifficultyKey()];

  const board = Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => null));
  const canvas = document.createElement("canvas");
  canvas.width = COLS * CELL;
  canvas.height = ROWS * CELL;
  canvas.className = "arcade-canvas";
  canvas.style.setProperty("--canvas-ratio", String(canvas.width / canvas.height));
  const context = canvas.getContext("2d");

  let piece = null;
  let nextPieceKey = randomPieceKey();
  let score = 0;
  let lines = 0;
  let phase = 1;
  let rowsThisPhase = 0;
  let rowsTarget = rowsForPhase(phase);
  let speed = speedForPhase(phase);
  let dropTimer = 0;
  let lastTime = 0;
  let animationId = null;
  let running = false;
  let finished = false;
  let keyHandler = null;

  stage.innerHTML = `
    <header class="home__header">
      <h1>Tetris</h1>
    </header>
    <div class="tetris-status" aria-live="polite">
      <p class="tetris-status__item" data-stat="phase">Fase 1</p>
      <p class="tetris-status__item" data-stat="rows">Filas: 0/${rowsTarget}</p>
      <p class="tetris-status__item" data-stat="speed">Velocidad: normal</p>
    </div>
    <div class="arcade-layout">
      <div class="arcade-canvas-wrap" data-canvas-wrap></div>
    </div>
    <div class="arcade-touch" aria-label="Controles táctiles">
      <button type="button" class="btn" data-action="left">◀</button>
      <button type="button" class="btn" data-action="rotate">↻</button>
      <button type="button" class="btn" data-action="right">▶</button>
      <button type="button" class="btn btn--success" data-action="drop">⬇</button>
      <button type="button" class="btn btn--secondary" data-action="pause">Pausa</button>
    </div>`;

  const canvasWrap = stage.querySelector("[data-canvas-wrap]");
  canvasWrap.append(canvas);
  const pauseOverlay = document.createElement("div");
  pauseOverlay.className = "arcade-pause-overlay";
  pauseOverlay.setAttribute("aria-hidden", "true");
  pauseOverlay.innerHTML = "<span>⏸️ Pausa</span>";
  pauseOverlay.hidden = true;
  canvasWrap.append(pauseOverlay);
  const pauseButton = stage.querySelector('[data-action="pause"]');
  const status = {
    phase: stage.querySelector('[data-stat="phase"]'),
    rows: stage.querySelector('[data-stat="rows"]'),
    speed: stage.querySelector('[data-stat="speed"]'),
  };

  function rowsForPhase(value) {
    return 5 + (value - 1) * 3;
  }

  function speedForPhase(value) {
    return Math.max(120, startSpeed - (value - 1) * 90);
  }

  function updateStatus() {
    status.phase.textContent = `Fase ${phase}`;
    status.rows.textContent = `Filas: ${rowsThisPhase}/${rowsTarget}`;
    const speedLabel = speed >= 600 ? "normal" : speed >= 350 ? "rápida" : "muy rápida";
    status.speed.textContent = `Velocidad: ${speedLabel}`;
  }

  keyHandler = (event) => {
    if (!running) return;
    const key = event.key;
    if (key === "ArrowLeft") {
      movePiece(-1);
      event.preventDefault();
    } else if (key === "ArrowRight") {
      movePiece(1);
      event.preventDefault();
    } else if (key === "ArrowDown") {
      softDrop();
      event.preventDefault();
    } else if (key === "ArrowUp" || key.toLowerCase() === "x") {
      rotatePiece();
      event.preventDefault();
    } else if (key === " ") {
      hardDrop();
      event.preventDefault();
    } else if (key.toLowerCase() === "p") {
      togglePause();
    }
  };
  window.addEventListener("keydown", keyHandler);

  stage
    .querySelector('[data-action="left"]')
    .addEventListener("click", () => running && movePiece(-1));
  stage
    .querySelector('[data-action="right"]')
    .addEventListener("click", () => running && movePiece(1));
  stage
    .querySelector('[data-action="rotate"]')
    .addEventListener("click", () => running && rotatePiece());
  stage
    .querySelector('[data-action="drop"]')
    .addEventListener("click", () => running && hardDrop());
  pauseButton.addEventListener("click", togglePause);

  function randomPieceKey() {
    const keys = Object.keys(PIECES);
    return keys[Math.floor(Math.random() * keys.length)];
  }

  function spawn() {
    const key = nextPieceKey;
    nextPieceKey = randomPieceKey();
    const shape = PIECES[key].blocks.map((row) => [...row]);
    piece = {
      key,
      color: PIECES[key].color,
      blocks: shape,
      row: 0,
      col: Math.floor((COLS - shape[0].length) / 2),
    };
    if (collides(piece.row, piece.col, piece.blocks)) {
      gameOver();
    }
  }

  function collides(row, col, blocks) {
    for (let r = 0; r < blocks.length; r++) {
      for (let c = 0; c < blocks[r].length; c++) {
        if (!blocks[r][c]) continue;
        const boardRow = row + r;
        const boardCol = col + c;
        if (boardCol < 0 || boardCol >= COLS || boardRow >= ROWS) return true;
        if (boardRow >= 0 && board[boardRow][boardCol]) return true;
      }
    }
    return false;
  }

  function movePiece(direction) {
    if (!collides(piece.row, piece.col + direction, piece.blocks)) {
      piece.col += direction;
      sfx.flip();
      draw();
    }
  }

  function rotatePiece() {
    const rotated = piece.blocks[0].map((_, i) => piece.blocks.map((row) => row[i]).reverse());
    if (!collides(piece.row, piece.col, rotated)) {
      piece.blocks = rotated;
      sfx.flip();
      draw();
    }
  }

  function softDrop() {
    if (!collides(piece.row + 1, piece.col, piece.blocks)) {
      piece.row += 1;
      draw();
    } else {
      lockPiece();
    }
  }

  function hardDrop() {
    while (!collides(piece.row + 1, piece.col, piece.blocks)) piece.row += 1;
    lockPiece();
  }

  function lockPiece() {
    piece.blocks.forEach((rowBlocks, r) => {
      rowBlocks.forEach((filled, c) => {
        if (filled && piece.row + r >= 0) board[piece.row + r][piece.col + c] = piece.color;
      });
    });
    clearLines();
    spawn();
    draw();
  }

  function clearLines() {
    const clearedRows = [];
    for (let row = ROWS - 1; row >= 0; row--) {
      if (board[row].every((cellColor) => cellColor)) clearedRows.push(row);
    }
    if (clearedRows.length === 0) return;

    for (const row of clearedRows) {
      board.splice(row, 1);
      board.unshift(Array.from({ length: COLS }, () => null));
    }
    lines += clearedRows.length;
    score += clearedRows.length * 100 * phase;
    rowsThisPhase += clearedRows.length;
    if (rowsThisPhase >= rowsTarget) {
      // Phase complete: faster falling speed and a bigger rows goal.
      phase += 1;
      rowsThisPhase = 0;
      rowsTarget = rowsForPhase(phase);
      speed = speedForPhase(phase);
      sfx.badge();
    } else {
      sfx.correct();
    }
    updateStatus();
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

  function loop(time) {
    if (!running) return;
    const delta = time - lastTime;
    lastTime = time;
    dropTimer += delta;
    if (dropTimer >= speed) {
      dropTimer = 0;
      if (!collides(piece.row + 1, piece.col, piece.blocks)) piece.row += 1;
      else lockPiece();
    }
    draw();
    animationId = requestAnimationFrame(loop);
  }

  function draw() {
    context.clearRect(0, 0, canvas.width, canvas.height);
    // Board
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        if (board[row][col]) drawCell(col, row, board[row][col]);
      }
    }
    // Current piece
    if (piece) {
      piece.blocks.forEach((rowBlocks, r) => {
        rowBlocks.forEach((filled, c) => {
          if (filled && piece.row + r >= 0) drawCell(piece.col + c, piece.row + r, piece.color);
        });
      });
    }
  }

  function drawCell(col, row, color) {
    context.fillStyle = color;
    context.fillRect(col * CELL + 1, row * CELL + 1, CELL - 2, CELL - 2);
    context.fillStyle = "rgba(255,255,255,0.25)";
    context.fillRect(col * CELL + 1, row * CELL + 1, CELL - 2, 4);
  }

  function gameOver() {
    finished = true;
    running = false;
    cancelAnimationFrame(animationId);
    sfx.lose();

    const won = score >= 500;
    const result = finishGame(game.id, {
      score,
      won,
      timeLeftPct: won ? Math.min(1, phase / 5) : 0,
    });

    renderResults(
      stage,
      game,
      {
        score,
        won,
        newBest: result.isBest,
        rows: [
          { label: "Líneas", value: lines },
          { label: "Fase alcanzada", value: phase },
          { label: "Dificultad", value: getDifficulty().label },
        ],
      },
      result.unlocked,
      { onReplay: () => navigate(`/game/${game.id}`) }
    );
  }

  updateStatus();
  spawn();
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
