import { shuffle, sample } from "../core/utils.js";

const CATEGORIES = [
  {
    id: "synonyms",
    name: "Sinónimos y antónimos",
    questions: [
      {
        prompt: "Sinónimo de «alegre»",
        options: ["contento", "triste", "serio", "cansado"],
        answer: "contento",
      },
      {
        prompt: "Sinónimo de «rápido»",
        options: ["lento", "veloz", "pesado", "tranquilo"],
        answer: "veloz",
      },
      {
        prompt: "Antónimo de «oscuro»",
        options: ["negro", "tenue", "claro", "sombrío"],
        answer: "claro",
      },
      {
        prompt: "Antónimo de «juntar»",
        options: ["unir", "separar", "mezclar", "sumar"],
        answer: "separar",
      },
      {
        prompt: "Sinónimo de «cabaña»",
        options: ["rascacielos", "choza", "avión", "fruta"],
        answer: "choza",
      },
      {
        prompt: "Antónimo de «generoso»",
        options: ["tacaño", "rico", "amable", "noble"],
        answer: "tacaño",
      },
      {
        prompt: "Sinónimo de «feliz»",
        options: ["contento", "triste", "enfadado", "cansado"],
        answer: "contento",
      },
      {
        prompt: "Antónimo de «frío»",
        options: ["helado", "cálido", "fresco", "templado"],
        answer: "cálido",
      },
      {
        prompt: "Sinónimo de «pequeño»",
        options: ["grande", "diminuto", "enorme", "alto"],
        answer: "diminuto",
      },
      {
        prompt: "Antónimo de «vacío»",
        options: ["lleno", "hueco", "claro", "limpio"],
        answer: "lleno",
      },
      {
        prompt: "Sinónimo de «bonito»",
        options: ["feo", "hermoso", "raro", "viejo"],
        answer: "hermoso",
      },
      {
        prompt: "Antónimo de «subir»",
        options: ["ascender", "elevar", "bajar", "trepar"],
        answer: "bajar",
      },
      {
        prompt: "Sinónimo de «triste»",
        options: ["alegre", "melancólico", "contento", "feliz"],
        answer: "melancólico",
      },
      {
        prompt: "Sinónimo de «inteligente»",
        options: ["tonto", "listo", "lento", "torpe"],
        answer: "listo",
      },
      {
        prompt: "Antónimo de «limpio»",
        options: ["aseado", "sucio", "brillante", "claro"],
        answer: "sucio",
      },
      {
        prompt: "Sinónimo de «comenzar»",
        options: ["terminar", "empezar", "acabar", "cerrar"],
        answer: "empezar",
      },
      {
        prompt: "Antónimo de «fuerte»",
        options: ["potente", "robusto", "débil", "duro"],
        answer: "débil",
      },
    ],
  },
  {
    id: "accents",
    name: "Acentos",
    questions: [
      {
        prompt: "¿Qué palabra es aguda (fuerza de voz al final)?",
        options: ["cárcel", "camión", "árbol", "lápiz"],
        answer: "camión",
      },
      {
        prompt: "¿Qué palabra es esdrújula?",
        options: ["cómoda", "camisa", "ratón", "coche"],
        answer: "cómoda",
      },
      {
        prompt: "¿Qué palabra es grave (fuerza en la penúltima sílaba)?",
        options: ["camión", "árbol", "ratón", "café"],
        answer: "árbol",
      },
      {
        prompt: "¿Qué palabra lleva tilde por ser esdrújula?",
        options: ["libro", "mesa", "música", "sol"],
        answer: "música",
      },
      {
        prompt: "¿Qué palabra es aguda?",
        options: ["mesa", "libro", "café", "árbol"],
        answer: "café",
      },
      {
        prompt: "¿Qué palabra es llana (grave)?",
        options: ["árbol", "camión", "café", "música"],
        answer: "árbol",
      },
      {
        prompt: "¿Qué palabra es sobresdrújula?",
        options: ["dígamelo", "música", "camión", "árbol"],
        answer: "dígamelo",
      },
      {
        prompt: "¿Qué palabra NO lleva tilde?",
        options: ["casa", "árbol", "camión", "música"],
        answer: "casa",
      },
      {
        prompt: "¿Por qué lleva tilde «ratón»?",
        options: ["Es aguda y termina en n", "Es grave", "Es esdrújula", "No lleva tilde"],
        answer: "Es aguda y termina en n",
      },
      {
        prompt: "¿Qué palabra es esdrújula?",
        options: ["pájaro", "camisa", "ratón", "coche"],
        answer: "pájaro",
      },
      {
        prompt: "La sílaba con la fuerza de voz se llama…",
        options: ["tónica", "átona", "final", "inicial"],
        answer: "tónica",
      },
      {
        prompt: "¿Qué palabra es aguda?",
        options: ["jardín", "mesa", "libro", "árbol"],
        answer: "jardín",
      },
    ],
  },
  {
    id: "affixes",
    name: "Prefijos y sufijos",
    questions: [
      {
        prompt: "¿Qué prefijo significa «antes»?",
        options: ["pre-", "pos-", "sub-", "anti-"],
        answer: "pre-",
      },
      {
        prompt: "¿Qué prefijo significa «contra»?",
        options: ["anti-", "pre-", "re-", "des-"],
        answer: "anti-",
      },
      {
        prompt: "¿Qué significa el prefijo «re-» en «rehacer»?",
        options: ["Volver a hacer", "Hacer mal", "Hacer rápido", "No hacer"],
        answer: "Volver a hacer",
      },
      {
        prompt: "¿Qué significa el prefijo «des-» en «desconectar»?",
        options: [
          "Lo contrario de conectar",
          "Conectar otra vez",
          "Conectar bien",
          "Conectar rápido",
        ],
        answer: "Lo contrario de conectar",
      },
      {
        prompt: "La palabra «submarino» lleva el prefijo…",
        options: ["sub-", "mar-", "-ino", "-no"],
        answer: "sub-",
      },
      {
        prompt: "En «panadero», el sufijo es…",
        options: ["-ero", "pana-", "-dero", "pan-"],
        answer: "-ero",
      },
      {
        prompt: "¿Qué significa el sufijo «-ito» en «casita»?",
        options: ["Diminutivo", "Aumentativo", "Despectivo", "Verbo"],
        answer: "Diminutivo",
      },
      {
        prompt: "¿Qué significa el sufijo «-azo» en «portazo»?",
        options: ["Golpe fuerte", "Pequeño", "Lugar", "Persona"],
        answer: "Golpe fuerte",
      },
      {
        prompt: "¿Qué prefijo indica «debajo»?",
        options: ["sub-", "super-", "trans-", "extra-"],
        answer: "sub-",
      },
      {
        prompt: "¿Qué prefijo indica «fuera»?",
        options: ["extra-", "intra-", "sub-", "pre-"],
        answer: "extra-",
      },
      {
        prompt: "La palabra «desorden» lleva el prefijo…",
        options: ["des-", "orden", "-den", "or-"],
        answer: "des-",
      },
      {
        prompt: "¿Cuál de estas palabras lleva sufijo?",
        options: ["florista", "flor", "maceta", "jardín"],
        answer: "florista",
      },
      {
        prompt: "¿Cuál de estas palabras lleva prefijo?",
        options: ["imposible", "posible", "mesa", "rápido"],
        answer: "imposible",
      },
      {
        prompt: "¿Qué significa el prefijo «hiper-»?",
        options: ["Muy grande", "Muy pequeño", "Antes", "Contra"],
        answer: "Muy grande",
      },
      {
        prompt: "¿Qué significa el sufijo «-ción» en «canción»?",
        options: ["Acción o resultado", "Persona", "Lugar", "Pequeño"],
        answer: "Acción o resultado",
      },
    ],
  },
  {
    id: "grammar",
    name: "Sustantivos, adjetivos, verbos y adverbios",
    questions: [
      {
        prompt: "«rápidamente» es un…",
        options: ["adverbio", "sustantivo", "adjetivo", "verbo"],
        answer: "adverbio",
      },
      {
        prompt: "«casa» es un…",
        options: ["sustantivo", "verbo", "adjetivo", "adverbio"],
        answer: "sustantivo",
      },
      {
        prompt: "«hermoso» es un…",
        options: ["adjetivo", "sustantivo", "verbo", "adverbio"],
        answer: "adjetivo",
      },
      {
        prompt: "«correr» es un…",
        options: ["verbo", "sustantivo", "adjetivo", "adverbio"],
        answer: "verbo",
      },
      {
        prompt: "¿Qué palabra es un verbo?",
        options: ["leer", "libro", "lector", "lectura"],
        answer: "leer",
      },
      {
        prompt: "¿Qué palabra es un adverbio?",
        options: ["siempre", "tiempo", "larga", "corrí"],
        answer: "siempre",
      },
      {
        prompt: "¿Qué palabra es un adjetivo?",
        options: ["veloz", "velocidad", "correr", "rápidamente"],
        answer: "veloz",
      },
      {
        prompt: "¿Qué palabra es un sustantivo?",
        options: ["mesa", "poner", "bonito", "lejos"],
        answer: "mesa",
      },
      {
        prompt: "«muy» es un…",
        options: ["adverbio", "adjetivo", "sustantivo", "verbo"],
        answer: "adverbio",
      },
      {
        prompt: "«ayer» es un…",
        options: ["adverbio", "sustantivo", "adjetivo", "verbo"],
        answer: "adverbio",
      },
      {
        prompt: "«cantaba» es un…",
        options: ["verbo", "sustantivo", "adjetivo", "adverbio"],
        answer: "verbo",
      },
      {
        prompt: "¿Cuál es el sustantivo en «El perro corre rápido»?",
        options: ["perro", "corre", "rápido", "el"],
        answer: "perro",
      },
      {
        prompt: "¿Cuál es el verbo en «La niña canta feliz»?",
        options: ["canta", "niña", "feliz", "la"],
        answer: "canta",
      },
      {
        prompt: "¿Cuál es el adjetivo en «Un coche rojo»?",
        options: ["rojo", "coche", "un", "conduce"],
        answer: "rojo",
      },
      {
        prompt: "¿Cuál es el adverbio en «Camina despacio»?",
        options: ["despacio", "camina", "niño", "calle"],
        answer: "despacio",
      },
    ],
  },
];

export const categories = CATEGORIES.map(({ id, name }) => ({ id, name }));

export function buildQuestions(rounds, _baseOptions, categoryId) {
  const category = CATEGORIES.find((item) => item.id === categoryId) ?? CATEGORIES[0];
  return sample(category.questions, Math.min(rounds, category.questions.length)).map((item) => {
    const options = shuffle(item.options);
    return {
      prompt: item.prompt,
      media: null,
      options,
      answerIndex: options.indexOf(item.answer),
      fact: "",
    };
  });
}
