import { getDifficulty } from '../features/difficulty.js';
import { finishGame } from '../features/session.js';
import { createCountdown } from '../ui/countdown.js';
import { createCommonsImage } from '../data/commons.js';
import { renderResults } from '../ui/results.js';
import { sfx, speak } from '../ui/sound.js';
import { navigate } from '../core/router.js';

const OPTION_CAP = 5;

export function mountQuiz(stage, game, dataset) {
  const difficulty = getDifficulty().quiz;
  let session = null;
  let feedbackTimer = null;
  let countdown = null;

  start();

  function start() {
    session = {
      questions: dataset.buildQuestions(difficulty.rounds, difficulty.baseOptions),
      index: 0,
      score: 0,
      correct: 0,
      streak: 0,
      maxStreak: 0,
      timeLeftSum: 0,
      timeTotalSum: 0,
    };
    renderQuestion();
  }

  function currentRoundConfig() {
    return {
      optionCount: Math.min(difficulty.baseOptions + Math.floor(session.index / 2), OPTION_CAP),
      time: Math.max(6, difficulty.baseTime - session.index * 2),
    };
  }

  function renderQuestion() {
    stage.innerHTML = '';
    const question = session.questions[session.index];
    const round = currentRoundConfig();

    countdown = createCountdown({
      seconds: round.time,
      onFinish: () => answer(null, true),
    });

    const countdownRow = document.createElement('div');
    countdownRow.className = 'countdown-row';
    countdownRow.append(countdown.el);
    stage.append(countdownRow);

    const media = renderMedia(question);

    const prompt = document.createElement('h3');
    prompt.className = 'quiz-prompt';
    prompt.textContent = question.prompt;

    const optionsList = document.createElement('ul');
    optionsList.className = 'quiz-options';
    question.options.forEach((option, optionIndex) => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'quiz-option';
      button.textContent = option;
      button.addEventListener('click', () => answer(optionIndex, false));
      item.append(button);
      optionsList.append(item);
    });

    const clues = question.media?.type === 'clues' ? buildCluesBlock(question) : null;

    if (media && question.media?.type === 'commons') {
      // Image quizzes: bigger picture with the answers stacked on its right.
      const layout = document.createElement('div');
      layout.className = 'quiz-split';
      const mediaColumn = document.createElement('div');
      mediaColumn.className = 'quiz-split__media';
      const contentColumn = document.createElement('div');
      contentColumn.className = 'quiz-split__content';
      mediaColumn.append(media);
      if (clues) contentColumn.append(clues);
      contentColumn.append(optionsList);
      layout.append(mediaColumn, contentColumn);
      stage.append(prompt, layout);
    } else {
      if (media) stage.append(media);
      stage.append(prompt);
      if (clues) stage.append(clues);
      stage.append(optionsList);
    }

    optionsList.querySelectorAll('button')[0].focus();

    countdown.start();
  }

  function buildCluesBlock(question) {
    const block = document.createElement('div');
    block.className = 'quiz-clue';
    block.innerHTML = `
      <ul class="quiz-clue__list" style="list-style:none;padding:0">
        <li class="quiz-clue__item">Pista 1: ${question.media.clues[0]}</li>
      </ul>
      <button type="button" class="btn btn--small btn--ghost quiz-clue__more">💡 Pista adicional (−5 s)</button>`;
    block.querySelector('.quiz-clue__more').addEventListener('click', (event) => {
      const shown = block.querySelectorAll('.quiz-clue__item').length;
      const clue = question.media.clues[shown];
      if (!clue) {
        event.target.disabled = true;
        return;
      }
      const item = document.createElement('li');
      item.className = 'quiz-clue__item';
      item.textContent = `Pista ${shown + 1}: ${clue}`;
      block.querySelector('ul').append(item);
      countdown.addPenalty(5);
      if (shown + 1 >= question.media.clues.length) event.target.disabled = true;
    });
    return block;
  }

  /** Build the media block of a question, or null when it has no visual media. */
  function renderMedia(question) {
    const mediaType = question.media?.type;
    if (!mediaType || mediaType === 'clues') return null;

    const media = document.createElement('div');
    media.className = 'quiz-media';
    if (mediaType === 'image') {
      const img = document.createElement('img');
      img.className = 'quiz-media__image';
      img.src = question.media.src;
      img.alt = question.media.alt;
      img.loading = 'eager';
      img.addEventListener('error', () => {
        media.innerHTML = '<p class="quiz-media__emoji" role="img" aria-label="Imagen no disponible">🖼️</p>';
      });
      media.append(img);
    } else if (mediaType === 'commons') {
      media.append(
        createCommonsImage(question.media.file, {
          width: 700,
          alt: question.media.alt,
          fallbackEmoji: question.media.fallbackEmoji ?? '🖼️',
        }),
      );
    } else if (mediaType === 'emoji') {
      const emoji = document.createElement('p');
      emoji.className = 'quiz-media__emoji';
      emoji.setAttribute('role', 'img');
      emoji.setAttribute('aria-label', question.media.alt);
      emoji.textContent = question.media.emoji;
      media.append(emoji);
    } else {
      return null;
    }
    return media;
  }

  function answer(optionIndex, timedOut) {
    countdown.stop();
    const question = session.questions[session.index];
    const buttons = [...stage.querySelectorAll('.quiz-option')];
    buttons.forEach((button) => (button.disabled = true));

    const isCorrect = !timedOut && optionIndex === question.answerIndex;

    // French practice: pronounce the correct word as soon as an option is picked.
    if (game.id === 'french' && !timedOut) speak(question.options[question.answerIndex], 'fr-FR');

    if (isCorrect) {
      session.streak += 1;
      session.maxStreak = Math.max(session.maxStreak, session.streak);
      session.correct += 1;
      session.score += 100 + Math.round(countdown.remaining) * 2 + session.streak * 10;
      buttons[optionIndex].classList.add('quiz-option--correct');
      sfx.correct();
    } else {
      session.streak = 0;
      if (!timedOut) buttons[optionIndex].classList.add('quiz-option--wrong');
      buttons[question.answerIndex].classList.add('quiz-option--missed');
      sfx.wrong();
    }
    session.timeLeftSum += Math.max(0, countdown.remaining);
    session.timeTotalSum += currentRoundConfig().time;

    headerStatsUpdate();
    if (question.fact) {
      const fact = document.createElement('p');
      fact.className = 'quiz-fact';
      fact.textContent = timedOut ? `⏰ ¡Se acabó el tiempo! ${question.fact}` : question.fact;
      stage.append(fact);
    }

    feedbackTimer = setTimeout(nextQuestion, question.fact ? 2600 : 1300);
  }

  function headerStatsUpdate() {
    const stats = stage.querySelector('.quiz-topbar__stats');
    if (stats) stats.innerHTML = `<span title="Puntuación">⭐ ${session.score}</span><span title="Racha de aciertos">🔥 ${session.streak}</span>`;
  }

  function nextQuestion() {
    session.index += 1;
    if (session.index < session.questions.length) renderQuestion();
    else finish();
  }

  function finish() {
    const total = session.questions.length;
    const result = finishGame(game.id, {
      score: session.score,
      won: session.correct >= Math.ceil(total * 0.6),
      perfect: session.correct === total,
      streak: session.maxStreak,
      timeLeftPct: session.timeTotalSum > 0 ? session.timeLeftSum / session.timeTotalSum : 0,
    });

    renderResults(stage, game, {
      score: session.score,
      won: session.correct >= Math.ceil(total * 0.6),
      newBest: result.isBest,
      rows: [
        { label: 'Aciertos', value: `${session.correct}/${total}` },
        { label: 'Mejor racha', value: session.maxStreak },
        { label: 'Dificultad', value: getDifficulty().label },
      ],
    }, result.unlocked, { onReplay: () => navigate(`/game/${game.id}`) });
  }

  return {
    destroy() {
      clearTimeout(feedbackTimer);
      countdown?.stop();
    },
  };
}
