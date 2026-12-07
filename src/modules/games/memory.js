import { getDifficulty } from '../features/difficulty.js';
import { finishGame } from '../features/session.js';
import { createCountdown } from '../ui/countdown.js';
import { createFlipCard } from '../ui/flip-card.js';
import { renderResults } from '../ui/results.js';
import { sfx } from '../ui/sound.js';
import { navigate } from '../core/router.js';
import { MEMORY_THEMES, buildDeck } from '../data/memory-themes.js';

export function mountMemory(stage, game) {
  let activeCountdown = null;
  let activeTimers = [];
  stage.innerHTML = '';

  const toolbar = document.createElement('div');
  toolbar.className = 'memory-themes';
  toolbar.innerHTML = `<h2>Elige un tema</h2>`;
  stage.append(toolbar);

  for (const theme of MEMORY_THEMES) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn--secondary';
    button.textContent = theme.name;
    button.addEventListener('click', () => start(theme));
    toolbar.append(button);
  }

  function start(theme) {
    const { pairs, time } = getDifficulty().memory;
    const deck = buildDeck(theme, pairs);
    let flipped = [];
    let matchedCount = 0;
    let moves = 0;
    let lockBoard = false;
    let countdown = null;
    let timers = [];

    stage.innerHTML = '';

    countdown = createCountdown({
      seconds: time,
      onFinish: () => end(false),
    });

    const countdownRow = document.createElement('div');
    countdownRow.className = 'countdown-row';
    countdownRow.append(countdown.el);
    stage.append(countdownRow);

    const header = document.createElement('div');
    header.className = 'memory-toolbar';
    header.innerHTML = `
      <h2>Tema: ${theme.name}</h2>
      <p class="memory-toolbar__stat" data-stat="pairs">Parejas: 0/${pairs}</p>
      <p class="memory-toolbar__stat" data-stat="moves">Movimientos: 0</p>
      <a class="btn btn--small btn--ghost" href="#/">Salir</a>`;
    stage.append(header);

    const grid = document.createElement('ul');
    grid.className = 'memory-grid';
    grid.style.setProperty('--cols', columnsFor(deck.length));
    stage.append(grid);

    for (const card of deck) {
      const item = document.createElement('li');
      const flipCard = createFlipCard({
        frontHtml: '<span class="memory-card__cover" aria-hidden="true">?</span>',
        backHtml: `<img class="memory-card__img" src="${card.src}" alt="${card.alt}" loading="eager" referrerpolicy="no-referrer" decoding="async">`,
        className: 'memory-card',
        onToggle: (isFlipped) => handleFlip(flipCard, card, isFlipped),
      });
      item.append(flipCard);
      grid.append(item);
    }

    function columnsFor(cardCount) {
      if (cardCount <= 12) return 4;
      if (cardCount <= 16) return 4;
      if (cardCount <= 20) return 5;
      return 6;
    }

    function handleFlip(cardEl, card, isFlipped) {
      // Clicking a face-up card again turns it back down (deselect).
      if (!isFlipped) {
        flipped = flipped.filter((entry) => entry.cardEl !== cardEl);
        return;
      }
      if (lockBoard || cardEl.disabled) {
        // Revert the visual flip: locked/matched cards must stay face down.
        unflip(cardEl);
        return;
      }
      sfx.flip();
      flipped.push({ cardEl, card });

      if (flipped.length === 2) {
        moves += 1;
        updateStats();
        const [first, second] = flipped;
        if (first.card.pairIndex === second.card.pairIndex && first.cardEl !== second.cardEl) {
          first.cardEl.disabled = true;
          second.cardEl.disabled = true;
          first.cardEl.classList.add('is-matched');
          second.cardEl.classList.add('is-matched');
          matchedCount += 1;
          flipped = [];
          updateStats();
          sfx.correct();
          if (matchedCount === deck.length / 2) end(true);
        } else {
          lockBoard = true;
          timers.push(setTimeout(() => {
            unflip(first.cardEl);
            unflip(second.cardEl);
            flipped = [];
            lockBoard = false;
            sfx.wrong();
          }, 750));
        }
      }
    }

    function unflip(cardEl) {
      cardEl.classList.remove('is-flipped');
      cardEl.setAttribute('aria-pressed', 'false');
    }

    function updateStats() {
      header.querySelector('[data-stat="pairs"]').textContent = `Parejas: ${matchedCount}/${deck.length / 2}`;
      header.querySelector('[data-stat="moves"]').textContent = `Movimientos: ${moves}`;
    }

    function end(won) {
      countdown.stop();
      timers.forEach(clearTimeout);
      timers = [];
      const remainingPct = won ? countdown.remaining / time : 0;
      const score = won
        ? Math.max(100, 500 + Math.round(remainingPct * 400) - moves * 5)
        : Math.max(0, matchedCount * 50);

      const result = finishGame(game.id, {
        score,
        won,
        perfect: won && moves === deck.length / 2,
        timeLeftPct: remainingPct,
      });

      renderResults(stage, game, {
        score,
        won,
        newBest: result.isBest,
        rows: [
          { label: 'Parejas', value: `${matchedCount}/${deck.length / 2}` },
          { label: 'Movimientos', value: moves },
          { label: 'Dificultad', value: getDifficulty().label },
        ],
      }, result.unlocked, { onReplay: () => navigate(`/game/${game.id}`) });
    }

    countdown.start();
    activeCountdown = countdown;
    activeTimers = timers;
  }

  return {
    destroy() {
      activeCountdown?.stop();
      activeTimers.forEach(clearTimeout);
      stage.innerHTML = '';
    },
  };
}
