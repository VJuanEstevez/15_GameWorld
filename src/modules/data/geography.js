import { buildQuestion } from "./quiz-builder.js";
import { sample } from "../core/utils.js";

/** Countries used as distractors in the "which country" questions. */
const COUNTRIES = [
  "Brasil",
  "Francia",
  "Reino Unido",
  "España",
  "Estados Unidos",
  "China",
  "India",
  "Rusia",
  "Venezuela",
  "Argentina",
  "Nepal",
  "Tanzania",
  "Japón",
  "México",
  "Suiza",
  "Italia",
  "Ecuador",
  "Turquía",
  "Guatemala",
  "Bolivia",
  "Portugal",
  "Noruega",
  "Kenia",
  "Egipto",
  "Canadá",
];

/** Oceans used as distractors for the coastal questions. */
const OCEANS = ["Atlántico", "Pacífico", "Índico", "Ártico", "Antártico"];

const TYPE_EMOJI = {
  río: "🌊",
  montaña: "⛰️",
  lago: "🏞️",
  mar: "🚢",
  océano: "🌍",
};

/**
 * Geographic features. "country" questions ask where a river, mountain or
 * lake is; "ocean" questions ask which ocean a coast belongs to.
 */
const PLACES = [
  // Rivers
  { type: "río", name: "el río Amazonas", answer: "Brasil" },
  { type: "río", name: "el río Sena", answer: "Francia" },
  { type: "río", name: "el río Támesis", answer: "Reino Unido" },
  { type: "río", name: "el río Ebro", answer: "España" },
  { type: "río", name: "el río Misisipi", answer: "Estados Unidos" },
  { type: "río", name: "el río Yangtsé", answer: "China" },
  { type: "río", name: "el río Ganges", answer: "India" },
  { type: "río", name: "el río Volga", answer: "Rusia" },
  { type: "río", name: "el río Orinoco", answer: "Venezuela" },
  { type: "río", name: "el río Paraná", answer: "Argentina" },
  // Mountains
  { type: "montaña", name: "el monte Everest", answer: "Nepal" },
  { type: "montaña", name: "el Kilimanjaro", answer: "Tanzania" },
  { type: "montaña", name: "el Mont Blanc", answer: "Francia" },
  { type: "montaña", name: "el Aconcagua", answer: "Argentina" },
  { type: "montaña", name: "el monte Fuji", answer: "Japón" },
  { type: "montaña", name: "el Popocatépetl", answer: "México" },
  { type: "montaña", name: "el Matterhorn", answer: "Suiza" },
  { type: "montaña", name: "el Etna", answer: "Italia" },
  { type: "montaña", name: "el Chimborazo", answer: "Ecuador" },
  { type: "montaña", name: "el Denali", answer: "Estados Unidos" },
  // Lakes
  { type: "lago", name: "el lago Baikal", answer: "Rusia" },
  { type: "lago", name: "el lago de Maracaibo", answer: "Venezuela" },
  { type: "lago", name: "el lago Ness", answer: "Reino Unido" },
  { type: "lago", name: "el lago de Garda", answer: "Italia" },
  { type: "lago", name: "el lago de Chapala", answer: "México" },
  { type: "lago", name: "el lago Atitlán", answer: "Guatemala" },
  // Seas with a single main country
  { type: "mar", name: "el mar de Cortés", answer: "México" },
  { type: "mar", name: "el mar de Mármara", answer: "Turquía" },
  { type: "mar", name: "el mar Blanco", answer: "Rusia" },
  // Ocean-facing coasts
  { type: "océano", name: "la costa de Brasil", answer: "Atlántico", ocean: true },
  { type: "océano", name: "la costa de Japón", answer: "Pacífico", ocean: true },
  { type: "océano", name: "la costa de Noruega", answer: "Atlántico", ocean: true },
  { type: "océano", name: "la costa de Kenia", answer: "Índico", ocean: true },
  { type: "océano", name: "la costa de Chile", answer: "Pacífico", ocean: true },
  { type: "océano", name: "la costa de Portugal", answer: "Atlántico", ocean: true },
];

export function buildQuestions(rounds, baseOptions) {
  return sample(PLACES, Math.min(rounds, PLACES.length)).map((place, index) => {
    const optionCount = Math.min(baseOptions + Math.floor(index / 2), 5);
    const pool = place.ocean ? OCEANS : COUNTRIES;
    return buildQuestion({
      prompt: place.ocean ? `¿Qué océano baña ${place.name}?` : `¿En qué país está ${place.name}?`,
      media: { type: "emoji", emoji: TYPE_EMOJI[place.type], alt: place.type },
      answer: place.answer,
      distractors: pool.filter((item) => item !== place.answer),
      optionCount,
      fact: `${place.name} → ${place.answer}.`,
    });
  });
}
