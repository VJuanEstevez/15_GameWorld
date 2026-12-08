import { getDifficulty, getDifficultyKey } from "../features/difficulty.js";
import { finishGame } from "../features/session.js";
import { createCountdown } from "../ui/countdown.js";
import { renderResults } from "../ui/results.js";
import { sfx } from "../ui/sound.js";
import { navigate } from "../core/router.js";
import { sample, randomItem } from "../core/utils.js";
import { HANGMAN_WORDS } from "../data/hangman-words.js";

const CONFIG = {
  easy: { size: 8, words: 6, time: 180 },
  normal: { size: 10, words: 8, time: 240 },
  hard: { size: 12, words: 10, time: 300 },
};

const DIRECTIONS = [
  [0, 1],
  [1, 0],
  [1, 1],
  [-1, 1], // horizontal, vertical, diagonals
];

export function mountWordSearch(stage, game) {
  const { size, words: wordCount, time } = CONFIG[getDifficultyKey()];
  const words = pickWords(wordCount);
  const { grid, placed } = buildGrid(size, words);

  let foundWords = new Set();
  let selectedStart = null;
  let countdown = null;
  let finished = false;
  let dragging = false;
  let previewCells = [];
  let previewEnd = null;

  stage.innerHTML = "";

  countdown = createCountdown({ seconds: time, onFinish: () => end(false) });

  const countdownRow = document.createElement("div");
  countdownRow.className = "countdown-row";
  countdownRow.append(countdown.el);
  stage.append(countdownRow);

  const header = document.createElement("div");
  header.className = "memory-toolbar";
  header.innerHTML = `
    <h2>Sopa de letras ${size}×${size}</h2>
    <p class="memory-toolbar__stat" data-stat="words">🔎 Palabras: 0/${words.length}</p>`;
  stage.append(header);

  // Side-by-side layout: grid on the left, word list as a column on the right.
  const layout = document.createElement("div");
  layout.className = "wordsearch-layout";

  // Word list
  const wordList = document.createElement("ul");
  wordList.className = "wordsearch-words";
  wordList.setAttribute("aria-label", "Palabras por encontrar");
  for (const word of words) {
    const item = document.createElement("li");
    item.textContent = word;
    item.dataset.word = word;
    wordList.append(item);
  }

  // Grid
  const gridEl = document.createElement("div");
  gridEl.className = "wordsearch-grid";
  gridEl.style.setProperty("--cols", size);
  const cells = [];
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "wordsearch-cell";
      cell.textContent = grid[row][col];
      cell.dataset.row = String(row);
      cell.dataset.col = String(col);
      cell.setAttribute(
        "aria-label",
        `Fila ${row + 1}, columna ${col + 1}, letra ${grid[row][col]}`
      );
      cell.addEventListener("pointerdown", (event) => onPointerDown(event, cell, row, col));
      // Keyboard activation (Enter/Space) has detail 0; pointer clicks are
      // already handled by the drag/pointer flow.
      cell.addEventListener("click", (event) => {
        if (event.detail !== 0) return;
        onCellClick(cell, row, col);
      });
      gridEl.append(cell);
      cells.push(cell);
    }
  }

  gridEl.addEventListener("pointermove", (event) => {
    if (!dragging || !selectedStart) return;
    // Touch pointers are captured by the start cell: hit-test the coordinates.
    const target =
      event.pointerType === "touch"
        ? document.elementFromPoint(event.clientX, event.clientY)
        : event.target;
    const cell = target?.closest?.(".wordsearch-cell");
    if (!cell) return;
    previewEnd = { cell, row: Number(cell.dataset.row), col: Number(cell.dataset.col) };
    previewLine(previewEnd.row, previewEnd.col);
  });

  const stopDrag = () => {
    if (!dragging) return;
    dragging = false;
    if (selectedStart && previewEnd) {
      resolveLine(previewEnd.cell, previewEnd.row, previewEnd.col);
    }
    previewEnd = null;
    clearPreview();
  };
  window.addEventListener("pointerup", stopDrag);
  window.addEventListener("pointercancel", stopDrag);
  window.addEventListener("blur", stopDrag);
  layout.append(gridEl, wordList);
  stage.append(layout);

  function pickWords(count) {
    const pool = HANGMAN_WORDS.filter((entry) => entry.word.length <= size).map(
      (entry) => entry.word
    );
    return sample(pool, Math.min(count, pool.length)).sort((a, b) => b.length - a.length);
  }

  function buildGrid(size, words) {
    const grid = Array.from({ length: size }, () => Array.from({ length: size }, () => ""));
    const placed = [];

    for (const word of words) {
      let inserted = false;
      for (let attempt = 0; attempt < 200 && !inserted; attempt++) {
        const [dr, dc] = randomItem(DIRECTIONS);
        const rowStart = Math.floor(Math.random() * size);
        const colStart = Math.floor(Math.random() * size);
        const rowEnd = rowStart + dr * (word.length - 1);
        const colEnd = colStart + dc * (word.length - 1);
        if (rowEnd < 0 || rowEnd >= size || colEnd < 0 || colEnd >= size) continue;

        let fits = true;
        for (let i = 0; i < word.length; i++) {
          const letter = grid[rowStart + dr * i][colStart + dc * i];
          if (letter && letter !== word[i]) {
            fits = false;
            break;
          }
        }
        if (!fits) continue;

        for (let i = 0; i < word.length; i++) {
          grid[rowStart + dr * i][colStart + dc * i] = word[i];
        }
        placed.push({ word, rowStart, colStart, dr, dc });
        inserted = true;
      }
      if (!inserted) {
        // Last resort: re-roll the whole grid (rare with this word pool).
        return buildGrid(size, words);
      }
    }

    const alphabet = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ";
    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        if (!grid[row][col]) grid[row][col] = alphabet[Math.floor(Math.random() * alphabet.length)];
      }
    }
    return { grid, placed };
  }

  function onPointerDown(event, cell, row, col) {
    if (finished || cell.classList.contains("wordsearch-cell--found")) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (event.pointerType === "mouse") event.preventDefault();

    if (!selectedStart) {
      setStart(cell, row, col);
      dragging = true;
      return;
    }

    if (selectedStart.row === row && selectedStart.col === col) {
      clearSelection();
      dragging = false;
      return;
    }

    // Wait for pointerup to resolve the line (so the drag can preview it).
    dragging = true;
    previewEnd = { cell, row, col };
    previewLine(row, col);
  }

  /** Keyboard path (Enter/Space on a cell). */
  function onCellClick(cell, row, col) {
    if (finished || cell.classList.contains("wordsearch-cell--found")) return;

    if (!selectedStart) {
      setStart(cell, row, col);
      return;
    }

    if (selectedStart.row === row && selectedStart.col === col) {
      clearSelection();
      return;
    }

    resolveLine(cell, row, col);
  }

  function setStart(cell, row, col) {
    selectedStart = { row, col, cell };
    cell.classList.add("wordsearch-cell--selected");
    sfx.flip();
  }

  function previewLine(row, col) {
    clearPreview();
    const line = getLine(selectedStart.row, selectedStart.col, row, col);
    if (!line) return;
    previewCells = line.map((index) => cells[index]);
    previewCells.forEach((cell) => cell.classList.add("wordsearch-cell--preview"));
  }

  function clearPreview() {
    previewCells.forEach((cell) => cell.classList.remove("wordsearch-cell--preview"));
    previewCells = [];
  }

  function resolveLine(cell, row, col) {
    const line = getLine(selectedStart.row, selectedStart.col, row, col);
    clearPreview();
    clearSelection();
    if (!line) {
      // Invalid direction: start a new selection here.
      setStart(cell, row, col);
      return;
    }

    const text = line.map((index) => grid[Math.floor(index / size)][index % size]).join("");
    const reversed = [...text].reverse().join("");
    const match = words.find((word) => word === text || word === reversed);
    if (match && !foundWords.has(match)) {
      foundWords.add(match);
      line.forEach((index) => cells[index].classList.add("wordsearch-cell--found"));
      wordList.querySelector(`[data-word="${match}"]`)?.classList.add("wordsearch-words__found");
      sfx.correct();
      updateStats();
      if (foundWords.size === words.length) end(true);
    } else {
      sfx.wrong();
    }
  }

  function getLine(r1, c1, r2, c2) {
    const dr = r2 - r1;
    const dc = c2 - c1;
    const isStraight = dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc);
    if (!isStraight) return null;
    const steps = Math.max(Math.abs(dr), Math.abs(dc)) + 1;
    const stepR = Math.sign(dr);
    const stepC = Math.sign(dc);
    const line = [];
    for (let i = 0; i < steps; i++) {
      const row = r1 + stepR * i;
      const col = c1 + stepC * i;
      line.push(row * size + col);
    }
    return line;
  }

  function clearSelection() {
    selectedStart?.cell.classList.remove("wordsearch-cell--selected");
    selectedStart = null;
  }

  function updateStats() {
    header.querySelector('[data-stat="words"]').textContent =
      `🔎 Palabras: ${foundWords.size}/${words.length}`;
  }

  function end(won) {
    if (finished) return;
    finished = true;
    countdown.stop();
    gridEl.querySelectorAll("button").forEach((button) => (button.disabled = true));

    const remainingPct = won ? countdown.remaining / time : 0;
    const score = Math.max(0, foundWords.size * 150 + Math.round(remainingPct * 300));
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
          { label: "Palabras", value: `${foundWords.size}/${words.length}` },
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
    },
  };
}
