import { getDifficulty } from "../features/difficulty.js";
import { finishGame } from "../features/session.js";
import { renderResults } from "../ui/results.js";
import { sfx } from "../ui/sound.js";
import { navigate } from "../core/router.js";

const SIZE = 9;
const MINES_BY_DIFFICULTY = { easy: 8, normal: 10, hard: 12, expert: 14, master: 16 };

export function mountMinesweeper(stage, game) {
  const mineCount = Math.min(MINES_BY_DIFFICULTY[getDifficulty().key] ?? 10, SIZE * SIZE - 9);
  let cells = [];
  let minesPlaced = false;
  let flags = 0;
  let revealedCount = 0;
  let moves = 0;
  let finished = false;
  let flagMode = false;

  stage.innerHTML = "";

  const board = document.createElement("div");
  board.className = "minesweeper";
  board.innerHTML = `
    <div class="memory-toolbar">
      <h2>Buscaminas</h2>
      <p class="memory-toolbar__stat" data-stat="mines">Minas: ${mineCount}</p>
      <p class="memory-toolbar__stat" data-stat="flags">Banderas: 0</p>
      <button type="button" class="btn btn--small btn--secondary" data-flag-mode aria-pressed="false">🚩 Modo bandera</button>
    </div>
    <div class="minesweeper__grid" data-grid role="grid" aria-label="Tablero de buscaminas"></div>
    <p class="minesweeper__status" data-status aria-live="polite">Haz clic en una casilla para empezar.</p>`;
  stage.append(board);

  const gridEl = board.querySelector("[data-grid]");
  const statusEl = board.querySelector("[data-status]");
  const flagsEl = board.querySelector('[data-stat="flags"]');
  const flagButton = board.querySelector("[data-flag-mode]");

  flagButton.addEventListener("click", () => {
    flagMode = !flagMode;
    flagButton.setAttribute("aria-pressed", String(flagMode));
    flagButton.classList.toggle("btn--secondary", !flagMode);
  });

  buildGrid();

  function buildGrid() {
    cells = [];
    gridEl.innerHTML = "";
    revealedCount = 0;
    flags = 0;
    moves = 0;
    minesPlaced = false;
    finished = false;
    updateStatus();

    for (let row = 0; row < SIZE; row++) {
      for (let col = 0; col < SIZE; col++) {
        const cell = {
          row,
          col,
          mine: false,
          revealed: false,
          flagged: false,
          adjacent: 0,
          el: null,
        };
        const button = document.createElement("button");
        button.type = "button";
        button.className = "minesweeper__cell";
        button.setAttribute("role", "gridcell");
        button.setAttribute("aria-label", `Fila ${row + 1}, columna ${col + 1}, oculta`);
        button.addEventListener("click", () => (flagMode ? toggleFlag(cell) : reveal(cell)));
        button.addEventListener("contextmenu", (event) => {
          event.preventDefault();
          toggleFlag(cell);
        });
        cell.el = button;
        cells.push(cell);
        gridEl.append(button);
      }
    }
  }

  function neighbors(cell) {
    const list = [];
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const row = cell.row + dr;
        const col = cell.col + dc;
        if (row >= 0 && row < SIZE && col >= 0 && col < SIZE) list.push(cells[row * SIZE + col]);
      }
    }
    return list;
  }

  function placeMines(safeCell) {
    const safe = new Set([safeCell, ...neighbors(safeCell)]);
    const candidates = cells.filter((cell) => !safe.has(cell));
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }
    candidates.slice(0, mineCount).forEach((cell) => (cell.mine = true));
    for (const cell of cells) {
      cell.adjacent = neighbors(cell).filter((other) => other.mine).length;
    }
    minesPlaced = true;
  }

  function reveal(cell) {
    if (finished || cell.revealed || cell.flagged) return;
    if (!minesPlaced) placeMines(cell);

    moves += 1;
    if (cell.mine) {
      cell.revealed = true;
      cell.el.classList.add("minesweeper__cell--mine");
      cell.el.textContent = "💥";
      lose();
      return;
    }

    floodReveal(cell);
    sfx.flip();
    checkWin();
  }

  function floodReveal(cell) {
    if (cell.revealed || cell.flagged) return;
    cell.revealed = true;
    revealedCount += 1;
    cell.el.classList.add("minesweeper__cell--revealed");
    cell.el.disabled = true;
    cell.el.setAttribute(
      "aria-label",
      `Fila ${cell.row + 1}, columna ${cell.col + 1}, ${cell.adjacent || "vacía"}`
    );
    if (cell.adjacent > 0) {
      cell.el.textContent = String(cell.adjacent);
      cell.el.dataset.count = String(cell.adjacent);
      return;
    }
    cell.el.textContent = "";
    neighbors(cell).forEach(floodReveal);
  }

  function toggleFlag(cell) {
    if (finished || cell.revealed) return;
    cell.flagged = !cell.flagged;
    flags += cell.flagged ? 1 : -1;
    cell.el.classList.toggle("minesweeper__cell--flagged", cell.flagged);
    cell.el.textContent = cell.flagged ? "🚩" : "";
    updateStatus();
    sfx.flip();
  }

  function updateStatus() {
    flagsEl.textContent = `Banderas: ${flags}`;
    board.querySelector('[data-stat="mines"]').textContent = `Minas: ${mineCount}`;
  }

  function checkWin() {
    if (revealedCount === SIZE * SIZE - mineCount) end(true);
  }

  function lose() {
    finished = true;
    cells
      .filter((cell) => cell.mine)
      .forEach((cell) => {
        if (!cell.flagged) {
          cell.el.classList.add("minesweeper__cell--mine");
          cell.el.textContent = "💣";
        }
      });
    sfx.wrong();
    statusEl.textContent = "💥 ¡Has pisado una mina!";
    setTimeout(() => end(false), 1200);
  }

  function end(won) {
    finished = true;
    const score = won ? Math.max(100, 1000 - moves * 10) : 0;
    statusEl.textContent = won ? "🎉 ¡Campo despejado!" : "💥 ¡Boom!";

    const result = finishGame(game.id, {
      score,
      won,
      timeLeftPct: won ? Math.min(1, (SIZE * SIZE - moves) / (SIZE * SIZE)) : 0,
    });

    renderResults(
      stage,
      game,
      {
        score,
        won,
        newBest: result.isBest,
        rows: [
          { label: "Casillas abiertas", value: revealedCount },
          { label: "Movimientos", value: moves },
          { label: "Dificultad", value: getDifficulty().label },
        ],
      },
      result.unlocked,
      { onReplay: () => navigate(`/game/${game.id}`) }
    );
  }

  return { destroy() {} };
}
