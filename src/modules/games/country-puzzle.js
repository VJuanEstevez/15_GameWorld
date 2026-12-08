import { getDifficulty, getDifficultyKey } from "../features/difficulty.js";
import { finishGame } from "../features/session.js";
import { createCountdown } from "../ui/countdown.js";
import { renderResults } from "../ui/results.js";
import { sfx } from "../ui/sound.js";
import { navigate } from "../core/router.js";
import { sample, shuffle } from "../core/utils.js";
import { FLAGS } from "../data/flags.js";

const CONFIG = {
  easy: { items: 4, time: 90 },
  normal: { items: 6, time: 75 },
  hard: { items: 8, time: 60 },
};

export function mountPuzzle(stage, game) {
  const { items, time } = CONFIG[getDifficultyKey()];
  const countries = sample(FLAGS, items);
  const trayFlags = shuffle(
    countries.map((country) => ({ code: country.code, name: country.name }))
  );

  let solved = 0;
  let selectedFlag = null;
  let countdown = null;
  let finished = false;

  stage.innerHTML = "";

  countdown = createCountdown({ seconds: time, onFinish: () => end(false) });

  const countdownRow = document.createElement("div");
  countdownRow.className = "countdown-row";
  countdownRow.append(countdown.el);
  stage.append(countdownRow);

  const header = document.createElement("div");
  header.className = "memory-toolbar";
  header.innerHTML = `
    <h2>Coloca cada bandera en su país</h2>
    <p class="memory-toolbar__stat" data-stat="solved">🧩 Colocadas: 0/${items}</p>`;
  stage.append(header);

  // Drop zones (country names)
  const zones = document.createElement("ul");
  zones.className = "puzzle-zones";
  for (const country of shuffle([...countries])) {
    const zone = document.createElement("li");
    const zoneEl = document.createElement("div");
    zoneEl.className = "puzzle-zone";
    zoneEl.dataset.country = country.code;
    zoneEl.setAttribute("aria-label", `Zona para ${country.name}`);
    zoneEl.innerHTML = `
      <span class="puzzle-zone__slot" aria-hidden="true"><span class="puzzle-zone__placeholder">Arrastra aquí la bandera</span></span>
      <span class="puzzle-zone__name">${country.name}</span>`;
    zone.append(zoneEl);
    zones.append(zone);

    zoneEl.addEventListener("dragover", (event) => {
      event.preventDefault();
      zoneEl.classList.add("puzzle-zone--over");
    });
    zoneEl.addEventListener("dragleave", () => zoneEl.classList.remove("puzzle-zone--over"));
    zoneEl.addEventListener("drop", (event) => {
      event.preventDefault();
      zoneEl.classList.remove("puzzle-zone--over");
      const code = event.dataTransfer.getData("text/plain");
      place(code, zoneEl);
    });
    zoneEl.addEventListener("click", () => {
      if (selectedFlag) place(selectedFlag.dataset.country, zoneEl);
    });
  }
  stage.append(zones);

  // Draggable flags tray
  const tray = document.createElement("ul");
  tray.className = "puzzle-tray";
  tray.setAttribute("aria-label", "Banderas disponibles");
  for (const flag of trayFlags) {
    const item = document.createElement("li");
    const flagEl = document.createElement("button");
    flagEl.type = "button";
    flagEl.className = "puzzle-flag";
    flagEl.draggable = true;
    flagEl.dataset.country = flag.code;
    flagEl.setAttribute("aria-label", "Bandera misteriosa sin colocar");
    flagEl.setAttribute("aria-pressed", "false");
    flagEl.innerHTML = `<img src="https://flagcdn.com/w160/${flag.code}.png" alt="Bandera de ${flag.name}" loading="lazy" decoding="async" draggable="false">`;
    flagEl.addEventListener("dragstart", (event) => {
      event.dataTransfer.setData("text/plain", flag.code);
      event.dataTransfer.effectAllowed = "move";
    });
    flagEl.addEventListener("click", () => {
      if (finished || flagEl.disabled) return;
      selectedFlag?.setAttribute("aria-pressed", "false");
      selectedFlag?.classList.remove("puzzle-flag--selected");
      if (selectedFlag === flagEl) {
        selectedFlag = null;
        return;
      }
      selectedFlag = flagEl;
      flagEl.setAttribute("aria-pressed", "true");
      flagEl.classList.add("puzzle-flag--selected");
      sfx.flip();
    });
    item.append(flagEl);
    tray.append(item);
  }
  stage.append(tray);

  function place(code, zoneEl) {
    if (finished || !code || zoneEl.dataset.solved) return;
    const flagEl = tray.querySelector(`[data-country="${code}"]:not([disabled])`);
    if (!flagEl) return;

    if (zoneEl.dataset.country === code) {
      zoneEl.dataset.solved = "true";
      const slot = zoneEl.querySelector(".puzzle-zone__slot");
      slot.innerHTML = `<img src="https://flagcdn.com/w160/${code}.png" alt="Bandera colocada" loading="lazy" decoding="async">`;
      zoneEl.classList.add("puzzle-zone--solved");
      flagEl.disabled = true;
      flagEl.classList.add("puzzle-flag--used");
      if (selectedFlag === flagEl) {
        selectedFlag = null;
        flagEl.setAttribute("aria-pressed", "false");
        flagEl.classList.remove("puzzle-flag--selected");
      }
      solved += 1;
      header.querySelector('[data-stat="solved"]').textContent = `🧩 Colocadas: ${solved}/${items}`;
      sfx.correct();
      if (solved === items) end(true);
    } else {
      zoneEl.classList.add("puzzle-zone--error");
      sfx.wrong();
      setTimeout(() => zoneEl.classList.remove("puzzle-zone--error"), 600);
    }
  }

  function end(won) {
    if (finished) return;
    finished = true;
    countdown.stop();
    tray.querySelectorAll("button").forEach((button) => (button.disabled = true));

    const remainingPct = won ? countdown.remaining / time : 0;
    const score = Math.max(0, solved * 150 + Math.round(remainingPct * 200));
    const result = finishGame(game.id, {
      score,
      won,
      timeLeftPct: remainingPct,
    });

    renderResults(
      stage,
      game,
      {
        score,
        won,
        newBest: result.isBest,
        rows: [
          { label: "Banderas", value: `${solved}/${items}` },
          { label: "Dificultad", value: getDifficulty().label },
        ],
      },
      result.unlocked,
      { onReplay: () => navigate(`/game/${game.id}`) }
    );
  }

  countdown.start();

  return {
    destroy() {
      countdown?.stop();
    },
  };
}
