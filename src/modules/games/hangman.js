import { getDifficulty } from '../features/difficulty.js';
import { finishGame } from '../features/session.js';
import { renderResults } from '../ui/results.js';
import { sfx } from '../ui/sound.js';
import { navigate } from '../core/router.js';
import { normalizeLetter, randomItem } from '../core/utils.js';
import { HANGMAN_WORDS } from '../data/hangman-words.js';

const ALPHABET = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');

export function mountHangman(stage, game) {
  const { lives: livesMax } = getDifficulty().hangman;
  const challenge = randomItem(HANGMAN_WORDS);
  const letters = new Set(challenge.word.split('').map(normalizeLetter));
  const guessed = new Set();
  let lives = livesMax;
  let finished = false;

  stage.innerHTML = '';

  const board = document.createElement('div');
  board.className = 'hangman';
  board.innerHTML = `
    <p class="hangman__hint tag">💡 ${challenge.hint}</p>
    <p class="hangman__lives" data-lives aria-label="Vidas restantes">${'❤️'.repeat(lives)}</p>
    <div class="hangman__word" data-word aria-label="Palabra secreta"></div>
    <p class="hangman__status" data-status aria-live="polite">Elige una letra</p>
    <div class="hangman__alphabet" data-alphabet></div>`;

  stage.append(board);

  const wordEl = board.querySelector('[data-word]');
  const statusEl = board.querySelector('[data-status]');
  const livesEl = board.querySelector('[data-lives]');
  const alphabetEl = board.querySelector('[data-alphabet]');

  const keyButtons = new Map();
  for (const letter of ALPHABET) {
    const key = document.createElement('button');
    key.type = 'button';
    key.className = 'hangman__key';
    key.textContent = letter;
    key.addEventListener('click', () => guess(letter));
    alphabetEl.append(key);
    keyButtons.set(letter, key);
  }

  function renderWord() {
    wordEl.innerHTML = challenge.word
      .split('')
      .map((letter) => {
        const normalized = normalizeLetter(letter);
        const revealed = guessed.has(normalized);
        const missed = !revealed && finished && !letters.has(normalized) ? ' hangman__letter--missed' : '';
        return `<span class="hangman__letter${missed}" aria-hidden="true">${revealed || finished ? letter : '·'}</span>`;
      })
      .join('');
    wordEl.setAttribute('aria-label', revealedCountLabel());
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
      key?.classList.add('hangman__key--hit');
      sfx.correct();
      statusEl.textContent = '¡Acertaste!';
    } else {
      lives -= 1;
      key?.classList.add('hangman__key--miss');
      sfx.wrong();
      statusEl.textContent = 'Esa letra no está…';
    }
    livesEl.textContent = '❤️'.repeat(Math.max(0, lives)) + '🖤'.repeat(Math.max(0, livesMax - lives));
    livesEl.setAttribute('aria-label', `Vidas restantes: ${Math.max(0, lives)} de ${livesMax}`);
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
    alphabetEl.querySelectorAll('button').forEach((button) => (button.disabled = true));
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
      renderResults(stage, game, {
        score,
        won,
        newBest: result.isBest,
        rows: [
          { label: 'Vidas restantes', value: `${Math.max(0, lives)}/${livesMax}` },
          { label: 'Dificultad', value: getDifficulty().label },
        ],
      }, result.unlocked, { onReplay: () => navigate(`/game/${game.id}`) });
    }, 1800);
  }

  function onKeyDown(event) {
    const letter = normalizeLetter(event.key);
    if (letter.length === 1 && ALPHABET.includes(letter)) {
      guess(letter);
    }
  }
  window.addEventListener('keydown', onKeyDown);

  renderWord();

  return {
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
    },
  };
}
