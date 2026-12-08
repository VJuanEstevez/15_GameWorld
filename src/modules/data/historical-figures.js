import { buildQuestion } from "./quiz-builder.js";
import { sample } from "../core/utils.js";

const FIGURES = [
  {
    file: "Albert Einstein Head.jpg",
    name: "Albert Einstein",
    bio: "Físico alemán, padre de la teoría de la relatividad y Nobel en 1921.",
  },
  {
    file: "Abraham Lincoln O-77 matte collodion print.jpg",
    name: "Abraham Lincoln",
    bio: "16.º presidente de EE. UU., abolió la esclavitud y lideró la Guerra Civil.",
  },
  {
    file: "Portrait Gandhi.jpg",
    name: "Mahatma Gandhi",
    bio: "Líder indio que condujo a su país a la independencia por la no violencia.",
  },
  {
    file: "Jacques-Louis David - The Emperor Napoleon in His Study at the Tuileries - Google Art Project.jpg",
    name: "Napoleón Bonaparte",
    bio: "Emperador francés que conquistó gran parte de Europa a principios del XIX.",
  },
  {
    file: "Queen Victoria by Bassano.jpg",
    name: "Reina Victoria",
    bio: "Reina de Reino Unido durante 63 años; una era entera lleva su nombre.",
  },
  {
    file: "Leonardo da Vinci - presumed self-portrait - WGA12798.jpg",
    name: "Leonardo da Vinci",
    bio: "Artista e inventor renacentista, autor de la Mona Lisa y diseños visionarios.",
  },
  {
    file: "Napoleon Bonaparte.jpg",
    name: "Napoleon Bonaparte",
    bio: "Emperador francés que conquistó gran parte de Europa.",
  },
  {
    file: "Cleopatra VII.jpg",
    name: "Cleopatra VII",
    bio: "Última reina del Egipto ptolemaico.",
  },
  {
    file: "Julius Caesar.jpg",
    name: "Julius Caesar",
    bio: "General y dictador romano.",
  },
  {
    file: "Alexander the Great.jpg",
    name: "Alexander the Great",
    bio: "Conquistador macedonio.",
  },
  {
    file: "Genghis Khan.jpg",
    name: "Genghis Khan",
    bio: "Fundador del Imperio mongol.",
  },
  {
    file: "George Washington.jpg",
    name: "George Washington",
    bio: "Primer presidente de EE. UU.",
  },
  {
    file: "Thomas Jefferson.jpg",
    name: "Thomas Jefferson",
    bio: "Autor de la Declaración de Independencia.",
  },
  {
    file: "Benjamin Franklin.jpg",
    name: "Benjamin Franklin",
    bio: "Científico y político estadounidense.",
  },
  {
    file: "Winston Churchill.jpg",
    name: "Winston Churchill",
    bio: "Primer ministro británico en la Segunda Guerra Mundial.",
  },
  {
    file: "Franklin D. Roosevelt.jpg",
    name: "Franklin D. Roosevelt",
    bio: "Presidente de EE. UU. durante la Gran Depresión.",
  },
  {
    file: "John F. Kennedy.jpg",
    name: "John F. Kennedy",
    bio: "Presidente estadounidense asesinado en 1963.",
  },
  {
    file: "Martin Luther King Jr..jpg",
    name: "Martin Luther King Jr.",
    bio: "Líder del movimiento por los derechos civiles.",
  },
  {
    file: "Nelson Mandela.jpg",
    name: "Nelson Mandela",
    bio: "Presidente sudafricano y premio Nobel.",
  },
  {
    file: "Desmond Tutu.jpg",
    name: "Desmond Tutu",
    bio: "Arzobispo y activista contra el apartheid.",
  },
  {
    file: "Che Guevara.jpg",
    name: "Che Guevara",
    bio: "Revolucionario argentino-cubano.",
  },
  {
    file: "Fidel Castro.jpg",
    name: "Fidel Castro",
    bio: "Líder de la revolución cubana.",
  },
  {
    file: "Simón Bolívar.jpg",
    name: "Simón Bolívar",
    bio: "Libertador de América del Sur.",
  },
  {
    file: "José de San Martín.jpg",
    name: "José de San Martín",
    bio: "Libertador de Argentina, Chile y Perú.",
  },
  {
    file: "Miguel Hidalgo.jpg",
    name: "Miguel Hidalgo",
    bio: "Iniciador de la independencia de México.",
  },
  {
    file: "Benito Juárez.jpg",
    name: "Benito Juárez",
    bio: "Presidente mexicano reformista.",
  },
  {
    file: "Emiliano Zapata.jpg",
    name: "Emiliano Zapata",
    bio: "Líder revolucionario mexicano.",
  },
  {
    file: "Pancho Villa.jpg",
    name: "Pancho Villa",
    bio: "General de la revolución mexicana.",
  },
  {
    file: "Eva Perón.jpg",
    name: "Eva Perón",
    bio: "Primera dama argentina.",
  },
  {
    file: "Juan Domingo Perón.jpg",
    name: "Juan Domingo Perón",
    bio: "Presidente argentino.",
  },
  {
    file: "Frida Kahlo.jpg",
    name: "Frida Kahlo",
    bio: "Pintora mexicana surrealista.",
  },
];

export function buildQuestions(rounds, baseOptions) {
  return sample(FIGURES, Math.min(rounds, FIGURES.length)).map((figure, index) => {
    const optionCount = Math.min(baseOptions + Math.floor(index / 2), 5);
    return buildQuestion({
      prompt: "¿Quién es este personaje histórico?",
      media: {
        type: "commons",
        file: figure.file,
        alt: "Retrato histórico misterioso",
        fallbackEmoji: "👑",
      },
      answer: figure.name,
      distractors: FIGURES.filter((other) => other.name !== figure.name).map((other) => other.name),
      optionCount,
      fact: figure.bio,
    });
  });
}
