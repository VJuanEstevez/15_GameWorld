import { GAMES } from "../data/games.js";
import { mountQuiz } from "./quiz.js";
import { mountMemory } from "./memory.js";
import { mountHangman } from "./hangman.js";
import { mountWordSearch } from "./word-search.js";
import { mountSudoku } from "./sudoku.js";
import { mountTetris } from "./tetris.js";
import { mountInvaders } from "./invaders.js";
import { mountPuzzle } from "./country-puzzle.js";
import { mountMath } from "./math.js";
import { mountArkanoid } from "./arkanoid.js";
import { mountSnake } from "./snake.js";
import { mountMahjong } from "./mahjong.js";
import { mountWordle } from "./wordle.js";
import { mountMinesweeper } from "./minesweeper.js";
import { mountBattleship } from "./battleship.js";
import { mountPacman } from "./pacman.js";
import { mountLettersNumbers } from "./letters-numbers.js";
import * as flagsDataset from "../data/flags.js";
import * as monumentsDataset from "../data/monuments.js";
import * as paintingsDataset from "../data/paintings.js";
import * as figuresDataset from "../data/historical-figures.js";
import * as languageDataset from "../data/language.js";
import * as inventorsDataset from "../data/inventors.js";
import * as frenchDataset from "../data/french.js";
import * as geographyDataset from "../data/geography.js";
import * as polysemyDataset from "../data/polysemy.js";

const DATASETS = {
  flags: flagsDataset,
  monuments: monumentsDataset,
  paintings: paintingsDataset,
  historicalFigures: figuresDataset,
  language: languageDataset,
  inventors: inventorsDataset,
  french: frenchDataset,
  geography: geographyDataset,
  polysemy: polysemyDataset,
};

const ENGINES = {
  quiz: mountQuiz,
  memory: mountMemory,
  hangman: mountHangman,
  "word-search": mountWordSearch,
  sudoku: mountSudoku,
  tetris: mountTetris,
  invaders: mountInvaders,
  puzzle: mountPuzzle,
  math: mountMath,
  arkanoid: mountArkanoid,
  snake: mountSnake,
  mahjong: mountMahjong,
  wordle: mountWordle,
  minesweeper: mountMinesweeper,
  battleship: mountBattleship,
  pacman: mountPacman,
  lettersNumbers: mountLettersNumbers,
};

export function getGame(id) {
  return GAMES.find((game) => game.id === id) ?? null;
}

/** Resolve the playable runtime of a game: { game, mount, dataset } or null if unavailable. */
export function getGameRuntime(id) {
  const game = getGame(id);
  if (!game) return null;
  const mount = ENGINES[game.engine];
  if (!mount) return null;
  const dataset = game.dataset ? DATASETS[game.dataset] : null;
  return { game, mount, dataset };
}
