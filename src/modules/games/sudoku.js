import { getDifficulty, getDifficultyKey } from "../features/difficulty.js";
import { finishGame } from "../features/session.js";
import { createCountdown } from "../ui/countdown.js";
import { renderResults } from "../ui/results.js";
import { sfx } from "../ui/sound.js";
import { navigate } from "../core/router.js";

const CONFIG = {
  easy: { holes: 40, time: 900 },
  normal: { holes: 50, time: 600 },
  hard: { holes: 56, time: 420 },
};

export function mountSudoku(stage, game) {
  const { holes, time } = CONFIG[getDifficultyKey()];
  const solution = generateSolution();
  const puzzle = makePuzzle(solution, holes);

  let selected = null;
  let countdown = null;
  let finished = false;
  const cellButtons = [];

  stage.innerHTML = "";

  countdown = createCountdown({ seconds: time, onFinish: () => end(false) });

  const countdownRow = document.createElement("div");
  countdownRow.className = "countdown-row";
  countdownRow.append(countdown.el);
  stage.append(countdownRow);

  const header = document.createElement("div");
  header.className = "memory-toolbar";
  header.innerHTML = `
    <h2>Sudoku</h2>
    <p class="memory-toolbar__stat" data-stat="filled">✍️ Celdas: ${81 - holes}/81</p>`;
  stage.append(header);

  const board = document.createElement("div");
  board.className = "sudoku-board";
  board.setAttribute("role", "grid");
  board.setAttribute("aria-label", "Tablero de sudoku");

  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "sudoku-cell";
      cell.dataset.row = String(row);
      cell.dataset.col = String(col);
      if (puzzle[row][col] !== 0) {
        cell.textContent = String(puzzle[row][col]);
        cell.classList.add("sudoku-cell--given");
        cell.disabled = true;
      } else {
        cell.textContent = "";
        cell.addEventListener("click", () => selectCell(row, col));
      }
      updateCellLabel(cell, row, col);
      board.append(cell);
      cellButtons.push(cell);
    }
  }
  stage.append(board);

  // Number pad
  const pad = document.createElement("div");
  pad.className = "sudoku-pad";
  pad.setAttribute("role", "group");
  pad.setAttribute("aria-label", "Números");
  for (let digit = 1; digit <= 9; digit++) {
    pad.append(makePadButton(String(digit), () => placeDigit(digit)));
  }
  pad.append(makePadButton("⌫", eraseCell));
  stage.append(pad);

  function makePadButton(label, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "sudoku-pad__key";
    button.textContent = label;
    button.addEventListener("click", onClick);
    return button;
  }

  function generateSolution() {
    const grid = Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => 0));
    const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9];

    function solve(index) {
      if (index === 81) return true;
      const row = Math.floor(index / 9);
      const col = index % 9;
      for (const digit of shuffle(digits)) {
        if (isValid(grid, row, col, digit)) {
          grid[row][col] = digit;
          if (solve(index + 1)) return true;
          grid[row][col] = 0;
        }
      }
      return false;
    }
    solve(0);
    return grid;
  }

  function isValid(grid, row, col, digit) {
    for (let i = 0; i < 9; i++) {
      if (grid[row][i] === digit || grid[i][col] === digit) return false;
    }
    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;
    for (let r = boxRow; r < boxRow + 3; r++) {
      for (let c = boxCol; c < boxCol + 3; c++) {
        if (grid[r][c] === digit) return false;
      }
    }
    return true;
  }

  function makePuzzle(solution, holesToMake) {
    const puzzle = solution.map((row) => [...row]);
    let removed = 0;
    while (removed < holesToMake) {
      const row = Math.floor(Math.random() * 9);
      const col = Math.floor(Math.random() * 9);
      if (puzzle[row][col] !== 0) {
        puzzle[row][col] = 0;
        removed += 1;
      }
    }
    return puzzle;
  }

  function shuffle(list) {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function countFilled() {
    return cellButtons.filter((cell) => cell.textContent !== "").length;
  }

  function selectCell(row, col) {
    selected = { row, col };
    cellButtons.forEach((cell) => cell.classList.remove("sudoku-cell--selected"));
    cellButtons[row * 9 + col].classList.add("sudoku-cell--selected");
  }

  function placeDigit(digit) {
    if (finished || !selected) {
      if (!selected) sfx.wrong();
      return;
    }
    const { row, col } = selected;
    const cell = cellButtons[row * 9 + col];

    if (puzzle[row][col] === digit) {
      cell.classList.remove("sudoku-cell--error");
      return;
    }

    if (solution[row][col] === digit) {
      puzzle[row][col] = digit;
      cell.textContent = String(digit);
      cell.classList.remove("sudoku-cell--error");
      cell.classList.add("sudoku-cell--user");
      updateCellLabel(cell, row, col);
      sfx.correct();
      header.querySelector('[data-stat="filled"]').textContent = `✍️ Celdas: ${countFilled()}/81`;
      if (countFilled() === 81) end(true);
    } else {
      cell.classList.add("sudoku-cell--error");
      sfx.wrong();
      setTimeout(() => cell.classList.remove("sudoku-cell--error"), 600);
    }
  }

  function eraseCell() {
    if (finished || !selected) return;
    const { row, col } = selected;
    puzzle[row][col] = 0;
    const cell = cellButtons[row * 9 + col];
    cell.textContent = "";
    cell.classList.remove("sudoku-cell--user");
    updateCellLabel(cell, row, col);
  }

  function updateCellLabel(cell, row, col) {
    const value = cell.textContent;
    cell.setAttribute(
      "aria-label",
      `Fila ${row + 1}, columna ${col + 1}, ${value ? `valor ${value}` : "vacía"}`
    );
  }

  function onKeyDown(event) {
    if (!selected || finished) return;
    if (/^[1-9]$/.test(event.key)) {
      placeDigit(Number(event.key));
    } else if (event.key === "Backspace" || event.key === "Delete") {
      eraseCell();
    } else if (event.key.startsWith("Arrow")) {
      event.preventDefault();
      const row = Math.min(
        8,
        Math.max(
          0,
          selected.row + (event.key === "ArrowDown" ? 1 : 0) - (event.key === "ArrowUp" ? 1 : 0)
        )
      );
      const col = Math.min(
        8,
        Math.max(
          0,
          selected.col + (event.key === "ArrowRight" ? 1 : 0) - (event.key === "ArrowLeft" ? 1 : 0)
        )
      );
      selectCell(row, col);
    }
  }
  window.addEventListener("keydown", onKeyDown);

  function end(won) {
    if (finished) return;
    finished = true;
    countdown.stop();
    window.removeEventListener("keydown", onKeyDown);

    const remainingPct = won ? countdown.remaining / time : 0;
    const score = won ? 800 + Math.round(remainingPct * 700) : countFilled() * 10;
    const result = finishGame(game.id, {
      score,
      won,
      timeLeftPct: remainingPct,
    });

    renderResults(
      stage,
      game,
      {
        score,
        won,
        newBest: result.isBest,
        rows: [
          { label: "Celdas", value: `${countFilled()}/81` },
          { label: "Dificultad", value: getDifficulty().label },
        ],
      },
      result.unlocked,
      { onReplay: () => navigate(`/game/${game.id}`) }
    );
  }

  countdown.start();

  return {
    destroy() {
      countdown?.stop();
      window.removeEventListener("keydown", onKeyDown);
    },
  };
}
