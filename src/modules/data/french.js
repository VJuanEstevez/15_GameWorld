import { buildQuestion } from "./quiz-builder.js";
import { sample } from "../core/utils.js";

const photo = (id, alt) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=600&q=80`;

const VOCABULARY = [
  { emoji: "🍎", fr: "la pomme", es: "la manzana" },
  { emoji: "🐱", fr: "le chat", es: "el gato", image: photo("1514888286974-6c03e2ca1dba", "Gato") },
  { emoji: "🐶", fr: "le chien", es: "el perro", image: photo("1552053831-71594a27632d", "Perro") },
  { emoji: "🏠", fr: "la maison", es: "la casa" },
  { emoji: "☀️", fr: "le soleil", es: "el sol", image: photo("1470071459604-3b5ec3a7fe05", "Sol") },
  { emoji: "🌙", fr: "la lune", es: "la luna", image: photo("1519681393784-d120267933ba", "Luna") },
  { emoji: "🥖", fr: "le pain", es: "el pan" },
  { emoji: "🧀", fr: "le fromage", es: "el queso" },
  { emoji: "🚗", fr: "la voiture", es: "el coche" },
  { emoji: "📖", fr: "le livre", es: "el libro" },
  { emoji: "🌸", fr: "la fleur", es: "la flor" },
  {
    emoji: "🌳",
    fr: "l'arbre",
    es: "el árbol",
    image: photo("1441974231531-c6227db76b6e", "Árbol"),
  },
  { emoji: "💧", fr: "l'eau", es: "el agua", image: photo("1501785888041-af3ef285b470", "Agua") },
  { emoji: "🥛", fr: "le lait", es: "la leche" },
  { emoji: "🥚", fr: "l'œuf", es: "el huevo" },
  { emoji: "🐟", fr: "le poisson", es: "el pez" },
  {
    emoji: "🐦",
    fr: "l'oiseau",
    es: "el pájaro",
    image: photo("1444464666168-49d633b86797", "Pájaro"),
  },
  { emoji: "🐎", fr: "le cheval", es: "el caballo" },
  { emoji: "🚪", fr: "la porte", es: "la puerta" },
  {
    emoji: "🪑",
    fr: "la chaise",
    es: "la silla",
    image: photo("1524758631624-e2822e304c36", "Silla"),
  },
  { emoji: "🧒", fr: "l'enfant", es: "el niño" },
  { emoji: "🏫", fr: "l'école", es: "la escuela" },
  { emoji: "👀", fr: "les yeux", es: "los ojos" },
  { emoji: "🍫", fr: "le chocolat", es: "el chocolate" },
  { emoji: "🍎", fr: "la pomme", es: "la manzana" },
  { emoji: "🍇", fr: "le raisin", es: "la uva" },
  { emoji: "🍓", fr: "la fraise", es: "la fresa" },
  {
    emoji: "🍌",
    fr: "la banane",
    es: "el plátano",
    image: photo("1481349518771-20055b2a7b24", "Plátano"),
  },
  { emoji: "🍊", fr: "l’orange", es: "la naranja" },
  { emoji: "🍋", fr: "le citron", es: "el limón" },
  { emoji: "🍅", fr: "la tomate", es: "el tomate" },
  { emoji: "🥔", fr: "la pomme de terre", es: "la patata" },
  { emoji: "🥕", fr: "la carotte", es: "la zanahoria" },
  { emoji: "🧅", fr: "l’oignon", es: "la cebolla" },
  { emoji: "🧄", fr: "l’ail", es: "el ajo" },
  { emoji: "🥬", fr: "la salade", es: "la lechuga" },
  { emoji: "🍄", fr: "le champignon", es: "el champiñón" },
  { emoji: "🌽", fr: "le maïs", es: "el maíz" },
  { emoji: "🥚", fr: "l’œuf", es: "el huevo" },
  { emoji: "🧈", fr: "le beurre", es: "la mantequilla" },
  { emoji: "🍫", fr: "le chocolat", es: "el chocolate" },
  { emoji: "🍬", fr: "le bonbon", es: "el caramelo" },
  { emoji: "🍦", fr: "la glace", es: "el helado" },
  { emoji: "☕", fr: "le café", es: "el café", image: photo("1495474472287-4d71bcdd2085", "Café") },
  { emoji: "🍵", fr: "le thé", es: "el té" },
  { emoji: "🧃", fr: "le jus", es: "el zumo" },
  { emoji: "🍷", fr: "le vin", es: "el vino" },
  { emoji: "🍺", fr: "la bière", es: "la cerveza" },
  { emoji: "🥤", fr: "le soda", es: "el refresco" },
];

export function buildQuestions(rounds, baseOptions) {
  return sample(VOCABULARY, rounds).map((item, index) => {
    const optionCount = Math.min(baseOptions + Math.floor(index / 2), 5);
    const media = item.image
      ? { type: "image", src: item.image, alt: item.es }
      : { type: "emoji", emoji: item.emoji, alt: item.es };
    return buildQuestion({
      prompt: `¿Cómo se dice «${item.es}» en francés?`,
      media,
      answer: item.fr,
      distractors: VOCABULARY.filter((other) => other.fr !== item.fr).map((other) => other.fr),
      optionCount,
      fact: `«${item.fr}» = ${item.es}.`,
    });
  });
}
