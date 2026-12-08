/**
 * Accessible flip card. Whole card is a <button>; faces are purely decorative
 * so the button keeps a single accessible name.
 */
export function createFlipCard({
  frontHtml,
  backHtml,
  flipped = false,
  onToggle,
  className = "",
  style = {},
}) {
  const card = document.createElement("button");
  card.type = "button";
  card.className = `flip-card ${className}`.trim();
  card.classList.toggle("is-flipped", flipped);
  card.setAttribute("aria-pressed", String(flipped));
  for (const [key, value] of Object.entries(style)) card.style[key] = value;

  card.innerHTML = `
    <span class="flip-card__inner">
      <span class="flip-card__face flip-card__face--front">${frontHtml}</span>
      <span class="flip-card__face flip-card__face--back">${backHtml}</span>
    </span>`;

  card.addEventListener("click", () => {
    const flippedNow = !card.classList.contains("is-flipped");
    card.classList.toggle("is-flipped", flippedNow);
    card.setAttribute("aria-pressed", String(flippedNow));
    onToggle?.(flippedNow);
  });

  return card;
}

/** Update the accessible label of a flip card. */
export function setFlipCardLabel(card, label) {
  card.setAttribute("aria-label", label);
}
