import { buildQuestion } from './quiz-builder.js';
import { sample } from '../core/utils.js';

const INVENTORS = [
  {
    name: 'Thomas Edison',
    clues: [
      'Nací en Ohio (EE. UU.) en 1847 y apenas fui a la escuela.',
      'Registré más de mil patentes a lo largo de mi vida.',
      'Creé el primer laboratorio industrial de investigación.',
      'Perfeccioné la bombilla incandescente y escuchaste mi fonógrafo.',
    ],
    inventions: ['bombilla incandescente', 'fonógrafo'],
  },
  {
    name: 'Alexander Graham Bell',
    clues: [
      'Nací en Edimburgo en 1847 y mi madre era sorda.',
      'Enseñaba a personas sordas a hablar antes de inventar.',
      'En 1876 gané la carrera por patentar mi invento más famoso.',
      'Mi primera llamada decía: «Sr. Watson, venga aquí, le necesito».',
    ],
    inventions: ['teléfono'],
  },
  {
    name: 'Hermanos Wright',
    clues: [
      'Éramos dos hermanos de Ohio y teníamos una tienda de bicicletas.',
      'Nuestro mayor reto era controlar el vuelo, no solo despegar.',
      'El 17 de diciembre de 1903 volamos durante 12 segundos.',
      'Inventamos el primer avión a motor con éxito.',
    ],
    inventions: ['avión'],
  },
  {
    name: 'Johannes Gutenberg',
    clues: [
      'Nací en Maguncia (Alemania) hacia el año 1400.',
      'Era orfebre de profesión y dominaba los metales.',
      'Mi invento cambió por completo el acceso al conocimiento.',
      'Creé la imprenta de tipos móviles y la Biblia de 42 líneas.',
    ],
    inventions: ['imprenta moderna'],
  },
  {
    name: 'Tim Berners-Lee',
    clues: [
      'Nací en Londres en 1955; mis padres trabajaban con computadoras.',
      'Trabajaba en el CERN cuando se me ocurrió la idea.',
      'La regalé al mundo: no patenté mi invento.',
      'Inventé la World Wide Web, con sus URLs y su HTML.',
    ],
    inventions: ['World Wide Web'],
  },
  {
    name: 'Karl Benz',
    clues: [
      'Nací en Alemania en 1844 y era ingeniero.',
      'Mi esposa Bertha hizo el primer viaje largo con mi invento.',
      'Tenía tres ruedas y un motor de gasolina.',
      'Inventé el automóvil moderno en 1885.',
    ],
    inventions: ['automóvil de gasolina'],
  },
  {
    name: 'Samuel Morse',
    clues: [
      'Nací en Massachusetts en 1791 y antes fui pintor.',
      'La noticia de la muerte de mi esposa llegó tarde por carta.',
      'Desarrollé un alfabeto de puntos y rayas.',
      'Inventé el telégrafo y su código: el SOS con tres rayas.',
    ],
    inventions: ['telégrafo eléctrico', 'código Morse'],
  },
  {
    name: 'Alfred Nobel',
    clues: [
      'Nací en Estocolmo en 1833 en una familia de ingenieros.',
      'Registré 355 patentes durante mi vida.',
      'Al morir dejé una fortuna para premiar a los grandes talentos.',
      'Inventé la dinamita y creé los Premios Nobel.',
    ],
    inventions: ['dinamita', 'los Premios Nobel'],
  },
  {
    name: 'Juan de la Cierva',
    clues: [
      'Nací en Murcia, España, en 1895.',
      'Tras el accidente de un avión, busqué una máquina más segura.',
      'Su rotor giratorio permitía despegar en espacios cortos.',
      'Inventé el autogiro en 1920, precursor del helicóptero.',
    ],
    inventions: ['autogiro'],
  },
  {
    name: 'Alexander Fleming',
    clues: [
      'Nací en Escocia en 1881 y era médico bacteriólogo.',
      'Descubrí mi hallazgo por accidente, al volver de vacaciones.',
      'Un hongo contaminó una placa y mató las bacterias de alrededor.',
      'Descubrí la penicilina, el primer antibiótico moderno.',
    ],
    inventions: ['penicilina'],
  },
  {
    name: 'Nikola Tesla',
    clues: [
      'Bobina de Tesla y corriente alterna.',
    ],
    inventions: ['corriente alterna', 'bobina de Tesla'],
  },
  {
    name: 'Marie Curie',
    clues: [
      'Radiactividad y radio.',
    ],
    inventions: ['radiactividad', 'radio'],
  },
  {
    name: 'Leonardo da Vinci',
    clues: [
      'Máquinas y dibujos.',
    ],
    inventions: ['máquina voladora', 'paracaídas'],
  },
  {
    name: 'Galileo Galilei',
    clues: [
      'Telescopio astronómico.',
    ],
    inventions: ['telescopio', 'termómetro'],
  },
  {
    name: 'Isaac Newton',
    clues: [
      'Leyes del movimiento.',
    ],
    inventions: ['reflectómetro', 'cálculo'],
  },
  {
    name: 'James Watt',
    clues: [
      'Máquina de vapor mejorada.',
    ],
    inventions: ['máquina de vapor', 'vatímetro'],
  },
  {
    name: 'Samuel Morse',
    clues: [
      'Telégrafo y código Morse.',
    ],
    inventions: ['telégrafo', 'código Morse'],
  },
  {
    name: 'Alexander Graham Bell',
    clues: [
      'Teléfono.',
    ],
    inventions: ['teléfono', 'audiómetro'],
  },
  {
    name: 'Thomas Alva Edison',
    clues: [
      'Bombilla y fonógrafo.',
    ],
    inventions: ['bombilla', 'fonógrafo'],
  },
  {
    name: 'Herman Hollerith',
    clues: [
      'Máquina tabuladora.',
    ],
    inventions: ['máquina tabuladora', 'tarjetas perforadas'],
  },
  {
    name: 'Henry Ford',
    clues: [
      'Cadena de montaje.',
    ],
    inventions: ['cadena de montaje', 'automóvil Model T'],
  },
  {
    name: 'Wright Brothers',
    clues: [
      'Primer avión motorizado.',
    ],
    inventions: ['aeroplano', 'túnel de viento'],
  },
  {
    name: 'Guglielmo Marconi',
    clues: [
      'Radio.',
    ],
    inventions: ['radio', 'telegrafía sin hilos'],
  },
  {
    name: 'John Logie Baird',
    clues: [
      'Televisión mecánica.',
    ],
    inventions: ['televisor', 'disco de Nipkow'],
  },
  {
    name: 'Philo Farnsworth',
    clues: [
      'Televisión electrónica.',
    ],
    inventions: ['televisor electrónico', 'tubo de imagen'],
  },
  {
    name: 'Tim Berners-Lee',
    clues: [
      'World Wide Web.',
    ],
    inventions: ['web', 'HTML'],
  },
  {
    name: 'Steve Jobs',
    clues: [
      'Macintosh e iPhone.',
    ],
    inventions: ['Macintosh', 'iPhone'],
  },
  {
    name: 'Bill Gates',
    clues: [
      'Software y sistemas operativos.',
    ],
    inventions: ['Windows', 'MS-DOS'],
  },
  {
    name: 'Mark Zuckerberg',
    clues: [
      'Red social Facebook.',
    ],
    inventions: ['Facebook', 'React'],
  },
  {
    name: 'Jeff Bezos',
    clues: [
      'Comercio electrónico.',
    ],
    inventions: ['Amazon', 'AWS'],
  },
  {
    name: 'Elon Musk',
    clues: [
      'Vehículos eléctricos y cohetes.',
    ],
    inventions: ['Tesla', 'SpaceX'],
  },
  {
    name: 'Satoshi Nakamoto',
    clues: [
      'Bitcoin y blockchain.',
    ],
    inventions: ['Bitcoin', 'blockchain'],
  },
  {
    name: 'Ada Lovelace',
    clues: [
      'Primer programa informático.',
    ],
    inventions: ['programa', 'máquina analítica'],
  },
  {
    name: 'Alan Turing',
    clues: [
      'Computación y criptografía.',
    ],
    inventions: ['máquina de Turing', 'Enigma'],
  },
  {
    name: 'Grace Hopper',
    clues: [
      'Compilador y COBOL.',
    ],
    inventions: ['compilador', 'COBOL'],
  },
];

export function buildQuestions(rounds, baseOptions) {
  return sample(INVENTORS, Math.min(rounds, INVENTORS.length)).map((inventor, index) => {
    const optionCount = Math.min(baseOptions + Math.floor(index / 2), 5);
    return buildQuestion({
      prompt: '¿Quién soy?',
      media: { type: 'clues', clues: inventor.clues },
      answer: inventor.name,
      distractors: INVENTORS.filter((other) => other.name !== inventor.name).map((other) => other.name),
      optionCount,
      fact: `${inventor.name} · creó: ${inventor.inventions.join(', ')}.`,
    });
  });
}
