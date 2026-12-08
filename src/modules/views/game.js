import { getGameRuntime } from "../games/index.js";
import { getGameById } from "../data/games.js";
import { subscribe } from "../core/store.js";
import { getDifficultyKey } from "../features/difficulty.js";

export function mountGame(outlet, params) {
  const runtime = getGameRuntime(params.id);
  const catalogEntry = getGameById(params.id);

  if (!runtime) {
    outlet.innerHTML = `
      <section class="wip-card">
        <p class="wip-card__icon" aria-hidden="true">${catalogEntry?.icon ?? "🏗️"}</p>
        <h1>${catalogEntry ? `${catalogEntry.name}: pronto disponible` : "Juego no encontrado"}</h1>
        <p>${catalogEntry ? `«${catalogEntry.name}» llega en la fase ${catalogEntry.phase} del proyecto.` : "El juego buscado no existe en el catálogo."}</p>
        <a class="btn" href="#/">🏠 Volver al inicio</a>
      </section>`;
    return;
  }

  const { game, mount, dataset } = runtime;
  outlet.classList.add("view-game");
  document.body.classList.add("is-playing");
  outlet.innerHTML = `
    <h1 class="visually-hidden">${game.name}</h1>
    <div class="game-stage" id="game-stage"></div>
    <a class="game-exit btn btn--small btn--ghost" href="#/">Salir</a>`;

  const stage = outlet.querySelector("#game-stage");

  let controller = null;
  const startEngine = () => {
    controller?.destroy();
    stage.innerHTML = "";
    controller = dataset ? mount(stage, game, dataset) : mount(stage, game);
  };

  // The difficulty selector lives in the navigation drawer: restart on change.
  let currentDifficulty = getDifficultyKey();
  const unsubscribe = subscribe(() => {
    const next = getDifficultyKey();
    if (next === currentDifficulty) return;
    currentDifficulty = next;
    startEngine();
  });

  startEngine();

  return () => {
    unsubscribe();
    controller?.destroy();
    outlet.classList.remove("view-game");
    document.body.classList.remove("is-playing");
  };
}
