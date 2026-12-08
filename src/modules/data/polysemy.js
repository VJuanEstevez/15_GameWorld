import { buildQuestion } from './quiz-builder.js';
import { sample } from '../core/utils.js';

/** Words with two well-known meanings: the answer fits both definitions. */
const POLYSEMOUS = [
  { word: 'banco', a: 'asiento alargado', b: 'entidad financiera' },
  { word: 'hoja', a: 'parte verde de una planta', b: 'lámina de papel' },
  { word: 'ratón', a: 'animal pequeño', b: 'dispositivo del ordenador' },
  { word: 'muñeca', a: 'juguete con forma humana', b: 'articulación del brazo' },
  { word: 'gato', a: 'animal doméstico', b: 'herramienta para levantar el coche' },
  { word: 'sierra', a: 'herramienta para cortar', b: 'conjunto de montañas' },
  { word: 'vela', a: 'cilindro que se enciende', b: 'tela que impulsa un barco' },
  { word: 'manga', a: 'parte de una camisa', b: 'historia dibujada' },
  { word: 'pico', a: 'parte de un ave', b: 'cumbre de una montaña' },
  { word: 'cola', a: 'parte de un animal', b: 'fila de personas' },
  { word: 'dado', a: 'cubo para jugar', b: 'participio de dar' },
  { word: 'carta', a: 'mensaje escrito', b: 'lista de platos' },
  { word: 'planta', a: 'ser vegetal', b: 'piso de un edificio' },
  { word: 'corona', a: 'joya de un rey', b: 'astro con forma de aro' },
  { word: 'llama', a: 'fuego que arde', b: 'animal de los Andes' },
  { word: 'cabo', a: 'extremo de una cuerda', b: 'rango militar' },
  { word: 'radio', a: 'aparato para escuchar música', b: 'línea del centro a la orilla' },
  { word: 'copa', a: 'vaso con pie', b: 'trofeo deportivo' },
];

const WORDS = POLYSEMOUS.map((item) => item.word);

export function buildQuestions(rounds, baseOptions) {
  return sample(POLYSEMOUS, Math.min(rounds, POLYSEMOUS.length)).map((item, index) => {
    const optionCount = Math.min(baseOptions + Math.floor(index / 2), 5);
    return buildQuestion({
      prompt: `¿Qué palabra significa «${item.a}» y también «${item.b}»?`,
      answer: item.word,
      distractors: WORDS.filter((word) => word !== item.word),
      optionCount,
      fact: `«${item.word}»: ${item.a} y ${item.b}.`,
    });
  });
}
