import { getDifficulty } from "../features/difficulty.js";
import { finishGame } from "../features/session.js";
import { createCountdown } from "../ui/countdown.js";
import { renderResults } from "../ui/results.js";
import { sfx } from "../ui/sound.js";
import { navigate } from "../core/router.js";
import { shuffle } from "../core/utils.js";

const TILE_W = 2.6;
const TILE_H = 3.4;
const LAYER_SHIFT = 0.45;
const LAYER_LIFT = 0.35;

const LAYERS = [
  { cols: 8, rows: 6, offsetX: 0, offsetY: 0 },
  { cols: 6, rows: 4, offsetX: 1, offsetY: 1 },
  { cols: 4, rows: 2, offsetX: 2, offsetY: 2 },
];

const SYMBOLS = [
  "🐉",
  "🏮",
  "🌸",
  "🎋",
  "🐼",
  "🍜",
  "🦊",
  "🌙",
  "⭐",
  "🍵",
  "🎏",
  "🦋",
  "🐢",
  "🌺",
  "🎐",
  "🧧",
  "🐦",
  "🍊",
  "🗻",
  "🪷",
];

export function mountMahjong(stage, game) {
  const { time } = getDifficulty().quiz;
  let tiles = [];
  let selected = null;
  let matchedPairs = 0;
  let totalPairs = 0;
  let score = 0;
  let finished = false;

  stage.innerHTML = "";

  const countdownRow = document.createElement("div");
  countdownRow.className = "countdown-row";
  stage.append(countdownRow);

  const totalTime = Math.max(120, time * 12);
  const countdown = createCountdown({ seconds: totalTime, onFinish: () => end(false) });
  countdownRow.append(countdown.el);

  const board = document.createElement("section");
  board.className = "mahjong";
  board.innerHTML = `
    <div class="memory-toolbar">
      <h2>Mahjong</h2>
      <p class="memory-toolbar__stat" data-stat="pairs"></p>
      <p class="memory-toolbar__stat" data-stat="score"></p>
    </div>
    <div class="mahjong__board" data-board></div>
    <p class="mahjong__status" data-status aria-live="polite"></p>
    <button type="button" class="btn btn--secondary mahjong__shuffle" data-shuffle hidden>Mezclar restantes</button>`;
  stage.append(board);

  const boardEl = board.querySelector("[data-board]");
  const statusEl = board.querySelector("[data-status]");
  const pairsEl = board.querySelector('[data-stat="pairs"]');
  const scoreEl = board.querySelector('[data-stat="score"]');
  const shuffleButton = board.querySelector("[data-shuffle]");

  buildBoard();
  shuffleButton.addEventListener("click", () => {
    reshuffle();
    shuffleButton.hidden = true;
    statusEl.textContent = "";
  });

  function buildBoard() {
    tiles = [];
    for (let layer = 0; layer < LAYERS.length; layer++) {
      const spec = LAYERS[layer];
      for (let row = 0; row < spec.rows; row++) {
        for (let col = 0; col < spec.cols; col++) {
          tiles.push({
            x: col + spec.offsetX,
            y: row + spec.offsetY,
            layer,
            symbol: "",
            removed: false,
            el: null,
          });
        }
      }
    }

    const symbolPool = [];
    const copies = Math.ceil(tiles.length / (SYMBOLS.length * 2)) * 2;
    for (const symbol of SYMBOLS) {
      for (let i = 0; i < copies; i++) symbolPool.push(symbol);
    }
    const chosen = shuffle(symbolPool).slice(0, tiles.length);
    // Guarantee an even count per symbol so every tile has a pair.
    const counts = new Map();
    chosen.forEach((symbol) => counts.set(symbol, (counts.get(symbol) ?? 0) + 1));
    const symbols = [];
    for (const [symbol, count] of counts) {
      const even = count - (count % 2);
      for (let i = 0; i < even; i++) symbols.push(symbol);
    }
    while (symbols.length < tiles.length) symbols.push(SYMBOLS[0], SYMBOLS[0]);
    const finalSymbols = shuffle(symbols.slice(0, tiles.length));

    totalPairs = tiles.length / 2;
    matchedPairs = 0;
    score = 0;

    boardEl.innerHTML = "";
    tiles.forEach((tile, index) => {
      tile.symbol = finalSymbols[index];
      const el = document.createElement("button");
      el.type = "button";
      el.className = "mahjong-tile";
      el.style.left = `${tile.x * TILE_W + tile.layer * LAYER_SHIFT}em`;
      el.style.top = `${tile.y * TILE_H - tile.layer * LAYER_LIFT}em`;
      el.style.zIndex = String(tile.layer * 100 + tile.y * 2);
      el.textContent = tile.symbol;
      el.setAttribute("aria-label", `Ficha ${tile.symbol}`);
      el.addEventListener("click", () => onTileClick(tile));
      tile.el = el;
      boardEl.append(el);
    });

    updateStatus();
  }

  function isFree(tile) {
    const alive = tiles.filter((other) => !other.removed);
    const covered = alive.some(
      (other) =>
        other.layer === tile.layer + 1 &&
        Math.abs(other.x - tile.x) < 1 &&
        Math.abs(other.y - tile.y) < 1
    );
    if (covered) return false;
    const hasLeft = alive.some(
      (other) => other.layer === tile.layer && other.y === tile.y && other.x === tile.x - 1
    );
    const hasRight = alive.some(
      (other) => other.layer === tile.layer && other.y === tile.y && other.x === tile.x + 1
    );
    return !hasLeft || !hasRight;
  }

  function onTileClick(tile) {
    if (finished || tile.removed) return;
    if (!isFree(tile)) {
      sfx.wrong();
      statusEl.textContent = "Esa ficha está bloqueada.";
      return;
    }

    if (selected === tile) {
      tile.el.classList.remove("mahjong-tile--selected");
      selected = null;
      return;
    }

    if (!selected) {
      selected = tile;
      tile.el.classList.add("mahjong-tile--selected");
      return;
    }

    if (selected.symbol === tile.symbol) {
      removePair(selected, tile);
      selected = null;
    } else {
      selected.el.classList.remove("mahjong-tile--selected");
      selected = tile;
      tile.el.classList.add("mahjong-tile--selected");
      sfx.wrong();
    }
  }

  function removePair(first, second) {
    first.removed = true;
    second.removed = true;
    first.el.classList.add("mahjong-tile--removed");
    second.el.classList.add("mahjong-tile--removed");
    matchedPairs += 1;
    score += 100;
    sfx.correct();
    updateStatus();

    if (matchedPairs === totalPairs) {
      end(true);
      return;
    }
    if (!hasAvailablePair()) {
      statusEl.textContent = "No quedan parejas libres. Puedes mezclar las fichas restantes.";
      shuffleButton.hidden = false;
    }
  }

  function hasAvailablePair() {
    const free = tiles.filter((tile) => !tile.removed && isFree(tile));
    for (let i = 0; i < free.length; i++) {
      for (let j = i + 1; j < free.length; j++) {
        if (free[i].symbol === free[j].symbol) return true;
      }
    }
    return false;
  }

  function reshuffle() {
    const remaining = tiles.filter((tile) => !tile.removed);
    const symbols = shuffle(remaining.map((tile) => tile.symbol));
    remaining.forEach((tile, index) => {
      tile.symbol = symbols[index];
      tile.el.textContent = tile.symbol;
      tile.el.setAttribute("aria-label", `Ficha ${tile.symbol}`);
    });
  }

  function updateStatus() {
    pairsEl.textContent = `Parejas: ${matchedPairs}/${totalPairs}`;
    scoreEl.textContent = `Puntos: ${score.toLocaleString("es-ES")}`;
  }

  function end(won) {
    if (finished) return;
    finished = true;
    countdown.stop();
    const remainingPct = won ? countdown.remaining / totalTime : 0;
    const finalScore = won ? score + 500 : score;

    const result = finishGame(game.id, {
      score: finalScore,
      won,
      timeLeftPct: won ? remainingPct : 0,
    });

    renderResults(
      stage,
      game,
      {
        score: finalScore,
        won,
        newBest: result.isBest,
        rows: [
          { label: "Parejas", value: `${matchedPairs}/${totalPairs}` },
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
      finished = true;
      countdown.stop();
    },
  };
}
