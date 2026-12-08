import { unlockAchievement, getState } from "../core/store.js";

/**
 * Achievement rules. `check(context)` receives the finished-session context:
 * { gameId, score, won, perfect, streak, livesLeft, livesMax, timeLeftPct,
 *   difficulty, gamesPlayed, totalGames }
 */
export const ACHIEVEMENTS = [
  {
    id: "first-win",
    icon: "🏅",
    title: "Primer triunfo",
    description: "Gana tu primera partida en GameWorld.",
    check: (ctx) => ctx.won,
  },
  {
    id: "quiz-perfect",
    icon: "🎯",
    title: "Impecable",
    description: "Termina un quiz sin ningún fallo.",
    check: (ctx) => ctx.perfect,
  },
  {
    id: "streak-5",
    icon: "🔥",
    title: "En racha",
    description: "Acierta 5 preguntas seguidas.",
    check: (ctx) => ctx.streak >= 5,
  },
  {
    id: "streak-10",
    icon: "☄️",
    title: "Imparable",
    description: "Acierta 10 preguntas seguidas.",
    check: (ctx) => ctx.streak >= 10,
  },
  {
    id: "memory-hard",
    icon: "🧠",
    title: "Memoria de elefante",
    description: "Gana una partida de Memoria en modo difícil.",
    check: (ctx) => ctx.gameId === "memory" && ctx.won && ctx.difficulty === "hard",
  },
  {
    id: "hangman-flawless",
    icon: "❤️",
    title: "Sin un rasguño",
    description: "Gana al Ahorcado sin perder ninguna vida.",
    check: (ctx) =>
      ctx.gameId === "hangman" && ctx.won && ctx.livesMax > 0 && ctx.livesLeft === ctx.livesMax,
  },
  {
    id: "explorer-5",
    icon: "🧭",
    title: "Explorador",
    description: "Juega a 5 juegos distintos.",
    check: (ctx) => ctx.gamesPlayed >= 5,
  },
  {
    id: "explorer-all",
    icon: "🌍",
    title: "Coleccionista mundial",
    description: "Juega a todos los juegos disponibles.",
    check: (ctx) => ctx.totalGames > 0 && ctx.gamesPlayed >= ctx.totalGames,
  },
  {
    id: "score-1500",
    icon: "💎",
    title: "Mano de oro",
    description: "Consigue 1.500 puntos en una sola partida.",
    check: (ctx) => ctx.score >= 1500,
  },
  {
    id: "speed-win",
    icon: "⚡",
    title: "Contrarreloj",
    description: "Gana una partida con más de la mitad del tiempo restante.",
    check: (ctx) => ctx.won && ctx.timeLeftPct > 0.5,
  },
];

/** Evaluate all rules and unlock the ones that pass. Returns newly unlocked achievements. */
export function evaluateAchievements(context) {
  const unlocked = [];
  for (const achievement of ACHIEVEMENTS) {
    if (getState().achievements[achievement.id]) continue;
    try {
      if (achievement.check(context)) {
        if (unlockAchievement(achievement.id)) unlocked.push(achievement);
      }
    } catch {
      /* a broken rule must never break the game flow */
    }
  }
  return unlocked;
}

export function getUnlockedIds() {
  return Object.keys(getState().achievements);
}
