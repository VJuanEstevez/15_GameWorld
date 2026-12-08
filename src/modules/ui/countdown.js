import { sfx } from "./sound.js";
import { getSettings } from "../core/store.js";

const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * Circular countdown timer.
 * Returns { el, start, stop, addPenalty } — el must be attached before start().
 */
export function createCountdown({ seconds, onFinish, onTick }) {
  let total = seconds;
  let remaining = seconds;
  let timerId = null;

  const el = document.createElement("div");
  el.className = "countdown";
  el.setAttribute("role", "timer");
  el.setAttribute("aria-live", "polite");
  el.setAttribute("aria-atomic", "true");
  el.innerHTML = `
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <circle class="countdown__track" cx="60" cy="60" r="${RADIUS}"></circle>
      <circle class="countdown__progress" cx="60" cy="60" r="${RADIUS}"
        stroke-dasharray="${CIRCUMFERENCE}" stroke-dashoffset="0"></circle>
    </svg>
    <span class="countdown__value">${seconds}</span>`;

  const valueEl = el.querySelector(".countdown__value");
  const ringEl = el.querySelector(".countdown__progress");

  const countdownEnabled = () => getSettings().countdown !== false;

  function render() {
    el.hidden = !countdownEnabled();
    const shown = Math.max(0, Math.ceil(remaining));
    valueEl.textContent = shown;
    ringEl.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - remaining / total));
    el.classList.toggle("is-low", remaining <= 5 && remaining > 0);
    el.setAttribute("aria-valuenow", String(shown));
    el.setAttribute("aria-valuemin", "0");
    el.setAttribute("aria-valuemax", String(total));
    if (shown === 5) el.setAttribute("aria-label", "Quedan 5 segundos");
  }

  function start() {
    stop();
    render();
    if (!countdownEnabled()) return;
    timerId = setInterval(() => {
      remaining -= 1;
      if (remaining <= 5 && remaining > 0) sfx.tick();
      render();
      onTick?.(Math.max(0, remaining));
      if (remaining <= 0) {
        stop();
        onFinish?.();
      }
    }, 1000);
  }

  function stop() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  /** Subtract seconds from the remaining time (used by clue penalties). */
  function addPenalty(secondsPenalty) {
    remaining = Math.max(1, remaining - secondsPenalty);
    render();
  }

  return {
    el,
    start,
    stop,
    addPenalty,
    get remaining() {
      return remaining;
    },
  };
}
