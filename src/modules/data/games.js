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
  { id: 'language', name: 'Palabras lengua', icon: ICONS['language'], engine: 'quiz', dataset: 'language', tagline: 'Cuatro minijuegos de lengua.', color: 'pink', description: 'Sinónimos y antónimos, acentos, prefijos y sufijos, y tipos de palabras.' },
  { id: 'inventors', name: '¿Quién soy?', icon: ICONS['inventors'], engine: 'quiz', dataset: 'inventors', tagline: 'Descubre al inventor por sus pistas.', color: 'teal', description: 'Pistas sobre la vida y las creaciones de grandes inventores.' },
  { id: 'french', name: 'Práctica francés', icon: ICONS['french'], engine: 'quiz', dataset: 'french', tagline: 'Vocabulario francés con imágenes.', color: 'sky', description: 'Traduce al francés palabras ilustradas con dibujos.' },
  { id: 'paintings', name: '¿Qué cuadro es?', icon: ICONS['paintings'], engine: 'quiz', dataset: 'paintings', tagline: 'Obras maestras del arte universal.', color: 'pink', description: 'Contempla el cuadro y elige el título correcto.' },
  { id: 'country-puzzle', name: 'Puzzle de países', icon: ICONS['country-puzzle'], engine: 'puzzle', tagline: 'Arrastra las banderas a su país.', color: 'coral', description: 'Arrastra cada bandera al país que le corresponde.' },
  { id: 'polysemy', name: 'Palabra polisémica', icon: ICONS['polysemy'], engine: 'quiz', dataset: 'polysemy', tagline: 'Una palabra, dos significados.', color: 'pink', description: 'Encuentra la palabra que encaja con dos definiciones a la vez.' },
  { id: 'letters-numbers', name: 'Cifras y letras', icon: ICONS['lettersNumbers'], engine: 'lettersNumbers', tagline: 'Combina números o forma palabras.', color: 'violet', description: 'Al estilo del programa: alcanza el objetivo con números o encuentra la mejor palabra.' },
  { id: 'wordle', name: 'Wordle', icon: ICONS['wordle'], engine: 'wordle', tagline: 'Adivina la palabra en 6 intentos.', color: 'lime', description: 'Escribe palabras de 5 letras y descubre la secreta por pistas de color.' },
  { id: 'minesweeper', name: 'Buscaminas', icon: ICONS['minesweeper'], engine: 'minesweeper', tagline: 'Despeja el campo sin pisar minas.', color: 'coral', description: 'Abre casillas con cuidado y marca las minas con banderas.' },
  { id: 'battleship', name: 'Hundir la flota', icon: ICONS['battleship'], engine: 'battleship', tagline: 'Hunde todos los barcos enemigos.', color: 'sky', description: 'Dispara a la flota rival antes de que hunda la tuya.' },
  { id: 'pacman', name: 'Pac-Man', icon: ICONS['pacman'], engine: 'pacman', tagline: 'Come puntos y huye de los fantasmas.', color: 'amber', description: 'Laberinto clásico: come toda la comida sin que te atrapen.' },
  { id: 'snake', name: 'Snake', icon: ICONS['snake'], engine: 'snake', tagline: 'Come y crece sin chocarte.', color: 'lime', description: 'La serpiente clásica: come, crece y evita las paredes y tu cola.' },
  { id: 'mahjong', name: 'Mahjong', icon: ICONS['mahjong'], engine: 'mahjong', tagline: 'Empareja fichas libres.', color: 'violet', description: 'Solitario de mahjong: empareja fichas iguales que estén libres.' },
  { id: 'mental-math', name: 'Cálculo mental', icon: ICONS['math'], engine: 'math', tagline: 'Resuelve operaciones con paréntesis.', color: 'amber', description: 'Operaciones matemáticas con paréntesis que se complican por fases.' },
  { id: 'arkanoid', name: 'Arkanoid', icon: ICONS['arkanoid'], engine: 'arkanoid', tagline: 'Rompe todos los ladrillos con la bola.', color: 'teal', description: 'Arcade clásico: controla la pala y destruye los ladrillos.' },
  { id: 'geography', name: '¿Dónde está?', icon: ICONS['geography'], engine: 'quiz', dataset: 'geography', tagline: 'Ríos, montañas, lagos y mares.', color: 'sky', description: 'Adivina el país o el océano de accidentes geográficos conocidos.' },
  { id: 'hangman', name: 'Ahorcado', icon: ICONS['hangman'], engine: 'hangman', tagline: 'Adivina la palabra letra a letra.', color: 'lime', description: 'El clásico ahorcado con palabras de la lengua y pistas.' },
];

export const AVAILABLE_GAMES = GAMES;

export function getGameById(id) {
  return GAMES.find((game) => game.id === id);
}
