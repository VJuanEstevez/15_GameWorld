import { getDifficulty } from "../features/difficulty.js";
import { finishGame } from "../features/session.js";
import { createCountdown } from "../ui/countdown.js";
import { createFlipCard } from "../ui/flip-card.js";
import { renderResults } from "../ui/results.js";
import { sfx } from "../ui/sound.js";
import { navigate } from "../core/router.js";
import { MEMORY_THEMES, buildDeck } from "../data/memory-themes.js";

/** Board side per phase: 2x2, then 4x4, 6x6 and finally 8x8. */
const PHASES = [2, 4, 6, 8];
const TOTAL_PAIRS = PHASES.reduce((sum, side) => sum + (side * side) / 2, 0);

export function mountMemory(stage, game) {
  let activeCountdown = null;
  let activeTimers = [];
  stage.innerHTML = "";

  const toolbar = document.createElement("div");
  toolbar.className = "memory-themes";
  toolbar.innerHTML = `<h2>Elige un tema</h2>`;
  stage.append(toolbar);

  for (const theme of MEMORY_THEMES) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn--secondary";
    button.textContent = theme.name;
    button.addEventListener("click", () => start(theme));
    toolbar.append(button);
  }

  function start(theme) {
    const { time } = getDifficulty().memory;
    let phaseIndex = 0;
    let phasePairs = 0;
    let phaseMatched = 0;
    let totalMatched = 0;
    let moves = 0;
    let flipped = [];
    let lockBoard = false;
    let deck = [];
    let timers = [];
    let phaseHeader = null;
    let grid = null;

    stage.innerHTML = "";

    const countdown = createCountdown({ seconds: time, onFinish: () => end(false) });
    const countdownRow = document.createElement("div");
    countdownRow.className = "countdown-row";
    countdownRow.append(countdown.el);
    stage.append(countdownRow);

    const header = document.createElement("div");
    header.className = "memory-toolbar";
    header.innerHTML = `
      <h2>Tema: ${theme.name}</h2>
      <p class="memory-toolbar__stat" data-stat="phase"></p>
      <p class="memory-toolbar__stat" data-stat="pairs">Parejas: 0/0</p>
      <p class="memory-toolbar__stat" data-stat="moves">Movimientos: 0</p>`;
    stage.append(header);
    phaseHeader = header.querySelector('[data-stat="phase"]');

    grid = document.createElement("ul");
    grid.className = "memory-grid";
    stage.append(grid);

    setupPhase();

    function setupPhase() {
      const side = PHASES[phaseIndex];
      phasePairs = (side * side) / 2;
      phaseMatched = 0;
      flipped = [];
      lockBoard = false;
      deck = buildDeck(theme, phasePairs);

      grid.innerHTML = "";
      grid.style.setProperty("--cols", side);
      phaseHeader.textContent = `Fase ${phaseIndex + 1}/${PHASES.length} · ${side}×${side}`;
      updateStats();

      for (const card of deck) {
        const item = document.createElement("li");
        const flipCard = createFlipCard({
          frontHtml: '<span class="memory-card__cover" aria-hidden="true">?</span>',
          backHtml: `<img class="memory-card__img" src="${card.src}" alt="${card.alt}" loading="eager" referrerpolicy="no-referrer" decoding="async">`,
          className: "memory-card",
          onToggle: (isFlipped) => handleFlip(flipCard, card, isFlipped),
        });
        item.append(flipCard);
        grid.append(item);
      }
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
        if (first.card.src === second.card.src && first.cardEl !== second.cardEl) {
          first.cardEl.disabled = true;
          second.cardEl.disabled = true;
          first.cardEl.classList.add("is-matched");
          second.cardEl.classList.add("is-matched");
          phaseMatched += 1;
          totalMatched += 1;
          flipped = [];
          updateStats();
          sfx.correct();
          if (phaseMatched === phasePairs) completePhase();
        } else {
          lockBoard = true;
          timers.push(
            setTimeout(() => {
              unflip(first.cardEl);
              unflip(second.cardEl);
              flipped = [];
              lockBoard = false;
              sfx.wrong();
            }, 750)
          );
        }
      }
    }

    function completePhase() {
      if (phaseIndex === PHASES.length - 1) {
        end(true);
        return;
      }
      phaseIndex += 1;
      lockBoard = true;
      timers.push(
        setTimeout(() => {
          sfx.badge();
          setupPhase();
        }, 650)
      );
    }

    function unflip(cardEl) {
      cardEl.classList.remove("is-flipped");
      cardEl.setAttribute("aria-pressed", "false");
    }

    function updateStats() {
      header.querySelector('[data-stat="pairs"]').textContent =
        `Parejas: ${phaseMatched}/${phasePairs}`;
      header.querySelector('[data-stat="moves"]').textContent = `Movimientos: ${moves}`;
    }

    function end(won) {
      countdown.stop();
      timers.forEach(clearTimeout);
      timers = [];
      const remainingPct = won ? countdown.remaining / time : 0;
      const score = won
        ? Math.max(100, 500 + Math.round(remainingPct * 400) - moves * 3)
        : Math.max(0, totalMatched * 40);

      const result = finishGame(game.id, {
        score,
        won,
        perfect: won && moves === TOTAL_PAIRS,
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
            { label: "Parejas", value: `${totalMatched}/${TOTAL_PAIRS}` },
            { label: "Fase alcanzada", value: phaseIndex + 1 },
            { label: "Movimientos", value: moves },
            { label: "Dificultad", value: getDifficulty().label },
          ],
        },
        result.unlocked,
        { onReplay: () => navigate(`/game/${game.id}`) }
      );
    }

    countdown.start();
    activeCountdown = countdown;
    activeTimers = timers;
  }

  return {
    destroy() {
      activeCountdown?.stop();
      activeTimers.forEach(clearTimeout);
      stage.innerHTML = "";
    },
  };
}
