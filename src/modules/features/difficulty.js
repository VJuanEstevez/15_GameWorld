import { getSettings } from "../core/store.js";

export const DIFFICULTIES = {
  easy: {
    key: "easy",
    label: "Fácil",
    description: "Más tiempo, menos opciones. Ideal para empezar.",
    quiz: { rounds: 5, baseOptions: 3, baseTime: 30 },
    memory: { pairs: 6, time: 120 },
    hangman: { lives: 8 },
  },
  normal: {
    key: "normal",
    label: "Normal",
    description: "El equilibrio justo entre reto y diversión.",
    quiz: { rounds: 7, baseOptions: 4, baseTime: 20 },
    memory: { pairs: 8, time: 100 },
    hangman: { lives: 6 },
  },
  hard: {
    key: "hard",
    label: "Difícil",
    description: "Poco tiempo, muchas opciones. Solo para expertos.",
    quiz: { rounds: 9, baseOptions: 5, baseTime: 12 },
    memory: { pairs: 10, time: 80 },
    hangman: { lives: 5 },
  },
};

export const DIFFICULTY_KEYS = ["easy", "normal", "hard"];

export function getDifficultyKey() {
  const { difficulty } = getSettings();
  return DIFFICULTY_KEYS.includes(difficulty) ? difficulty : "easy";
}

export function getDifficulty() {
  return DIFFICULTIES[getDifficultyKey()];
}
