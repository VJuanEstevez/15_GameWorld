import { getDifficulty } from "../features/difficulty.js";
import { finishGame } from "../features/session.js";
import { renderResults } from "../ui/results.js";
import { sfx } from "../ui/sound.js";
import { navigate } from "../core/router.js";

const SIZE = 8;
const SHIPS = [4, 3, 3, 2, 2];
const SHIP_CELLS = SHIPS.reduce((sum, size) => sum + size, 0);

export function mountBattleship(stage, game) {
  let playerBoard;
  let enemyBoard;
  let playerShots;
  let enemyShots;
  let playerHits = 0;
  let enemyHits = 0;
  let playerTurn = true;
  let finished = false;

  stage.innerHTML = "";

  const panel = document.createElement("div");
  panel.className = "battleship";
  panel.innerHTML = `
    <div class="memory-toolbar">
      <h2>Hundir la flota</h2>
      <p class="memory-toolbar__stat" data-stat="turn">Tu turno: dispara</p>
      <p class="memory-toolbar__stat" data-stat="hits">Impactos: 0/${SHIP_CELLS}</p>
    </div>
    <div class="battleship__boards">
      <section class="battleship__board" aria-labelledby="own-title">
        <h3 id="own-title">Tu flota</h3>
        <div class="battleship__grid" data-own role="grid" aria-label="Tu flota"></div>
      </section>
      <section class="battleship__board" aria-labelledby="enemy-title">
        <h3 id="enemy-title">Flota enemiga</h3>
        <div class="battleship__grid" data-enemy role="grid" aria-label="Flota enemiga"></div>
      </section>
    </div>
    <p class="battleship__status" data-status aria-live="polite"></p>`;
  stage.append(panel);

  const ownGrid = panel.querySelector("[data-own]");
  const enemyGrid = panel.querySelector("[data-enemy]");
  const turnEl = panel.querySelector('[data-stat="turn"]');
  const hitsEl = panel.querySelector('[data-stat="hits"]');
  const statusEl = panel.querySelector("[data-status]");

  newGame();

  function newGame() {
    playerBoard = placeShips();
    enemyBoard = placeShips();
    playerShots = emptyGrid();
    enemyShots = emptyGrid();
    playerHits = 0;
    enemyHits = 0;
    playerTurn = true;
    finished = false;
    renderBoards();
    updateStatus();
    statusEl.textContent = "";
  }

  function emptyGrid() {
    return Array.from({ length: SIZE }, () => Array(SIZE).fill(false));
  }

  function placeShips() {
    const board = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
    SHIPS.forEach((size, shipId) => {
      let placed = false;
      while (!placed) {
        const horizontal = Math.random() < 0.5;
        const row = Math.floor(Math.random() * (SIZE - (horizontal ? 1 : size)));
        const col = Math.floor(Math.random() * (SIZE - (horizontal ? size : 1)));
        const coords = [];
        for (let i = 0; i < size; i++)
          coords.push([row + (horizontal ? 0 : i), col + (horizontal ? i : 0)]);
        if (coords.some(([r, c]) => board[r][c] !== null)) continue;
        coords.forEach(([r, c]) => (board[r][c] = shipId));
        placed = true;
      }
    });
    return board;
  }

  function renderBoards() {
    ownGrid.innerHTML = "";
    enemyGrid.innerHTML = "";
    for (let row = 0; row < SIZE; row++) {
      for (let col = 0; col < SIZE; col++) {
        const own = document.createElement("span");
        own.className = "battleship__cell";
        own.setAttribute("role", "gridcell");
        if (playerBoard[row][col] !== null) own.classList.add("battleship__cell--ship");
        if (enemyShots[row][col]) own.classList.add("battleship__cell--shot");
        own.setAttribute("aria-label", `Tu casilla fila ${row + 1}, columna ${col + 1}`);
        ownGrid.append(own);

        const enemy = document.createElement("button");
        enemy.type = "button";
        enemy.className = "battleship__cell battleship__cell--target";
        enemy.setAttribute("role", "gridcell");
        enemy.dataset.row = String(row);
        enemy.dataset.col = String(col);
        enemy.setAttribute("aria-label", `Disparar fila ${row + 1}, columna ${col + 1}`);
        enemy.addEventListener("click", () => playerShoot(row, col));
        enemyGrid.append(enemy);
      }
    }
    refreshShots();
  }

  function refreshShots() {
    const ownCells = ownGrid.children;
    const enemyCells = enemyGrid.children;
    for (let row = 0; row < SIZE; row++) {
      for (let col = 0; col < SIZE; col++) {
        const index = row * SIZE + col;
        const own = ownCells[index];
        own.classList.toggle(
          "battleship__cell--hit",
          enemyShots[row][col] && playerBoard[row][col] !== null
        );
        own.classList.toggle(
          "battleship__cell--miss",
          enemyShots[row][col] && playerBoard[row][col] === null
        );

        const enemy = enemyCells[index];
        if (playerShots[row][col]) {
          enemy.disabled = true;
          enemy.classList.add(
            enemyBoard[row][col] !== null ? "battleship__cell--hit" : "battleship__cell--miss"
          );
        }
      }
    }
  }

  function playerShoot(row, col) {
    if (finished || !playerTurn || playerShots[row][col]) return;
    playerShots[row][col] = true;
    if (enemyBoard[row][col] !== null) {
      playerHits += 1;
      sfx.correct();
    } else {
      sfx.wrong();
    }
    refreshShots();
    updateStatus();

    if (playerHits === SHIP_CELLS) {
      end(true);
      return;
    }

    playerTurn = false;
    updateStatus();
    setTimeout(cpuTurn, 450);
  }

  function cpuTurn() {
    if (finished) return;
    let row;
    let col;
    do {
      row = Math.floor(Math.random() * SIZE);
      col = Math.floor(Math.random() * SIZE);
    } while (enemyShots[row][col]);

    enemyShots[row][col] = true;
    if (playerBoard[row][col] !== null) enemyHits += 1;
    refreshShots();

    if (enemyHits === SHIP_CELLS) {
      end(false);
      return;
    }
    playerTurn = true;
    updateStatus();
  }

  function updateStatus() {
    turnEl.textContent = playerTurn ? "Tu turno: dispara" : "Turno del rival…";
    hitsEl.textContent = `Impactos: ${playerHits}/${SHIP_CELLS}`;
  }

  function end(won) {
    if (finished) return;
    finished = true;
    const score = won ? 500 + (SHIP_CELLS - enemyHits) * 100 : playerHits * 20;
    statusEl.textContent = won
      ? "🎉 ¡Has hundido la flota enemiga!"
      : "💥 Tu flota ha sido hundida.";

    const result = finishGame(game.id, {
      score,
      won,
      timeLeftPct: won ? (SHIP_CELLS - enemyHits) / SHIP_CELLS : 0,
    });

    renderResults(
      stage,
      game,
      {
        score,
        won,
        newBest: result.isBest,
        rows: [
          { label: "Impactos", value: `${playerHits}/${SHIP_CELLS}` },
          { label: "Dificultad", value: getDifficulty().label },
        ],
      },
      result.unlocked,
      { onReplay: () => navigate(`/game/${game.id}`) }
    );
  }

  return { destroy() {} };
}
