import { getDifficulty } from "../features/difficulty.js";
import { finishGame } from "../features/session.js";
import { renderResults } from "../ui/results.js";
import { sfx } from "../ui/sound.js";
import { navigate } from "../core/router.js";
import { normalizeLetter, randomItem } from "../core/utils.js";
import { HANGMAN_WORDS } from "../data/hangman-words.js";

const ALPHABET = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ".split("");

export function mountHangman(stage, game) {
  const { lives: livesMax } = getDifficulty().hangman;
  const challenge = randomItem(HANGMAN_WORDS);
  const letters = new Set(challenge.word.split("").map(normalizeLetter));
  const guessed = new Set();
  let lives = livesMax;
  let finished = false;

  stage.innerHTML = "";

  const board = document.createElement("div");
  board.className = "hangman";
  board.innerHTML = `
    <p class="hangman__hint tag">💡 ${challenge.hint}</p>
    <svg class="hangman__drawing" viewBox="0 0 200 240" role="img" aria-label="Dibujo del ahorcado">
      <g class="hangman__gallows" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round">
        <line x1="20" y1="225" x2="150" y2="225" />
        <line x1="65" y1="225" x2="65" y2="20" />
        <line x1="65" y1="20" x2="140" y2="20" />
        <line x1="140" y1="20" x2="140" y2="52" />
      </g>
      <g class="hangman__figure" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round">
        <circle data-part="1" cx="140" cy="76" r="24" />
        <line data-part="2" x1="140" y1="100" x2="140" y2="160" />
        <line data-part="3" x1="140" y1="115" x2="112" y2="145" />
        <line data-part="4" x1="140" y1="115" x2="168" y2="145" />
        <line data-part="5" x1="140" y1="160" x2="115" y2="200" />
        <line data-part="6" x1="140" y1="160" x2="165" y2="200" />
      </g>
    </svg>
    <p class="hangman__lives" data-lives aria-label="Vidas restantes">${"❤️".repeat(lives)}</p>
    <div class="hangman__word" data-word aria-label="Palabra secreta"></div>
    <p class="hangman__status" data-status aria-live="polite">Elige una letra</p>
    <div class="hangman__alphabet" data-alphabet></div>`;

  stage.append(board);

  const parts = [...board.querySelectorAll("[data-part]")];

  function renderDrawing() {
    const mistakes = Math.max(0, livesMax - lives);
    const shown =
      finished && lives <= 0
        ? parts.length
        : Math.min(parts.length, Math.round((mistakes / livesMax) * parts.length));
    parts.forEach((part, index) => part.classList.toggle("is-visible", index < shown));
    board
      .querySelector(".hangman__drawing")
      .setAttribute("aria-label", `Dibujo del ahorcado: ${shown} de ${parts.length} partes`);
  }

  const wordEl = board.querySelector("[data-word]");
  const statusEl = board.querySelector("[data-status]");
  const livesEl = board.querySelector("[data-lives]");
  const alphabetEl = board.querySelector("[data-alphabet]");

  const keyButtons = new Map();
  for (const letter of ALPHABET) {
    const key = document.createElement("button");
    key.type = "button";
    key.className = "hangman__key";
    key.textContent = letter;
    key.addEventListener("click", () => guess(letter));
    alphabetEl.append(key);
    keyButtons.set(letter, key);
  }

  function renderWord() {
    wordEl.innerHTML = challenge.word
      .split("")
      .map((letter) => {
        const normalized = normalizeLetter(letter);
        const revealed = guessed.has(normalized);
        const missed =
          !revealed && finished && !letters.has(normalized) ? " hangman__letter--missed" : "";
        return `<span class="hangman__letter${missed}" aria-hidden="true">${revealed || finished ? letter : "·"}</span>`;
      })
      .join("");
    wordEl.setAttribute("aria-label", revealedCountLabel());
  }

  function revealedCountLabel() {
    const revealed = [...letters].filter((letter) => guessed.has(letter)).length;
    return `${revealed} de ${letters.size} letras descubiertas`;
  }

  function guess(letter) {
    if (finished || guessed.has(letter)) return;
    guessed.add(letter);

    const key = keyButtons.get(letter);
    if (letters.has(letter)) {
      key?.classList.add("hangman__key--hit");
      sfx.correct();
      statusEl.textContent = "¡Acertaste!";
    } else {
      lives -= 1;
      key?.classList.add("hangman__key--miss");
      sfx.wrong();
      statusEl.textContent = "Esa letra no está…";
    }
    livesEl.textContent =
      "❤️".repeat(Math.max(0, lives)) + "🖤".repeat(Math.max(0, livesMax - lives));
    livesEl.setAttribute("aria-label", `Vidas restantes: ${Math.max(0, lives)} de ${livesMax}`);
    renderDrawing();
    renderWord();
    checkEnd();
  }

  function checkEnd() {
    const solved = [...letters].every((letter) => guessed.has(letter));
    if (solved) end(true);
    else if (lives <= 0) end(false);
  }

  function end(won) {
    finished = true;
    alphabetEl.querySelectorAll("button").forEach((button) => (button.disabled = true));
    renderDrawing();
    renderWord();
    const score = won ? lives * 150 + 100 : 0;
    const result = finishGame(game.id, {
      score,
      won,
      livesLeft: Math.max(0, lives),
      livesMax,
      timeLeftPct: won ? lives / livesMax : 0,
    });

    statusEl.textContent = won
      ? `¡Salvado! La palabra era «${challenge.word}».`
      : `¡Ahorcado! La palabra era «${challenge.word}».`;

    setTimeout(() => {
      renderResults(
        stage,
        game,
        {
          score,
          won,
          newBest: result.isBest,
          rows: [
            { label: "Vidas restantes", value: `${Math.max(0, lives)}/${livesMax}` },
            { label: "Dificultad", value: getDifficulty().label },
          ],
        },
        result.unlocked,
        { onReplay: () => navigate(`/game/${game.id}`) }
      );
    }, 1800);
  }

  function onKeyDown(event) {
    const letter = normalizeLetter(event.key);
    if (letter.length === 1 && ALPHABET.includes(letter)) {
      guess(letter);
    }
  }
  window.addEventListener("keydown", onKeyDown);

  renderDrawing();
  renderWord();

  return {
    destroy() {
      window.removeEventListener("keydown", onKeyDown);
    },
  };
}
