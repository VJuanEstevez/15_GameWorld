import { shuffle, sample } from '../core/utils.js';

const QUESTIONS = [
  { prompt: '¿Qué palabra está bien escrita?', options: ['excepción', 'exepción', 'ecepción', 'ezcepción'], answer: 'excepción' },
  { prompt: '¿Qué palabra está bien escrita?', options: ['discrepsia', 'dislepsia', 'dislexia', 'disllexia'], answer: 'dislexia' },
  { prompt: 'Sinónimo de «alegre»', options: ['contento', 'triste', 'serio', 'cansado'], answer: 'contento' },
  { prompt: 'Sinónimo de «rápido»', options: ['lento', 'veloz', 'pesado', 'tranquilo'], answer: 'veloz' },
  { prompt: 'Antónimo de «oscuro»', options: ['negro', 'tenue', 'claro', 'sombrío'], answer: 'claro' },
  { prompt: 'Antónimo de «juntar»', options: ['unir', 'separar', 'mezclar', 'sumar'], answer: 'separar' },
  { prompt: '¿Cómo se llama la persona que camina por la calle?', options: ['viandante', 'vayante', 'biandante', 'vigente'], answer: 'viandante' },
  { prompt: '¿Qué significa «elocuente»?', options: ['Que habla con facilidad y gracia', 'Que habla muy poco', 'Que escucha bien', 'Que repite mucho'], answer: 'Que habla con facilidad y gracia' },
  { prompt: '¿Qué significa «efímero»?', options: ['Muy duro', 'De corta duración', 'Muy antiguo', 'Enorme'], answer: 'De corta duración' },
  { prompt: 'El plural de «análisis» es…', options: ['analisisis', 'análisis', 'análises', 'analisises'], answer: 'análisis' },
  { prompt: '¿Qué palabra es aguda (lleva la fuerza de voz al final)?', options: ['cárcel', 'camión', 'árbol', 'lápiz'], answer: 'camión' },
  { prompt: '¿Qué palabra es esdrújula?', options: ['cómoda', 'camisa', 'ratón', 'coche'], answer: 'cómoda' },
  { prompt: 'Sinónimo de «cabaña»', options: ['rascacielos', 'choza', 'avión', 'fruta'], answer: 'choza' },
  { prompt: '«Haya» con h puede significar…', options: ['Un árbol o el verbo haber', 'Una mujer que camina', 'Un tipo de pan', 'Una lágrima'], answer: 'Un árbol o el verbo haber' },
  { prompt: '¿Cómo se llama la palabra que contiene las letras de otra desordenadas?', options: ['Palíndromo', 'Anagrama', 'Acrónimo', 'Sigla'], answer: 'Anagrama' },
  { prompt: '¿Qué significa «susurrar»?', options: ['Gritar', 'Hablar muy bajito', 'Silbar', 'Reírse'], answer: 'Hablar muy bajito' },
  { prompt: 'La persona que escribe libros se llama…', options: ['escrivano', 'escritor', 'escrivan', 'escriptor'], answer: 'escritor' },
  { prompt: '¿Qué palabra significa «persona que aprende un oficio»?', options: ['Maestro', 'Aprendiz', 'Jubilado', 'Cliente'], answer: 'Aprendiz' },
  { prompt: 'Antónimo de «generoso»', options: ['tacaño', 'rico', 'amable', 'noble'], answer: 'tacaño' },
  { prompt: '¿Qué significa «insigne»?', options: ['De poca importancia', 'Ilustre y destacado', 'Muy pequeño', 'Escrito a mano'], answer: 'Ilustre y destacado' },
  { prompt: 'Sinónimo de «feliz»', options: ['contento', 'triste', 'enfadado', 'cansado'], answer: 'contento' },
  { prompt: 'Antónimo de «frío»', options: ['helado', 'cálido', 'fresco', 'templado'], answer: 'cálido' },
  { prompt: '¿Qué palabra es grave (acento en la penúltima sílaba)?', options: ['camión', 'árbol', 'ratón', 'café'], answer: 'árbol' },
  { prompt: 'El plural de «luz» es…', options: ['luces', 'luzes', 'luzs', 'luz'], answer: 'luces' },
  { prompt: '¿Qué significa «perseverar»?', options: ['Rendirse', 'Seguir insistiendo', 'Olvidar', 'Descansar'], answer: 'Seguir insistiendo' },
  { prompt: 'Sinónimo de «pequeño»', options: ['grande', 'diminuto', 'enorme', 'alto'], answer: 'diminuto' },
  { prompt: 'Antónimo de «vacío»', options: ['lleno', 'hueco', 'claro', 'limpio'], answer: 'lleno' },
  { prompt: '¿Qué palabra lleva tilde por ser esdrújula?', options: ['libro', 'mesa', 'música', 'sol'], answer: 'música' },
  { prompt: '¿Qué significa «generoso»?', options: ['Que da con facilidad', 'Que ahorra mucho', 'Que es tímido', 'Que es alto'], answer: 'Que da con facilidad' },
  { prompt: 'Sinónimo de «bonito»', options: ['feo', 'hermoso', 'raro', 'viejo'], answer: 'hermoso' },
  { prompt: 'El femenino de «rey» es…', options: ['reina', 'reyesa', 'reyina', 'reina'], answer: 'reina' },
  { prompt: '¿Qué palabra está bien escrita?', options: ['haver', 'haber', 'aver', 'habér'], answer: 'haber' },
  { prompt: 'Antónimo de «subir»', options: ['ascender', 'elevar', 'bajar', 'trepar'], answer: 'bajar' },
  { prompt: '¿Qué significa «valiente»?', options: ['Que tiene miedo', 'Que arriesga sin temor', 'Que es lento', 'Que es callado'], answer: 'Que arriesga sin temor' },
  { prompt: 'Sinónimo de «triste»', options: ['alegre', 'melancólico', 'contento', 'feliz'], answer: 'melancólico' },
  { prompt: '¿Qué palabra es monosílaba?', options: ['casa', 'sol', 'mesa', 'libro'], answer: 'sol' },
  { prompt: 'El plural de «rey» es…', options: ['reyes', 'reys', 'reies', 'rey'], answer: 'reyes' },
  { prompt: '¿Qué significa «antiguo»?', options: ['Nuevo', 'De hace mucho tiempo', 'Moderno', 'Pequeño'], answer: 'De hace mucho tiempo' },
  { prompt: 'Sinónimo de «inteligente»', options: ['tonto', 'listo', 'lento', 'torpe'], answer: 'listo' },
  { prompt: 'Antónimo de «limpio»', options: ['aseado', 'sucio', 'brillante', 'claro'], answer: 'sucio' },
  { prompt: '¿Qué palabra está bien escrita?', options: ['rrato', 'rato', 'rrato', 'ratto'], answer: 'rato' },
  { prompt: '¿Qué significa «enorme»?', options: ['Muy pequeño', 'Muy grande', 'Muy rápido', 'Muy lento'], answer: 'Muy grande' },
  { prompt: 'Sinónimo de «comenzar»', options: ['terminar', 'empezar', 'acabar', 'cerrar'], answer: 'empezar' },
  { prompt: 'Antónimo de «fuerte»', options: ['potente', 'robusto', 'débil', 'duro'], answer: 'débil' },
  { prompt: '¿Qué palabra es aguda?', options: ['mesa', 'libro', 'café', 'árbol'], answer: 'café' },
];

export function buildQuestions(rounds) {
  return sample(QUESTIONS, Math.min(rounds, QUESTIONS.length)).map((item) => {
    const options = shuffle(item.options);
    return {
      prompt: item.prompt,
      media: null,
      options,
      answerIndex: options.indexOf(item.answer),
      fact: '',
    };
  });
}
