/** Fisher-Yates shuffle (returns a new array). */
export function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** n unique random items from a list. */
export function sample(list, n) {
  return shuffle(list).slice(0, n);
}

/** One random item. */
export function randomItem(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function formatDate(timestamp) {
  return new Date(timestamp).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/** Remove accents/diacritics and uppercase for letter comparison (preserves Ñ). */
export function normalizeLetter(text) {
  if (text === 'ñ' || text === 'Ñ') return 'Ñ';
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();
}
