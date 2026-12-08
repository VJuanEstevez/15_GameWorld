import { getScoreRows } from "../features/leaderboard.js";
import { GAMES } from "../data/games.js";

export function mountLeaderboard(outlet) {
  outlet.innerHTML = `
    <h1>Clasificación</h1>
    <p>Las 10 mejores puntuaciones guardadas en este navegador.</p>
    <div class="leaderboard-filter">
      <label class="field__help" for="game-filter">Filtrar por juego</label>
      <select class="select" id="game-filter"></select>
    </div>
    <div data-table></div>`;

  const filter = outlet.querySelector("#game-filter");
  const tableContainer = outlet.querySelector("[data-table]");

  const options = [
    ["", "🏆 Todos los juegos"],
    ...GAMES.filter((g) => g.engine !== "wip").map((g) => [g.id, g.name]),
  ];
  for (const [value, label] of options) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    filter.append(option);
  }

  filter.addEventListener("change", () => renderTable(filter.value));

  function renderTable(gameId) {
    const rows = getScoreRows(gameId || null).slice(0, 10);
    if (rows.length === 0) {
      tableContainer.innerHTML = `
        <div class="empty-state">
          <p aria-hidden="true" style="font-size:3rem">📉</p>
          <p>Aún no hay puntuaciones. ¡Juega una partida para aparecer aquí!</p>
        </div>`;
      return;
    }

    const rankClass = (rank) =>
      rank === 1
        ? " score-table__rank--gold"
        : rank === 2
          ? " score-table__rank--silver"
          : rank === 3
            ? " score-table__rank--bronze"
            : "";

    tableContainer.innerHTML = `
      <table class="score-table">
        <thead>
          <tr>
            <th scope="col">#</th><th scope="col">Jugador</th><th scope="col">Juego</th><th scope="col">Puntos</th><th scope="col">Fecha</th>
          </tr>
        </thead>
        <tbody>
          ${rows
            .map(
              (row) => `
                <tr>
                  <td class="score-table__rank${rankClass(row.rank)}" aria-hidden="true">${row.rank === 1 ? "🥇" : row.rank === 2 ? "🥈" : row.rank === 3 ? "🥉" : row.rank}</td>
                  <td>${escapeHtml(row.playerName)}</td>
                  <td>${row.game ? `<span class="score-table__game"><span class="score-table__icon" aria-hidden="true">${row.game.icon}</span>${row.game.name}</span>` : "—"}</td>
                  <td><strong>${row.score.toLocaleString("es-ES")}</strong></td>
                  <td>${row.date}</td>
                </tr>`
            )
            .join("")}
        </tbody>
      </table>`;
  }

  renderTable("");
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
