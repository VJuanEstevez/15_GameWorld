import { GAME_ICONS as ICONS } from './icons.js';
/**
 * GameWorld catalog. `engine` selects how the game view mounts the game:
 * quiz | memory | hangman | word-search | sudoku | tetris | invaders | puzzle.
 * Colors are the per-game accents used by the flip cards.
 */
export const GAMES = [
  { id: 'tetris', name: 'Tetris', icon: ICONS['tetris'], engine: 'tetris', tagline: 'Encaja las piezas y limpia líneas.', color: 'violet', description: 'El clásico de bloques que caen. Sube de nivel línea a línea.' },
  { id: 'flags', name: 'Adivina la bandera', icon: ICONS['flags'], engine: 'quiz', dataset: 'flags', tagline: '¿Reconoces las banderas del mundo?', color: 'coral', description: 'Mira la bandera y elige el país correcto entre las opciones.' },
  { id: 'space-invaders', name: 'Space Invaders', icon: ICONS['space-invaders'], engine: 'invaders', tagline: 'Defiende la Tierra de los invasores.', color: 'teal', description: 'Arcade de naves: dispara a los aliens antes de que aterricen.' },
  { id: 'memory', name: 'Memory', icon: ICONS['memory'], engine: 'memory', tagline: 'Encuentra todas las parejas girando cartas.', color: 'sky', description: 'Voltea las cartas y empareja cuadros, animales y otros dibujos.' },
  { id: 'word-search', name: 'Sopa de letras', icon: ICONS['word-search'], engine: 'word-search', tagline: 'Encuentra las palabras escondidas.', color: 'lime', description: 'Busca palabras en la sopa: selecciona la primera y la última letra.' },
  { id: 'sudoku', name: 'Sudoku', icon: ICONS['sudoku'], engine: 'sudoku', tagline: 'Completa la rejilla sin repetir números.', color: 'amber', description: 'Lógica numérica con tres niveles y temporizador.' },
  { id: 'historical-figures', name: 'Personajes históricos', icon: ICONS['historical-figures'], engine: 'quiz', dataset: 'historicalFigures', tagline: '¿Quién es este personaje del pasado?', color: 'amber', description: 'Observa el retrato y acierta qué personaje histórico es.' },
  { id: 'monuments', name: '¿Qué monumento es?', icon: ICONS['monuments'], engine: 'quiz', dataset: 'monuments', tagline: 'Viaja por el mundo sin moverte.', color: 'violet', description: 'Adivina el monumento que aparece en la foto.' },
  { id: 'language', name: 'Palabras lengua', icon: ICONS['language'], engine: 'quiz', dataset: 'language', tagline: 'Ortografía, sinónimos y trampas.', color: 'pink', description: 'Preguntas de ortografía, sinónimos y vocabulario de la lengua.' },
  { id: 'inventors', name: '¿Quién soy?', icon: ICONS['inventors'], engine: 'quiz', dataset: 'inventors', tagline: 'Descubre al inventor por sus pistas.', color: 'teal', description: 'Pistas sobre la vida y las creaciones de grandes inventores.' },
  { id: 'french', name: 'Práctica francés', icon: ICONS['french'], engine: 'quiz', dataset: 'french', tagline: 'Vocabulario francés con imágenes.', color: 'sky', description: 'Traduce al francés palabras ilustradas con dibujos.' },
  { id: 'paintings', name: '¿Qué cuadro es?', icon: ICONS['paintings'], engine: 'quiz', dataset: 'paintings', tagline: 'Obras maestras del arte universal.', color: 'pink', description: 'Contempla el cuadro y elige el título correcto.' },
  { id: 'country-puzzle', name: 'Puzzle de países', icon: ICONS['country-puzzle'], engine: 'puzzle', tagline: 'Arrastra las banderas a su país.', color: 'coral', description: 'Arrastra cada bandera al país que le corresponde.' },
  { id: 'hangman', name: 'Ahorcado', icon: ICONS['hangman'], engine: 'hangman', tagline: 'Adivina la palabra letra a letra.', color: 'lime', description: 'El clásico ahorcado con palabras de la lengua y pistas.' },
];

export const AVAILABLE_GAMES = GAMES;

export function getGameById(id) {
  return GAMES.find((game) => game.id === id);
}
