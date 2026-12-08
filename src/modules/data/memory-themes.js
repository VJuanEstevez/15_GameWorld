import { shuffle } from '../core/utils.js';

/** Curated, stable Unsplash photos (verified) served straight from the CDN. */
const photo = (id, alt) => ({
  src: `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=600&q=80`,
  alt,
});

export const MEMORY_THEMES = [
  {
    id: 'animals',
    name: 'Animales',
    items: [
      photo('1474511320723-9a56873867b5', 'Zorro rojo'),
      photo('1552053831-71594a27632d', 'Cachorro de golden retriever con un palo'),
      photo('1514888286974-6c03e2ca1dba', 'Gato blanco y negro asomado'),
      photo('1546182990-dffeafbe841d', 'León caminando'),
      photo('1561731216-c3a4d99437d5', 'Tigre'),
      photo('1557050543-4d5f4e07ef46', 'Elefante en la sabana'),
      photo('1549366021-9f761d450615', 'Elefante en la selva'),
      photo('1470093851219-69951fcbb533', 'Zorro ártico'),
      photo('1552728089-57bdde30beb3', 'Loro verde'),
      photo('1444464666168-49d633b86797', 'Martín pescador'),
      photo('1425082661705-1834bfd09dca', 'Hámster'),
      photo('1557401620-67270b61ea82', 'Águila en vuelo'),
    ],
  },
  {
    id: 'objects',
    name: 'Objetos',
    items: [
      photo('1511707171634-5f897ff02aa9', 'Teléfono móvil'),
      photo('1496181133206-80ce9b88a853', 'Ordenador portátil'),
      photo('1505740420928-5e560c06d30e', 'Auriculares'),
      photo('1523275335684-37898b6baf30', 'Reloj inteligente'),
      photo('1542291026-7eec264c27ff', 'Zapatilla roja'),
      photo('1526170375885-4d8ecf77b99f', 'Cámara instantánea'),
      photo('1507473885765-e6ed057f782c', 'Lámpara de escritorio'),
      photo('1495474472287-4d71bcdd2085', 'Tazas de café'),
      photo('1524758631624-e2822e304c36', 'Sillones de una sala'),
      photo('1555041469-a586c61ea9bc', 'Sofá verde'),
      photo('1481349518771-20055b2a7b24', 'Plátano sobre fondo rosa'),
      photo('1560343090-f0409e92791a', 'Zapato verde'),
    ],
  },
  {
    id: 'nature',
    name: 'Naturaleza',
    items: [
      photo('1506905925346-21bda4d32df4', 'Montañas sobre el mar de nubes'),
      photo('1470071459604-3b5ec3a7fe05', 'Colinas verdes al atardecer'),
      photo('1441974231531-c6227db76b6e', 'Bosque iluminado por el sol'),
      photo('1501785888041-af3ef285b470', 'Lago turquesa con una barca'),
      photo('1472214103451-9374bd1c798e', 'Pradera con un círculo de piedras'),
      photo('1500530855697-b586d89ba3ee', 'Carretera entre montañas rojas'),
      photo('1469474968028-56623f02e42e', 'Persona en un acantilado brumoso'),
      photo('1447752875215-b2761acb3c5d', 'Puente de madera en el bosque'),
      photo('1475924156734-496f6cac6ec1', 'Playa al atardecer'),
      photo('1507525428034-b723cf961d3e', 'Olas en la orilla'),
      photo('1519681393784-d120267933ba', 'Montaña bajo un cielo estrellado'),
      photo('1454496522488-7a8e488e8606', 'Montañas nevadas'),
    ],
  },
  {
    id: 'varied',
    name: 'Variado',
    items: [
      photo('1467003909585-2f8a72700288', 'Fotografía 1'),
      photo('1482049016688-2d3e1b311543', 'Fotografía 2'),
      photo('1484723091739-30a097e8f929', 'Fotografía 3'),
      photo('1490818387583-1baba5e638af', 'Fotografía 4'),
      photo('1498837167922-ddd27525d352', 'Fotografía 5'),
      photo('1504674900247-0877df9cc836', 'Fotografía 6'),
      photo('1504754524776-8f4f37790ca0', 'Fotografía 7'),
      photo('1511690656952-34342bb7c2f2', 'Fotografía 8'),
      photo('1511920170033-f8396924c348', 'Fotografía 9'),
      photo('1512058564366-18510be2db19', 'Fotografía 10'),
      photo('1512621776951-a57141f2eefd', 'Fotografía 11'),
      photo('1519708227418-c8fd9a32b7a2', 'Fotografía 12'),
      photo('1529042410759-befb1204b468', 'Fotografía 13'),
    ],
  },
];

/**
 * Build a shuffled deck of `pairs` matching cards from a theme. When the
 * theme lacks enough photos (big boards), it borrows from the other themes.
 */
export function buildDeck(theme, pairs) {
  const own = shuffle(theme.items);
  const borrowed = shuffle(
    MEMORY_THEMES.filter((other) => other.id !== theme.id).flatMap((other) => other.items),
  );
  const pool = [...own, ...borrowed];

  const chosen = Array.from({ length: pairs }, (_, index) => pool[index % pool.length]);
  const deck = chosen.flatMap((item, pairIndex) => {
    const make = (copyIndex) => ({
      pairIndex,
      id: `${pairIndex}-${copyIndex}`,
      src: item.src,
      alt: item.alt,
    });
    return [make(0), make(1)];
  });
  return shuffle(deck);
}
