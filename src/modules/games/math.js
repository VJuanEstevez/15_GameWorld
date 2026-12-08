import { getDifficulty } from "../features/difficulty.js";
import { finishGame } from "../features/session.js";
import { createCountdown } from "../ui/countdown.js";
import { renderResults } from "../ui/results.js";
import { sfx } from "../ui/sound.js";
import { navigate } from "../core/router.js";
import { randomItem, shuffle } from "../core/utils.js";

const LIVES_START = 3;

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

/** Random expression with nested parentheses; the phase raises the ranges and depth. */
function buildExpression(phase) {
  const depth = Math.min(2, 1 + Math.floor(phase / 3));

  function node(level) {
    const maxNumber = 3 + Math.min(phase, 5) * 2;
    if (level <= 0 || Math.random() < 0.3) {
      const value = randomInt(1, maxNumber);
      return { text: String(value), value };
    }

    let left = node(level - 1);
    let right = node(level - 1);
    const operations = ["+", "-", "×"];
    if (right.value !== 0 && left.value % right.value === 0) operations.push("÷");
    const op = randomItem(operations);

    // Keep every intermediate result a non-negative integer.
    if (op === "-" && left.value < right.value) [left, right] = [right, left];
    if (op === "÷" && !(right.value !== 0 && left.value % right.value === 0)) {
      return { text: `(${left.text} + ${right.text})`, value: left.value + right.value };
    }

    const value =
      op === "+"
        ? left.value + right.value
        : op === "-"
          ? left.value - right.value
          : op === "×"
            ? left.value * right.value
            : left.value / right.value;

    return { text: `(${left.text} ${op} ${right.text})`, value };
  }

  return node(depth);
}

export function mountMath(stage, game) {
  let phase = 1;
  let progress = 0;
  let target = rowsTarget(phase);
  let lives = LIVES_START;
  let score = 0;
  let current = null;
  let countdown = null;
  let finished = false;

  stage.innerHTML = "";

  const countdownRow = document.createElement("div");
  countdownRow.className = "countdown-row";
  stage.append(countdownRow);

  const board = document.createElement("div");
  board.className = "math-game";
  board.innerHTML = `
    <div class="memory-toolbar">
      <h2>Cálculo mental</h2>
      <p class="memory-toolbar__stat" data-stat="phase"></p>
      <p class="memory-toolbar__stat" data-stat="lives"></p>
      <p class="memory-toolbar__stat" data-stat="score"></p>
    </div>
    <p class="math-game__expression" data-expression aria-live="polite"></p>
    <ul class="quiz-options math-game__options" data-options></ul>
    <p class="math-game__feedback" data-feedback aria-live="assertive"></p>`;
  stage.append(board);

  const expressionEl = board.querySelector("[data-expression]");
  const optionsEl = board.querySelector("[data-options]");
  const feedbackEl = board.querySelector("[data-feedback]");
  const statPhase = board.querySelector('[data-stat="phase"]');
  const statLives = board.querySelector('[data-stat="lives"]');
  const statScore = board.querySelector('[data-stat="score"]');

  function rowsTarget(value) {
    return 2 + value;
  }

  function updateStatus() {
    statPhase.textContent = `Fase ${phase} · Aciertos ${progress}/${target}`;
    statLives.textContent = `Vidas: ${"❤️".repeat(Math.max(0, lives))}${"🖤".repeat(Math.max(0, LIVES_START - lives))}`;
    statScore.textContent = `Puntos: ${score.toLocaleString("es-ES")}`;
  }

  function buildOptions(value) {
    const options = new Set([value]);
    while (options.size < 4) {
      const spread = Math.max(3, Math.round(value * 0.25) + 3);
      const candidate = value + randomInt(1, spread) * (Math.random() < 0.5 ? -1 : 1);
      if (candidate >= 0) options.add(candidate);
    }
    return shuffle([...options]);
  }

  function nextQuestion() {
    if (finished) return;
    current = buildExpression(phase);
    expressionEl.textContent = `${current.text} = ?`;
    feedbackEl.textContent = "";

    optionsEl.innerHTML = "";
    for (const option of buildOptions(current.value)) {
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "quiz-option";
      button.textContent = option;
      button.addEventListener("click", () => answer(option));
      item.append(button);
      optionsEl.append(item);
    }
    optionsEl.querySelector("button")?.focus();

    countdown?.stop();
    countdownRow.innerHTML = "";
    countdown = createCountdown({
      seconds: Math.max(8, 22 - phase * 2),
      onFinish: () => penalize("⏰ ¡Tiempo agotado!"),
    });
    countdownRow.append(countdown.el);
    countdown.start();
    updateStatus();
  }

  function answer(value) {
    if (finished || !current) return;

    if (value === current.value) {
      score += 100 * phase;
      progress += 1;
      sfx.correct();
      if (progress >= target) {
        phase += 1;
        progress = 0;
        target = rowsTarget(phase);
        sfx.badge();
      }
      nextQuestion();
      feedbackEl.textContent = "¡Correcto!";
    } else {
      penalize(`Casi… ${current.text} = ${current.value}`);
    }
  }

  function penalize(message) {
    if (finished) return;
    lives -= 1;
    sfx.wrong();
    updateStatus();
    if (lives <= 0) {
      end(false, message);
    } else {
      nextQuestion();
      feedbackEl.textContent = message;
    }
  }

  function end(won, message = "") {
    if (finished) return;
    finished = true;
    countdown?.stop();
    optionsEl.querySelectorAll("button").forEach((button) => (button.disabled = true));
    if (message) feedbackEl.textContent = message;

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
          { label: "Fase alcanzada", value: phase },
          { label: "Dificultad", value: getDifficulty().label },
        ],
      },
      result.unlocked,
      { onReplay: () => navigate(`/game/${game.id}`) }
    );
  }

  nextQuestion();

  return {
    destroy() {
      finished = true;
      countdown?.stop();
    },
  };
}
