import { addScore as persistScore, getState } from "../core/store.js";
import { formatDate } from "../core/utils.js";
import { GAMES } from "../data/games.js";

export function saveScore(gameId, score, playerName) {
  persistScore(gameId, score, playerName);
}

/** All entries, optionally filtered by game, sorted by score (desc). */
export function getScores(gameId = null) {
  const entries = getState().leaderboard;
  return gameId ? entries.filter((entry) => entry.gameId === gameId) : entries;
}

/** Formatted rows ready to render in the leaderboard table. */
export function getScoreRows(gameId = null) {
  return getScores(gameId)
    .slice(0, 20)
    .map((entry, index) => ({
      rank: index + 1,
      game: GAMES.find((game) => game.id === entry.gameId),
      playerName: entry.playerName,
      score: entry.score,
      date: formatDate(entry.date),
    }));
}
