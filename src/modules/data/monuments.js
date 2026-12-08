import { buildQuestion } from "./quiz-builder.js";
import { sample } from "../core/utils.js";

const MONUMENTS = [
  {
    file: "Tour Eiffel Wikimedia Commons.jpg",
    name: "Torre Eiffel",
    country: "Francia",
    hint: "Torre de hierro en París, construida en 1889.",
  },
  {
    file: "Colosseo 2020.jpg",
    name: "Coliseo de Roma",
    country: "Italia",
    hint: "Anfiteatro romano donde luchaban gladiadores.",
  },
  {
    file: "The Parthenon in Athens.jpg",
    name: "Partenón",
    country: "Grecia",
    hint: "Templo dedicado a Atenea en la Acrópolis de Atenas.",
  },
  {
    file: "Big Ben 2012.JPG",
    name: "Big Ben",
    country: "Reino Unido",
    hint: "El famoso reloj junto al Támesis, en Londres.",
  },
  {
    file: "Tower Bridge London Feb 2006.jpg",
    name: "Tower Bridge",
    country: "Reino Unido",
    hint: "Puente levadizo sobre el río Támesis.",
  },
  {
    file: "Stonehenge2007 07 30.jpg",
    name: "Stonehenge",
    country: "Reino Unido",
    hint: "Círculo de piedras gigantes de más de 4.000 años.",
  },
  {
    file: "80 - Machu Picchu - Juin 2009 - edit.2.jpg",
    name: "Machu Picchu",
    country: "Perú",
    hint: "Ciudad inca en lo alto de los Andes.",
  },
  {
    file: "Taj Mahal, Agra, India edit3.jpg",
    name: "Taj Mahal",
    country: "India",
    hint: "Mausoleo de mármol blanco construido por amor.",
  },
  {
    file: "Kheops-Pyramid.jpg",
    name: "Pirámide de Guiza",
    country: "Egipto",
    hint: "La mayor de las pirámides del antiguo Egipto.",
  },
  {
    file: "Statue of Liberty, NY.jpg",
    name: "Estatua de la Libertad",
    country: "Estados Unidos",
    hint: "Regalo de Francia, en la bahía de Nueva York.",
  },
  {
    file: "GoldenGateBridge-001.jpg",
    name: "Puente Golden Gate",
    country: "Estados Unidos",
    hint: "Puente rojo anaranjado de San Francisco.",
  },
  {
    file: "Leaning Tower of Pisa.jpg",
    name: "Torre de Pisa",
    country: "Italia",
    hint: "Campanario inclinado que desafía la gravedad.",
  },
  {
    file: "Angkor Wat.jpg",
    name: "Angkor Wat",
    country: "Camboya",
    hint: "Templo jemer del siglo XII.",
  },
  {
    file: "Petra.jpg",
    name: "Petra",
    country: "Jordania",
    hint: "Ciudad nabatea tallada en la roca.",
  },
  {
    file: "Machu Picchu.jpg",
    name: "Machu Picchu",
    country: "Perú",
    hint: "Ciudad inca en los Andes.",
  },
  {
    file: "Chichén Itzá.jpg",
    name: "Chichén Itzá",
    country: "México",
    hint: "Pirámide maya de Kukulkán.",
  },
  {
    file: "Great Wall of China.jpg",
    name: "Great Wall of China",
    country: "China",
    hint: "Muralla defensiva milenaria.",
  },
  {
    file: "Taj Mahal.jpg",
    name: "Taj Mahal",
    country: "India",
    hint: "Mausoleo de mármol blanco.",
  },
  {
    file: "Christ the Redeemer.jpg",
    name: "Christ the Redeemer",
    country: "Brasil",
    hint: "Estatua del Cristo en Río.",
  },
  {
    file: "Sydney Opera House.jpg",
    name: "Sydney Opera House",
    country: "Australia",
    hint: "Icono arquitectónico de Sídney.",
  },
  {
    file: "Mount Rushmore.jpg",
    name: "Mount Rushmore",
    country: "Estados Unidos",
    hint: "Rostros de presidentes en la roca.",
  },
  {
    file: "Stonehenge.jpg",
    name: "Stonehenge",
    country: "Reino Unido",
    hint: "Círculo de piedras prehistórico.",
  },
  {
    file: "Acropolis.jpg",
    name: "Acropolis",
    country: "Grecia",
    hint: "Ciudadela de la Atenas clásica.",
  },
  { file: "Alhambra.jpg", name: "Alhambra", country: "España", hint: "Palacio nazarí de Granada." },
  {
    file: "Sagrada Familia.jpg",
    name: "Sagrada Familia",
    country: "España",
    hint: "Basílica de Gaudí en Barcelona.",
  },
  {
    file: "Notre-Dame.jpg",
    name: "Notre-Dame",
    country: "Francia",
    hint: "Catedral gótica de París.",
  },
  {
    file: "Brandenburg Gate.jpg",
    name: "Brandenburg Gate",
    country: "Alemania",
    hint: "Puerta neoclásica de Berlín.",
  },
  { file: "Colosseum.jpg", name: "Colosseum", country: "Italia", hint: "Anfiteatro romano." },
  {
    file: "Leaning Tower of Pisa.jpg",
    name: "Leaning Tower of Pisa",
    country: "Italia",
    hint: "Campanario inclinado.",
  },
  {
    file: "St. Peters Basilica.jpg",
    name: "San Pedro del Vaticano",
    country: "Vaticano",
    hint: "Basílica de la cristiandad.",
  },
  {
    file: "Hagia Sophia.jpg",
    name: "Hagia Sophia",
    country: "Turquía",
    hint: "Mezquita-museo de Estambul.",
  },
  { file: "Kremlin.jpg", name: "Kremlin", country: "Rusia", hint: "Fortaleza de Moscú." },
  {
    file: "Neuschwanstein Castle.jpg",
    name: "Neuschwanstein Castle",
    country: "Alemania",
    hint: "Castillo de cuento de hadas.",
  },
  {
    file: "Forbidden City.jpg",
    name: "Forbidden City",
    country: "China",
    hint: "Palacio imperial de Pekín.",
  },
  {
    file: "Giza Pyramids.jpg",
    name: "Giza Pyramids",
    country: "Egipto",
    hint: "Pirámides del antiguo Egipto.",
  },
  { file: "Sphinx.jpg", name: "Sphinx", country: "Egipto", hint: "Esfinge de Guiza." },
  { file: "Moai.jpg", name: "Moai", country: "Chile", hint: "Estatuas de la Isla de Pascua." },
];

export function buildQuestions(rounds, baseOptions) {
  return sample(MONUMENTS, Math.min(rounds, MONUMENTS.length)).map((monument, index) => {
    const optionCount = Math.min(baseOptions + Math.floor(index / 2), 5);
    return buildQuestion({
      prompt: "¿Qué monumento es?",
      media: {
        type: "commons",
        file: monument.file,
        alt: "Misterioso monumento por identificar",
        fallbackEmoji: "🗼",
      },
      answer: monument.name,
      distractors: MONUMENTS.filter((other) => other.name !== monument.name).map(
        (other) => other.name
      ),
      optionCount,
      fact: `${monument.name} · ${monument.country}. ${monument.hint}`,
    });
  });
}
