const STORAGE_KEY = "gameworld:v1";

const defaults = {
  profile: { name: "Jugador", avatar: "🦊" },
  settings: { difficulty: "easy", sound: true, countdown: true, theme: "light" },
  stats: {},
  achievements: {},
  leaderboard: [],
  onboarding: { seen: false, completed: false },
};

let state = load();
const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaults);
    const saved = JSON.parse(raw);
    return {
      profile: { ...structuredClone(defaults.profile), ...saved.profile },
      settings: { ...structuredClone(defaults.settings), ...saved.settings },
      stats: saved.stats ?? {},
      achievements: saved.achievements ?? {},
      leaderboard: Array.isArray(saved.leaderboard) ? saved.leaderboard : [],
      onboarding: { ...structuredClone(defaults.onboarding), ...saved.onboarding },
    };
  } catch {
    return structuredClone(defaults);
  }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  for (const listener of listeners) listener(state);
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getState() {
  return state;
}

export function getProfile() {
  return state.profile;
}

export function setProfile(patch) {
  state.profile = { ...state.profile, ...patch };
  if (typeof state.profile.name === "string") {
    // Basic sanitization: no HTML injection through the player name.
    state.profile.name =
      state.profile.name.replace(/[<>&"']/g, "").trim() ||
      state.profile.name.replace(/[<>&"']/g, "");
  }
  save();
}

export function getSettings() {
  return state.settings;
}

export function setSettings(patch) {
  state.settings = { ...state.settings, ...patch };
  save();
}

const emptyStats = () => ({
  played: 0,
  wins: 0,
  best: 0,
  totalScore: 0,
  perfects: 0,
  lastPlayed: null,
});

export function getGameStats(gameId) {
  return state.stats[gameId] ?? emptyStats();
}

export function recordResult(gameId, { score = 0, won = false, perfect = false }) {
  const current = state.stats[gameId] ?? emptyStats();
  const isBest = score > current.best;
  state.stats[gameId] = {
    ...current,
    played: current.played + 1,
    wins: current.wins + (won ? 1 : 0),
    best: Math.max(current.best, score),
    totalScore: current.totalScore + score,
    perfects: current.perfects + (perfect ? 1 : 0),
    lastPlayed: Date.now(),
  };
  save();
  return { isBest, stats: state.stats[gameId] };
}

export function unlockAchievement(id) {
  if (state.achievements[id]) return false;
  state.achievements[id] = { unlockedAt: Date.now() };
  save();
  return true;
}

export function addScore(gameId, score, playerName) {
  state.leaderboard.push({ gameId, score, playerName, date: Date.now() });
  state.leaderboard.sort((a, b) => b.score - a.score);
  state.leaderboard = state.leaderboard.slice(0, 200);
  save();
}

export function setOnboarding(patch) {
  state.onboarding = { ...state.onboarding, ...patch };
  save();
}

export function resetAll() {
  state = structuredClone(defaults);
  save();
}
