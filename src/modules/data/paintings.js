import { buildQuestion } from "./quiz-builder.js";
import { sample } from "../core/utils.js";
import { commons } from "./commons.js";

const PAINTINGS = [
  {
    file: "Mona Lisa, by Leonardo da Vinci, from C2RMF retouched.jpg",
    title: "La Mona Lisa",
    artist: "Leonardo da Vinci",
  },
  {
    file: "Van Gogh - Starry Night - Google Art Project.jpg",
    title: "La noche estrellada",
    artist: "Vincent van Gogh",
  },
  { file: "The Great Wave off Kanagawa.jpg", title: "La gran ola de Kanagawa", artist: "Hokusai" },
  {
    file: "Las Meninas, by Diego Velázquez, from Prado in Google Earth.jpg",
    title: "Las Meninas",
    artist: "Diego Velázquez",
  },
  {
    file: "Edvard Munch, 1893, The Scream, oil, tempera and pastel on cardboard, 91 x 73 cm, National Gallery of Norway.jpg",
    title: "El grito",
    artist: "Edvard Munch",
  },
  {
    file: "Johannes Vermeer (1632-1675) - The Girl With The Pearl Earring (1665).jpg",
    title: "La joven de la perla",
    artist: "Johannes Vermeer",
  },
  {
    file: "Claude Monet, Impression, soleil levant.jpg",
    title: "Impresión, sol naciente",
    artist: "Claude Monet",
  },
  {
    file: "Grant Wood - American Gothic - Google Art Project.jpg",
    title: "Gótico americano",
    artist: "Grant Wood",
  },
  {
    file: "The Garden of earthly delights.jpg",
    title: "El jardín de las delicias",
    artist: "El Bosco",
  },
  {
    file: "Eugène Delacroix - Le 28 Juillet. La Liberté guidant le peuple.jpg",
    title: "La libertad guiando al pueblo",
    artist: "Eugène Delacroix",
  },
  {
    file: "The Persistence of Memory.jpg",
    title: "The Persistence of Memory",
    artist: "Salvador Dalí",
  },
  { file: "Guernica.jpg", title: "Guernica", artist: "Pablo Picasso" },
  { file: "The Birth of Venus.jpg", title: "The Birth of Venus", artist: "Sandro Botticelli" },
  { file: "The Last Supper.jpg", title: "The Last Supper", artist: "Leonardo da Vinci" },
  {
    file: "Girl with a Pearl Earring.jpg",
    title: "Girl with a Pearl Earring",
    artist: "Johannes Vermeer",
  },
  { file: "The Scream.jpg", title: "The Scream", artist: "Edvard Munch" },
  { file: "Starry Night.jpg", title: "Starry Night", artist: "Vincent van Gogh" },
  { file: "The Kiss.jpg", title: "The Kiss", artist: "Gustav Klimt" },
  { file: "American Gothic.jpg", title: "American Gothic", artist: "Grant Wood" },
  {
    file: "The Garden of Earthly Delights.jpg",
    title: "The Garden of Earthly Delights",
    artist: "Hieronymus Bosch",
  },
  {
    file: "Liberty Leading the People.jpg",
    title: "Liberty Leading the People",
    artist: "Eugène Delacroix",
  },
  { file: "The Night Watch.jpg", title: "The Night Watch", artist: "Rembrandt" },
  { file: "Las Meninas.jpg", title: "Las Meninas", artist: "Diego Velázquez" },
  {
    file: "The Great Wave off Kanagawa.jpg",
    title: "The Great Wave off Kanagawa",
    artist: "Katsushika Hokusai",
  },
  { file: "Impression Sunrise.jpg", title: "Impression Sunrise", artist: "Claude Monet" },
  { file: "Water Lilies.jpg", title: "Water Lilies", artist: "Claude Monet" },
  { file: "The Creation of Adam.jpg", title: "The Creation of Adam", artist: "Michelangelo" },
  { file: "School of Athens.jpg", title: "School of Athens", artist: "Raphael" },
  { file: "The Arnolfini Portrait.jpg", title: "The Arnolfini Portrait", artist: "Jan van Eyck" },
  { file: "The Hay Wain.jpg", title: "The Hay Wain", artist: "John Constable" },
  { file: "Olympia.jpg", title: "Olympia", artist: "Édouard Manet" },
  {
    file: "A Bar at the Folies-Bergère.jpg",
    title: "A Bar at the Folies-Bergère",
    artist: "Édouard Manet",
  },
  {
    file: "The Raft of the Medusa.jpg",
    title: "The Raft of the Medusa",
    artist: "Théodore Géricault",
  },
  {
    file: "Wanderer above the Sea of Fog.jpg",
    title: "Wanderer above the Sea of Fog",
    artist: "Caspar David Friedrich",
  },
  {
    file: "The Third of May 1808.jpg",
    title: "The Third of May 1808",
    artist: "Francisco de Goya",
  },
];

export function buildQuestions(rounds, baseOptions) {
  return sample(PAINTINGS, Math.min(rounds, PAINTINGS.length)).map((painting, index) => {
    const optionCount = Math.min(baseOptions + Math.floor(index / 2), 5);
    return buildQuestion({
      prompt: "¿Qué cuadro es?",
      media: {
        type: "commons",
        file: painting.file,
        alt: "Cuadro misterioso por identificar",
        fallbackEmoji: "🖼️",
      },
      answer: painting.title,
      distractors: PAINTINGS.filter((other) => other.title !== painting.title).map(
        (other) => other.title
      ),
      optionCount,
      fact: `«${painting.title}» · ${painting.artist}.`,
    });
  });
}
