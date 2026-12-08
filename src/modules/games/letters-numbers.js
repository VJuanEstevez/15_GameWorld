import { getDifficulty } from "../features/difficulty.js";
import { finishGame } from "../features/session.js";
import { renderResults } from "../ui/results.js";
import { sfx } from "../ui/sound.js";
import { navigate } from "../core/router.js";
import { randomItem, shuffle } from "../core/utils.js";
import { HANGMAN_WORDS } from "../data/hangman-words.js";

const TOTAL_ROUNDS = 5;
const ALPHABET = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ";

export function mountLettersNumbers(stage, game) {
  let mode = null;
  let round = 1;
  let score = 0;
  let current = null;
  let finished = false;

  stage.innerHTML = "";
  showModePicker();

  function showModePicker() {
    stage.innerHTML = `
      <div class="memory-themes">
        <h2>Cifras y letras</h2>
        <button type="button" class="btn btn--secondary" data-mode="cifras">🔢 Cifras</button>
        <button type="button" class="btn btn--secondary" data-mode="letras">🔤 Letras</button>
      </div>`;
    stage.querySelectorAll("[data-mode]").forEach((button) => {
      button.addEventListener("click", () => startMode(button.dataset.mode));
    });
  }

  function startMode(selected) {
    mode = selected;
    round = 1;
    score = 0;
    newRound();
  }

  function newRound() {
    if (finished) return;
    if (round > TOTAL_ROUNDS) {
      end();
      return;
    }
    current = mode === "cifras" ? generateCifras() : generateLetras();
    renderRound();
  }

  function toolbar(extra = "") {
    return `
      <div class="memory-toolbar">
        <h2>${mode === "cifras" ? "Cifras" : "Letras"}</h2>
        <p class="memory-toolbar__stat">Ronda ${round}/${TOTAL_ROUNDS}</p>
        <p class="memory-toolbar__stat">Puntos: ${score}</p>
        ${extra}
      </div>`;
  }

  function renderRound() {
    if (mode === "cifras") renderCifras();
    else renderLetras();
  }

  // ---------- Cifras ----------
  function generateCifras() {
    const smallPool = [];
    for (let i = 1; i <= 10; i++) smallPool.push(i, i);
    const numbers = shuffle([
      ...shuffle(smallPool).slice(0, 4),
      ...shuffle([25, 50, 75, 100]).slice(0, 2),
    ]);
    const available = [...numbers];
    let value = available.pop();
    let expression = String(value);
    const steps = 1 + Math.floor(Math.random() * 3);

    for (let i = 0; i < steps && available.length > 0; i++) {
      const next = available.pop();
      const operations = ["+", "×"];
      if (value > next) operations.push("-");
      if (next !== 0 && value % next === 0) operations.push("÷");
      const op = randomItem(operations);
      if (op === "×" && value * next > 999) {
        value += next;
        expression = `(${expression} + ${next})`;
        continue;
      }
      value =
        op === "+"
          ? value + next
          : op === "×"
            ? value * next
            : op === "-"
              ? value - next
              : value / next;
      expression = `(${expression} ${op} ${next})`;
    }

    return { numbers, target: value, solution: expression };
  }

  function renderCifras() {
    stage.innerHTML = `
      <div class="ln">
        ${toolbar()}
        <p class="ln__target">Objetivo: <strong>${current.target}</strong></p>
        <div class="ln__numbers">
          ${current.numbers.map((number) => `<button type="button" class="btn btn--small btn--secondary" data-num="${number}">${number}</button>`).join("")}
        </div>
        <form class="ln__form" data-form>
          <label class="visually-hidden" for="ln-input">Tu operación</label>
          <input class="input ln__input" id="ln-input" data-input autocomplete="off" placeholder="Ej.: (25 + 5) × 3" />
          <button class="btn" type="submit">Comprobar</button>
          <button class="btn btn--ghost" type="button" data-solution>Ver solución</button>
        </form>
        <p class="ln__feedback" data-feedback aria-live="polite"></p>
        <div data-next></div>`;
    bindRound();
  }

  // ---------- Letras ----------
  function generateLetras() {
    const base = randomItem(
      HANGMAN_WORDS.filter((entry) => entry.word.length >= 4 && entry.word.length <= 9)
    ).word;
    const letters = base.split("");
    while (letters.length < 9) letters.push(ALPHABET[Math.floor(Math.random() * ALPHABET.length)]);
    return { letters: shuffle(letters), best: bestWord(letters) };
  }

  function canForm(word, letters) {
    const pool = [...letters];
    for (const letter of word) {
      const index = pool.indexOf(letter);
      if (index === -1) return false;
      pool.splice(index, 1);
    }
    return true;
  }

  function bestWord(letters) {
    return (
      HANGMAN_WORDS.map((entry) => entry.word)
        .filter((word) => canForm(word, letters))
        .sort((a, b) => b.length - a.length)[0] ?? ""
    );
  }

  function renderLetras() {
    stage.innerHTML = `
      <div class="ln">
        ${toolbar()}
        <p class="ln__letters">
          ${current.letters.map((letter) => `<span class="ln__letter">${letter}</span>`).join("")}
        </p>
        <form class="ln__form" data-form>
          <label class="visually-hidden" for="ln-input">Tu palabra</label>
          <input class="input ln__input" id="ln-input" data-input autocomplete="off" spellcheck="false" placeholder="Escribe una palabra" />
          <button class="btn" type="submit">Comprobar</button>
          <button class="btn btn--ghost" type="button" data-solution>Ver la mejor palabra</button>
        </form>
        <p class="ln__feedback" data-feedback aria-live="polite"></p>
        <div data-next></div>`;
    bindRound();
  }

  // ---------- Shared round wiring ----------
  function bindRound() {
    const input = stage.querySelector("[data-input]");
    const feedback = stage.querySelector("[data-feedback]");
    const nextSlot = stage.querySelector("[data-next]");

    stage.querySelectorAll("[data-num]").forEach((button) => {
      button.addEventListener("click", () => {
        input.value += ` ${button.dataset.num} `;
        input.focus();
      });
    });

    stage.querySelector("[data-form]").addEventListener("submit", (event) => {
      event.preventDefault();
      if (stage.querySelector("[data-next] button")) return;
      if (mode === "cifras") checkCifras(input.value, feedback, nextSlot);
      else checkLetras(input.value, feedback, nextSlot);
    });

    stage.querySelector("[data-solution]").addEventListener("click", () => {
      if (stage.querySelector("[data-next] button")) return;
      const solution = mode === "cifras" ? current.solution : current.best;
      feedback.textContent =
        mode === "cifras"
          ? `Una solución: ${solution} = ${current.target}`
          : `La mejor palabra posible: ${solution}`;
      showNext(nextSlot);
    });

    input.focus();
  }

  function showNext(slot) {
    slot.innerHTML = '<button type="button" class="btn">Siguiente ronda</button>';
    slot.querySelector("button").addEventListener("click", () => {
      round += 1;
      newRound();
    });
  }

  function checkCifras(raw, feedback, slot) {
    const expression = raw.replace(/×/g, "*").replace(/÷/g, "/");
    if (!/^[0-9+\-*/(). ]+$/.test(expression)) {
      feedback.textContent = "Usa solo números y los signos + − × ÷ ( ).";
      return;
    }

    const used = (expression.match(/\d+/g) ?? []).map(Number);
    const pool = [...current.numbers];
    for (const value of used) {
      const index = pool.indexOf(value);
      if (index === -1) {
        feedback.textContent = "Solo puedes usar cada número disponible una vez.";
        return;
      }
      pool.splice(index, 1);
    }

    let result;
    try {
      result = Function(`"use strict"; return (${expression});`)();
    } catch {
      feedback.textContent = "Esa operación no se puede calcular.";
      return;
    }

    if (!Number.isFinite(result) || !Number.isInteger(result)) {
      feedback.textContent = "El resultado debe ser un número entero.";
      return;
    }

    if (result === current.target) {
      score += 100;
      sfx.correct();
      feedback.textContent = `¡Correcto! ${expression} = ${current.target}`;
      showNext(slot);
    } else {
      sfx.wrong();
      feedback.textContent = `Da ${result}, no ${current.target}. ¡Sigue intentando!`;
    }
  }

  function checkLetras(raw, feedback, slot) {
    const guess = raw.toUpperCase().trim();
    if (guess.length < 2) {
      feedback.textContent = "Escribe una palabra.";
      return;
    }
    if (!canForm(guess, current.letters)) {
      feedback.textContent = "Solo puedes usar las letras del tablero.";
      return;
    }
    if (!HANGMAN_WORDS.some((entry) => entry.word === guess)) {
      feedback.textContent = "Esa palabra no está en el diccionario del juego.";
      return;
    }

    score += guess.length * 10;
    sfx.correct();
    feedback.textContent = `¡Buena! «${guess}» (${guess.length} letras). La mejor era: ${current.best}`;
    showNext(slot);
  }

  function end() {
    if (finished) return;
    finished = true;
    const maxScore = TOTAL_ROUNDS * 100;
    const won = score >= maxScore / 2;

    const result = finishGame(game.id, {
      score,
      won,
      timeLeftPct: won ? Math.min(1, score / maxScore) : 0,
    });

    renderResults(
      stage,
      game,
      {
        score,
        won,
        newBest: result.isBest,
        rows: [
          { label: "Rondas", value: TOTAL_ROUNDS },
          { label: "Dificultad", value: getDifficulty().label },
        ],
      },
      result.unlocked,
      { onReplay: () => navigate(`/game/${game.id}`) }
    );
  }

  return {
    destroy() {
      finished = true;
    },
  };
}
