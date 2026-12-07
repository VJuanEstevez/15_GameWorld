import { getDifficulty, getDifficultyKey } from '../features/difficulty.js';
import { finishGame } from '../features/session.js';
import { renderResults } from '../ui/results.js';
import { sfx } from '../ui/sound.js';
import { navigate } from '../core/router.js';

const COLS = 10;
const ROWS = 20;
const CELL = 24;

const PIECES = {
  I: { color: '#4cb9ff', blocks: [[1, 1, 1, 1]] },
  O: { color: '#ffb400', blocks: [[1, 1], [1, 1]] },
  T: { color: '#6c5ce7', blocks: [[1, 1, 1], [0, 1, 0]] },
  S: { color: '#5cb85c', blocks: [[0, 1, 1], [1, 1, 0]] },
  Z: { color: '#ff5e5b', blocks: [[1, 1, 0], [0, 1, 1]] },
  J: { color: '#2f9ee4', blocks: [[1, 0, 0], [1, 1, 1]] },
  L: { color: '#e84a8a', blocks: [[0, 0, 1], [1, 1, 1]] },
};

const START_SPEED = { easy: 900, normal: 700, hard: 500 };

export function mountTetris(stage, game) {
  const startSpeed = START_SPEED[getDifficultyKey()];

  const board = Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => null));
  const canvas = document.createElement('canvas');
  canvas.width = COLS * CELL;
  canvas.height = ROWS * CELL;
  canvas.className = 'arcade-canvas';
  canvas.style.setProperty('--canvas-ratio', String(canvas.width / canvas.height));
  const context = canvas.getContext('2d');

  let piece = null;
  let nextPieceKey = randomPieceKey();
  let score = 0;
  let lines = 0;
  let level = 1;
  let speed = startSpeed;
  let dropTimer = 0;
  let lastTime = 0;
  let animationId = null;
  let running = false;
  let finished = false;
  let keyHandler = null;

  stage.innerHTML = `
    <div class="arcade-layout">
      <div class="arcade-canvas-wrap" data-canvas-wrap></div>
      <aside class="arcade-sidebar">
        <p class="memory-toolbar__stat" data-stat="score">⭐ 0</p>
        <p class="memory-toolbar__stat" data-stat="lines">🧱 Líneas: 0</p>
        <p class="memory-toolbar__stat" data-stat="level">🚀 Nivel: 1</p>
        <p class="memory-toolbar__stat" data-stat="next">➡️ Siguiente: ${nextPieceKey}</p>
        <p class="memory-toolbar__stat" data-stat="speed">⚡ Velocidad</p>
        <section class="arcade-controls">
          <h2 class="arcade-controls__title">Controles</h2>
          <ul class="arcade-controls__list">
            <li><span class="arcade-controls__keys"><kbd>←</kbd><kbd>→</kbd></span>Mover</li>
            <li><span class="arcade-controls__keys"><kbd>↑</kbd><kbd>X</kbd></span>Rotar</li>
            <li><span class="arcade-controls__keys"><kbd>↓</kbd></span>Bajar</li>
            <li><span class="arcade-controls__keys"><kbd>Espacio</kbd></span>Caída rápida</li>
            <li><span class="arcade-controls__keys"><kbd>⏸️</kbd></span>Pausa</li>
          </ul>
        </section>
        <button type="button" class="btn btn--small btn--ghost" data-action="pause">⏸️ Pausa</button>
        <a class="btn btn--small btn--ghost" href="#/">🏠 Salir</a>
      </aside>
    </div>
    <div class="arcade-touch" aria-label="Controles táctiles">
      <button type="button" class="btn" data-action="left">◀</button>
      <button type="button" class="btn" data-action="rotate">🔄</button>
      <button type="button" class="btn" data-action="right">▶</button>
      <button type="button" class="btn btn--success" data-action="drop">⬇️</button>
    </div>`;

  stage.querySelector('[data-canvas-wrap]').append(canvas);
  const stats = {
    score: stage.querySelector('[data-stat="score"]'),
    lines: stage.querySelector('[data-stat="lines"]'),
    level: stage.querySelector('[data-stat="level"]'),
    next: stage.querySelector('[data-stat="next"]'),
    speed: stage.querySelector('[data-stat="speed"]'),
  };
  const pauseButton = stage.querySelector('[data-action="pause"]');

  keyHandler = (event) => {
    if (!running) return;
    const key = event.key;
    if (key === 'ArrowLeft') { movePiece(-1); event.preventDefault(); }
    else if (key === 'ArrowRight') { movePiece(1); event.preventDefault(); }
    else if (key === 'ArrowDown') { softDrop(); event.preventDefault(); }
    else if (key === 'ArrowUp' || key.toLowerCase() === 'x') { rotatePiece(); event.preventDefault(); }
    else if (key === ' ') { hardDrop(); event.preventDefault(); }
    else if (key.toLowerCase() === 'p') { togglePause(); }
  };
  window.addEventListener('keydown', keyHandler);

  stage.querySelector('[data-action="left"]').addEventListener('click', () => running && movePiece(-1));
  stage.querySelector('[data-action="right"]').addEventListener('click', () => running && movePiece(1));
  stage.querySelector('[data-action="rotate"]').addEventListener('click', () => running && rotatePiece());
  stage.querySelector('[data-action="drop"]').addEventListener('click', () => running && hardDrop());
  pauseButton.addEventListener('click', togglePause);

  function randomPieceKey() {
    const keys = Object.keys(PIECES);
    return keys[Math.floor(Math.random() * keys.length)];
  }

  function spawn() {
    const key = nextPieceKey;
    nextPieceKey = randomPieceKey();
    stats.next.textContent = `➡️ Siguiente: ${nextPieceKey}`;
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
    score += clearedRows.length * 100 * level;
    const newLevel = Math.floor(lines / 5) + 1;
    if (newLevel > level) {
      level = newLevel;
      speed = Math.max(120, startSpeed - (level - 1) * 70);
      sfx.badge();
    } else {
      sfx.correct();
    }
    updateStats();
  }

  function updateStats() {
    stats.score.textContent = `⭐ ${score.toLocaleString('es-ES')}`;
    stats.lines.textContent = `🧱 Líneas: ${lines}`;
    stats.level.textContent = `🚀 Nivel: ${level}`;
    stats.speed.textContent = `⚡ Velocidad: ${level > 1 ? '↑' : '—'}`;
  }

  function togglePause() {
    if (finished) return;
    running = !running;
    pauseButton.textContent = running ? '⏸️ Pausa' : '▶️ Reanudar';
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
    context.fillStyle = 'rgba(255,255,255,0.25)';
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
      timeLeftPct: won ? Math.min(1, level / 5) : 0,
    });

    renderResults(stage, game, {
      score,
      won,
      newBest: result.isBest,
      rows: [
        { label: 'Líneas', value: lines },
        { label: 'Nivel alcanzado', value: level },
        { label: 'Dificultad', value: getDifficulty().label },
      ],
    }, result.unlocked, { onReplay: () => navigate(`/game/${game.id}`) });
  }

  updateStats();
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
      window.removeEventListener('keydown', keyHandler);
    },
  };
}
