import { getProfile, getSettings, getState, recordResult } from "../core/store.js";
import { saveScore } from "./leaderboard.js";
import { evaluateAchievements } from "./achievements.js";
import { AVAILABLE_GAMES } from "../data/games.js";
import { showToast } from "../ui/toast.js";

/**
 * Common end-of-session flow: stats + leaderboard + achievements.
 * Returns { unlocked, isBest }.
 */
export function finishGame(
  gameId,
  {
    score = 0,
    won = false,
    perfect = false,
    streak = 0,
    livesLeft = 0,
    livesMax = 0,
    timeLeftPct = 0,
  } = {}
) {
  const { isBest } = recordResult(gameId, { score, won, perfect });
  saveScore(gameId, score, getProfile().name);

  const context = {
    gameId,
    score,
    won,
    perfect,
    streak,
    livesLeft,
    livesMax,
    timeLeftPct,
    difficulty: getSettings().difficulty,
    gamesPlayed: Object.keys(getState().stats).length,
    totalGames: AVAILABLE_GAMES.length,
  };

  const unlocked = evaluateAchievements(context);
  for (const achievement of unlocked) {
    showToast(`Insignia desbloqueada: <strong>${achievement.title}</strong>`, {
      icon: achievement.icon,
      tone: "badge",
      duration: 4500,
    });
  }

  return { unlocked, isBest };
}
