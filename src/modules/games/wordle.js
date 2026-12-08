import { getDifficulty } from "../features/difficulty.js";
import { finishGame } from "../features/session.js";
import { renderResults } from "../ui/results.js";
import { sfx } from "../ui/sound.js";
import { navigate } from "../core/router.js";
import { randomItem } from "../core/utils.js";
import { WORDLE_WORDS } from "../data/wordle-words.js";

const MAX_TRIES = 6;
const WORD_LENGTH = 5;

const clean = (text) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-ZÑ]/g, "");

/** Score a guess against the solution, handling repeated letters. */
function evaluate(guess, solution) {
  const result = Array(WORD_LENGTH).fill("absent");
  const remaining = solution.split("");

  for (let i = 0; i < WORD_LENGTH; i++) {
    if (guess[i] === solution[i]) {
      result[i] = "correct";
      remaining[i] = null;
    }
  }
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (result[i] === "correct") continue;
    const index = remaining.indexOf(guess[i]);
    if (index !== -1) {
      result[i] = "present";
      remaining[index] = null;
    }
  }
  return result;
}

export function mountWordle(stage, game) {
  const solution = randomItem(WORDLE_WORDS);
  let tries = 0;
  let finished = false;

  stage.innerHTML = "";

  const board = document.createElement("div");
  board.className = "wordle";
  board.innerHTML = `
    <div class="memory-toolbar">
      <h2>Wordle</h2>
      <p class="memory-toolbar__stat" data-stat="tries">Intento 1/${MAX_TRIES}</p>
      <p class="memory-toolbar__stat" data-stat="phase">Adivina la palabra de 5 letras</p>
    </div>
    <div class="wordle__grid" data-grid role="grid" aria-label="Intentos"></div>
    <form class="wordle__form" data-form>
      <label class="visually-hidden" for="wordle-input">Palabra de 5 letras</label>
      <input class="input wordle__input" id="wordle-input" maxlength="5" autocomplete="off" spellcheck="false" />
      <button class="btn" type="submit">Probar</button>
    </form>
    <p class="wordle__status" data-status aria-live="polite"></p>`;
  stage.append(board);

  const gridEl = board.querySelector("[data-grid]");
  const form = board.querySelector("[data-form]");
  const input = board.querySelector("#wordle-input");
  const statusEl = board.querySelector("[data-status]");
  const triesEl = board.querySelector('[data-stat="tries"]');

  for (let row = 0; row < MAX_TRIES; row++) {
    const rowEl = document.createElement("div");
    rowEl.className = "wordle__row";
    for (let col = 0; col < WORD_LENGTH; col++) {
      const cell = document.createElement("span");
      cell.className = "wordle__cell";
      rowEl.append(cell);
    }
    gridEl.append(rowEl);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (finished) return;
    const guess = clean(input.value);
    if (guess.length !== WORD_LENGTH) {
      statusEl.textContent = "Escribe una palabra de 5 letras.";
      return;
    }

    const row = gridEl.children[tries];
    const marks = evaluate(guess, solution);
    [...row.children].forEach((cell, index) => {
      cell.textContent = guess[index];
      cell.classList.add(`wordle__cell--${marks[index]}`);
    });

    input.value = "";
    if (guess === solution) {
      end(true);
      return;
    }

    tries += 1;
    triesEl.textContent = `Intento ${Math.min(tries + 1, MAX_TRIES)}/${MAX_TRIES}`;
    if (tries >= MAX_TRIES) {
      end(false);
    } else {
      statusEl.textContent = marks.includes("correct")
        ? "¡Vas bien! Algunas letras están en su sitio."
        : "Sigue probando.";
      sfx.flip();
    }
  });

  function end(won) {
    if (finished) return;
    finished = true;
    input.disabled = true;
    form.querySelector("button").disabled = true;
    const score = won ? Math.max(100, (MAX_TRIES - tries) * 150) : 0;

    const result = finishGame(game.id, {
      score,
      won,
      timeLeftPct: won ? (MAX_TRIES - tries) / MAX_TRIES : 0,
    });

    renderResults(
      stage,
      game,
      {
        score,
        won,
        newBest: result.isBest,
        rows: [
          { label: "Palabra", value: solution },
          { label: "Intentos", value: tries },
          { label: "Dificultad", value: getDifficulty().label },
        ],
      },
      result.unlocked,
      { onReplay: () => navigate(`/game/${game.id}`) }
    );
  }

  input.focus();

  return { destroy() {} };
}
