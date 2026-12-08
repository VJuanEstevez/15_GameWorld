import { navigate } from "../core/router.js";

/**
 * Shared end-of-game results screen. Also renders unlocked achievement chips.
 */
export function renderResults(
  container,
  game,
  { score, rows = [], won, newBest },
  unlocked,
  { onReplay }
) {
  container.innerHTML = "";

  const section = document.createElement("section");
  section.className = "results";
  section.setAttribute("aria-labelledby", "results-title");

  const badgesHtml = unlocked
    .map((achievement) => `${achievement.icon} ${achievement.title}`)
    .join(" ");

  section.innerHTML = `
    <p class="results__emoji" aria-hidden="true">${won ? "🎉" : "💪"}</p>
    <h2 id="results-title">${won ? "¡Bien jugado!" : "¡Casi lo tienes!"}</h2>
    <p class="results__score">${score.toLocaleString("es-ES")} puntos</p>
    ${newBest ? '<p class="results__newbest">⭐ ¡Nuevo récord personal!</p>' : ""}
    <ul class="results__details" style="list-style:none;padding:0">
      ${rows.map((row) => `<li class="results__detail">${row.label}: <strong>${row.value}</strong></li>`).join("")}
    </ul>
    ${unlocked.length > 0 ? `<p class="results__badges">${badgesHtml}</p>` : ""}
    <div class="results__actions">
      <button type="button" class="btn results__replay">🔁 Jugar otra vez</button>
      <a class="btn btn--secondary" href="#/">🏠 Volver al inicio</a>
    </div>`;

  section.querySelector(".results__replay").addEventListener("click", onReplay);
  section.setAttribute("tabindex", "-1");
  container.append(section);
  section.querySelector("#results-title").focus?.();
}

/** Convenience navigation back to the current game. */
export function replayGame(gameId) {
  return () => navigate(`/game/${gameId}`);
}
