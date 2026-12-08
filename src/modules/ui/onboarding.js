import { getState, setOnboarding } from "../core/store.js";
import { showModal } from "./modal.js";
import { showToast } from "./toast.js";

export function getOnboardingState() {
  return getState().onboarding;
}

/**
 * Show the first-run welcome flow once. Returns true if it was shown.
 */
export async function maybeShowWelcome() {
  const onboarding = getState().onboarding;
  if (onboarding.seen) return false;

  const action = await showModal({
    title: "¡Bienvenido a GameWorld! 🎮",
    bodyHtml: `
      <p>Un portal de juegos educativos y de entretenimiento para jugar en el navegador, sin registro ni instalación.</p>
      <p><strong>14 juegos</strong> te esperan: quizzes de banderas, cuadros, monumentos, personajes históricos, inventores, francés y lengua; memoria; sopa de letras; sudoku; puzzle de países; tetris; space invaders y ahorcado.</p>
      <p>Toca una tarjeta para ver más y pulsa <strong>Jugar</strong>. Gana insignias y sube en la clasificación.</p>`,
    actions: [
      { label: "Explorar juegos", value: "explore", variant: "btn--primary" },
      { label: "Saltar", value: "skip", variant: "btn--secondary" },
    ],
  });

  setOnboarding({ seen: true });
  if (action === "explore") {
    setOnboarding({ completed: false });
    showToast("¡Elige un juego y empieza a jugar!", { icon: "🎯", tone: "success" });
  } else {
    setOnboarding({ completed: true });
  }
  return true;
}

export function isOnboardingComplete() {
  return Boolean(getState().onboarding.completed);
}

export function completeOnboarding() {
  setOnboarding({ seen: true, completed: true });
}
