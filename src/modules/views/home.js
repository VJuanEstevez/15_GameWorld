import { getGameStats } from "../core/store.js";
import { createFlipCard } from "../ui/flip-card.js";
import { navigate } from "../core/router.js";
import { GAMES } from "../data/games.js";
import { isOnboardingComplete, completeOnboarding } from "../ui/onboarding.js";

const COLOR_VARS = {
  coral: ["--clr-coral", "--clr-coral-soft"],
  amber: ["--clr-amber", "--clr-amber-soft"],
  teal: ["--clr-teal", "--clr-teal-soft"],
  violet: ["--clr-violet", "--clr-violet-soft"],
  sky: ["--clr-sky", "--clr-sky-soft"],
  lime: ["--clr-lime", "--clr-lime-soft"],
  pink: ["--clr-pink", "--clr-pink-soft"],
};

export function mountHome(outlet) {
  outlet.innerHTML = `
    <header class="home__header">
      <h1>Elige tu juego</h1>
      <p class="home__subtitle">${GAMES.length} juegos para aprender y divertirse. Busca, ordena y toca una tarjeta para jugar.</p>
    </header>
    ${
      !isOnboardingComplete()
        ? `
    <aside class="onboarding-hint" role="status">
      <p><strong>💡 Consejo:</strong> toca una tarjeta para ver más detalles y pulsa <strong>Jugar</strong>. ¡Hay ${GAMES.filter((g) => g.engine !== "wip").length} juegos listos para ti!</p>
      <button type="button" class="btn btn--small" id="onboarding-dismiss">Entendido</button>
    </aside>`
        : ""
    }
    <div class="game-toolbar">
      <label class="field game-toolbar__search">
        <input type="search" id="game-search" class="input" placeholder="Busca un juego…" autocomplete="off">
      </label>
      <label class="field game-toolbar__sort">
        <select id="game-sort" class="select">
          <option value="default">Por defecto</option>
          <option value="name-asc">Nombre (A-Z)</option>
          <option value="name-desc">Nombre (Z-A)</option>
        </select>
      </label>
      <label class="field game-toolbar__cols">
        <span>Columnas: <output id="game-cols-value">4</output></span>
        <input type="range" id="game-cols" min="1" max="6" step="1" value="4" />
      </label>
    </div>
    <ul class="game-grid" id="game-grid"></ul>`;

  const grid = outlet.querySelector("#game-grid");
  const searchInput = outlet.querySelector("#game-search");
  const sortSelect = outlet.querySelector("#game-sort");
  const colsInput = outlet.querySelector("#game-cols");
  const colsValue = outlet.querySelector("#game-cols-value");

  const applyColumns = () => {
    grid.style.setProperty("--game-cols", colsInput.value);
    colsValue.textContent = colsInput.value;
  };
  colsInput.addEventListener("input", applyColumns);
  applyColumns();
  const dismissBtn = outlet.querySelector("#onboarding-dismiss");
  if (dismissBtn) {
    dismissBtn.addEventListener("click", () => {
      completeOnboarding();
      const hint = outlet.querySelector(".onboarding-hint");
      if (hint) hint.remove();
    });
  }

  function render() {
    const query = (searchInput.value || "").trim().toLowerCase();
    let list = GAMES.filter(
      (game) =>
        game.name.toLowerCase().includes(query) ||
        (game.description || "").toLowerCase().includes(query)
    );
    const sort = sortSelect.value;
    if (sort === "name-asc") list = [...list].sort((a, b) => a.name.localeCompare(b.name, "es"));
    else if (sort === "name-desc")
      list = [...list].sort((a, b) => b.name.localeCompare(a.name, "es"));

    grid.innerHTML = "";
    for (const game of list) {
      const item = document.createElement("li");
      const [colorMain, colorSoft] = COLOR_VARS[game.color] ?? COLOR_VARS.violet;
      const stats = getGameStats(game.id);
      const isWip = game.engine === "wip";

      const backHtml = `
        <div class="game-card__meta">
          ${
            isWip
              ? "🔜 Fase " + game.phase
              : '<span class="btn btn--small game-card__play">▶ Jugar</span>'
          }
        </div>`;

      const best = isWip ? 0 : stats.best;
      const card = createFlipCard({
        frontHtml: `
          <span class="game-card__icon" aria-hidden="true">${game.icon}</span>
          <span class="game-card__name">${game.name}</span>
          ${!isWip && stats.played > 0 ? `<span class="game-card__best">🏆 ${best.toLocaleString("es-ES")}</span>` : ""}
          <span class="game-card__hint">${isWip ? "Toca para ver más" : "Toca para jugar"}</span>`,
        backHtml,
        className: "game-card",
        style: { "--game-color": `var(${colorMain})`, "--game-color-soft": `var(${colorSoft})` },
        onToggle: (isFlipped) => {
          if (isFlipped) {
            // Only one card flipped at a time: unflip the others.
            grid.querySelectorAll(".is-flipped-card").forEach((otherItem) => {
              if (otherItem === item) return;
              otherItem.classList.remove("is-flipped-card");
              const otherCard = otherItem.querySelector(".flip-card");
              if (otherCard) {
                otherCard.classList.remove("is-flipped");
                otherCard.setAttribute("aria-pressed", "false");
              }
            });
            item.classList.add("is-flipped-card");
          } else {
            item.classList.remove("is-flipped-card");
          }
        },
      });
      card.setAttribute(
        "aria-label",
        `${game.name}. ${game.tagline}. Pulsa para girar la tarjeta.`
      );

      if (!isWip) {
        card.addEventListener("click", (event) => {
          const playHint = event.target.closest(".btn");
          if (playHint) {
            event.stopPropagation();
            navigate(`/game/${game.id}`);
          }
        });
      }

      item.append(card);
      grid.append(item);
    }

    if (list.length === 0) {
      const empty = document.createElement("li");
      empty.className = "game-grid__empty";
      empty.textContent = "No se encontraron juegos.";
      grid.append(empty);
    }
  }

  let searchTimer = null;
  searchInput.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(render, 150);
  });
  sortSelect.addEventListener("change", render);
  render();
}
